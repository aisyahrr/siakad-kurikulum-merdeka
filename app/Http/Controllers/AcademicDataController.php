<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\ClassStudent;
use App\Models\HomeroomAssignment;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeachingAssignment;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AcademicDataController extends Controller
{
    public function index(Request $request)
    {
        $activeYear = AcademicYear::where('is_active', true)->first();
        $activeSemester = Semester::where('is_active', true)->first();

        $students = Student::with([
            'user',
            'classStudents.schoolClass',
            'classStudents.academicYear',
        ])
            ->latest('id')
            ->get()
            ->map(function (Student $student) use ($activeYear) {
                $enrollment = $activeYear
                    ? $student->classStudents->firstWhere(
                        'academic_year_id',
                        $activeYear->id
                    )
                    : $student->classStudents
                        ->sortByDesc('id')
                        ->first();

                return [
                    'id' => $student->id,
                    'name' => $student->user?->name ?? '-',
                    'nisn' => $student->nisn,
                    'rombel' => $enrollment?->schoolClass?->name ?? '-',
                    'rombelId' => $enrollment?->school_class_id,
                    'angkatan' => $student->admission_date?->format('Y') ?? '-',
                    'gender' => $student->gender ?? '-',
                    'status' => $student->status ?? '-',
                ];
            })
            ->values();

        $assignmentsByTeacher = $activeSemester
            ? TeachingAssignment::with(['subject', 'schoolClass'])
                ->where('semester_id', $activeSemester->id)
                ->get()
                ->groupBy('teacher_id')
            : collect();

        $teachers = Teacher::with([
            'user',
            'homeroomAssignments.schoolClass',
        ])
            ->orderBy('id')
            ->get()
            ->map(function (Teacher $teacher) use ($activeYear, $assignmentsByTeacher) {
                // Ambil wali kelas berdasarkan tahun ajaran aktif.
                $homeroom = $activeYear
                    ? $teacher->homeroomAssignments->firstWhere(
                        'academic_year_id',
                        $activeYear->id
                    )
                    : $teacher->homeroomAssignments
                        ->sortByDesc('id')
                        ->first();

                // Ambil penugasan mengajar berdasarkan semester aktif.
                $activeAssignments = $assignmentsByTeacher->get(
                    $teacher->id,
                    collect()
                );

                $subjects = $activeAssignments
                    ->map(fn ($assignment) => $assignment->subject?->name)
                    ->filter()
                    ->unique()
                    ->implode(', ');

                return [
                    'id' => $teacher->id,
                    'name' => $teacher->user?->name ?? '-',
                    'nip' => $teacher->nip ?? '-',
                    'mainSubject' => $subjects ?: '-',

                    'homeroomClass' => $homeroom?->schoolClass?->name,
                    'homeroomClassId' => $homeroom?->school_class_id,

                    'teachingHours' => $activeAssignments->sum('weekly_hours'),

                    'teachingAssignments' => $activeAssignments
                        ->map(fn ($assignment) => [
                            'id' => $assignment->id,
                            'subject_id' => $assignment->subject_id,
                            'subject_name' => $assignment->subject?->name ?? '-',
                            'school_class_id' => $assignment->school_class_id,
                            'class_name' => $assignment->schoolClass?->name ?? '-',
                            'weekly_hours' => $assignment->weekly_hours,
                            'description' => $assignment->description,
                        ])
                        ->values(),

                    'status' => $teacher->employment_status ?? '-',
                ];
            })
            ->values();

        $studentUsers = User::role('siswa')
            ->with('student')
            ->orderBy('name')
            ->get()
            ->map(fn (User $user) => [
                'id' => (string) $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'nisn' => $user->student?->nisn,
                'hasStudentProfile' => $user->student !== null,
            ])
            ->values();

        $classes = SchoolClass::query()
            ->orderBy('grade_level')
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level'])
            ->map(fn (SchoolClass $class) => [
                'id' => $class->id,
                'name' => $class->name,
                'gradeLevel' => $class->grade_level,
            ]);

        $subjects = Subject::orderBy('name')->get(['id', 'name']);

        return Inertia::render('admin/DataAkademikPage', [
            'students' => $students,
            'teachers' => $teachers,
            'studentUsers' => $studentUsers,
            'classes' => $classes,
            'subjects' => $subjects,
            'activeAcademicYear' => $activeYear,
            'activeSemester' => $activeSemester,
        ]);
    }

    public function storeStudent(Request $request)
    {
        $validated = $request->validate([
            'user_ids' => ['required', 'array', 'min:1'],
            'user_ids.*' => ['required', 'integer', 'distinct', 'exists:users,id'],
            'rombel' => ['required', 'exists:school_classes,id'],
            'angkatan' => ['nullable', 'string', 'max:4'],
        ], [
            'user_ids.required' => 'Pilih minimal satu siswa.',
            'user_ids.*.distinct' => 'Terdapat akun siswa yang dipilih lebih dari sekali.',
            'rombel.required' => 'Rombel wajib dipilih.',
        ]);

        $activeYear = AcademicYear::where('is_active', true)->first();

        if (! $activeYear) {
            return redirect()->back()->with(
                'error',
                'Tahun ajaran aktif belum diatur.'
            );
        }

        $class = SchoolClass::findOrFail($validated['rombel']);

        if (! $class->is_active) {
            return redirect()->back()->with(
                'error',
                'Rombel yang dipilih sedang tidak aktif.'
            );
        }

        $users = User::role('siswa')
            ->whereIn('id', $validated['user_ids'])
            ->with('student')
            ->get();

        if ($users->count() !== count($validated['user_ids'])) {
            return redirect()->back()->with(
                'error',
                'Terdapat akun yang bukan merupakan akun siswa.'
            );
        }

        if ($users->contains(fn (User $user) => $user->student === null)) {
            foreach ($users as $user) {
                if ($user->student !== null) {
                    continue;
                }

                $nisn = (string) (1000000000 + $user->id);

                while (Student::where('nisn', $nisn)->exists()) {
                    $nisn = (string) ((int) $nisn + 1);
                }

                Student::create([
                    'user_id' => $user->id,
                    'nisn' => $nisn,
                    'nis' => 'NIS'.$user->id,
                    'entry_year' => $validated['angkatan'] ?? now()->format('Y'),
                    'status' => 'Aktif',
                ]);

                $user->load('student');
            }
        }

        DB::transaction(function () use ($users, $class, $activeYear) {
            foreach ($users as $user) {
                $student = $user->student;

                $currentEnrollment = ClassStudent::where('student_id', $student->id)
                    ->where('academic_year_id', $activeYear->id)
                    ->whereNull('ended_at')
                    ->lockForUpdate()
                    ->first();

                // Siswa sudah berada di rombel tujuan.
                if ($currentEnrollment?->school_class_id === $class->id) {
                    continue;
                }

                // Tutup riwayat rombel sebelumnya.
                if ($currentEnrollment) {
                    $currentEnrollment->update([
                        'ended_at' => now()->toDateString(),
                    ]);
                }

                // Buat riwayat penempatan rombel baru.
                ClassStudent::create([
                    'student_id' => $student->id,
                    'school_class_id' => $class->id,
                    'academic_year_id' => $activeYear->id,
                    'enrolled_at' => now()->toDateString(),
                    'ended_at' => null,
                ]);
            }
        });

        return redirect()->back()->with(
            'success',
            $users->count()." siswa berhasil diproses ke {$class->name}."
        );
    }

    public function assignHomeroom(Request $request, Teacher $teacher)
    {
        $validated = $request->validate([
            'class_id' => [
                'nullable',
                'exists:school_classes,id',
            ],
        ]);

        $activeYear = AcademicYear::where('is_active', true)->first();

        if (! $activeYear) {
            return redirect()->back()->with(
                'error',
                'Tahun ajaran aktif belum diatur.'
            );
        }

        DB::transaction(function () use ($teacher, $validated, $activeYear) {
            if (empty($validated['class_id'])) {
                HomeroomAssignment::where('teacher_id', $teacher->id)
                    ->where('academic_year_id', $activeYear->id)
                    ->delete();

                return;
            }

            $classId = $validated['class_id'];

            $classAssignment = HomeroomAssignment::where(
                'school_class_id',
                $classId
            )
                ->where('academic_year_id', $activeYear->id)
                ->first();

            $teacherAssignment = HomeroomAssignment::where(
                'teacher_id',
                $teacher->id
            )
                ->where('academic_year_id', $activeYear->id)
                ->first();

            if (
                $classAssignment &&
                $teacherAssignment &&
                $classAssignment->id !== $teacherAssignment->id
            ) {
                $teacherAssignment->delete();
            }

            $assignment = $classAssignment ?? $teacherAssignment;

            if ($assignment) {
                $assignment->update([
                    'teacher_id' => $teacher->id,
                    'school_class_id' => $classId,
                    'assigned_at' => now()->toDateString(),
                    'ended_at' => null,
                ]);
            } else {
                HomeroomAssignment::create([
                    'teacher_id' => $teacher->id,
                    'school_class_id' => $classId,
                    'academic_year_id' => $activeYear->id,
                    'assigned_at' => now()->toDateString(),
                ]);
            }
        });

        return redirect()->back()->with(
            'success',
            'Penugasan wali kelas berhasil diperbarui.'
        );
    }

    public function assignTeaching(Request $request, Teacher $teacher)
    {
        $activeSemester = Semester::where('is_active', true)->first();

        if (! $activeSemester) {
            return redirect()->back()->with('error', 'Semester aktif belum diatur.');
        }

        $validated = $request->validate([
            'assignments' => ['present', 'array'],
            'assignments.*.id' => ['nullable', 'integer'],
            'assignments.*.subject_id' => ['required', 'exists:subjects,id'],
            'assignments.*.school_class_id' => ['required', 'exists:school_classes,id'],
            'assignments.*.weekly_hours' => ['required', 'integer', 'min:1'],
            'assignments.*.description' => ['nullable', 'string'],
        ]);

        try {
            DB::transaction(function () use ($teacher, $activeSemester, $validated) {
                $assignments = collect($validated['assignments']);

                $inputIds = $assignments
                    ->pluck('id')
                    ->filter()
                    ->values();

                // Pastikan semua ID penugasan memang milik guru dan semester aktif.
                $ownedIds = TeachingAssignment::where('teacher_id', $teacher->id)
                    ->where('semester_id', $activeSemester->id)
                    ->whereIn('id', $inputIds)
                    ->pluck('id');

                if ($ownedIds->count() !== $inputIds->unique()->count()) {
                    throw ValidationException::withMessages([
                        'assignments' => 'Data penugasan tidak valid atau bukan milik guru ini.',
                    ]);
                }

                // Hapus penugasan yang sudah dihapus dari form.
                TeachingAssignment::where('teacher_id', $teacher->id)
                    ->where('semester_id', $activeSemester->id)
                    ->whereNotIn('id', $inputIds)
                    ->delete();

                foreach ($assignments as $assign) {
                    $existing = TeachingAssignment::where('school_class_id', $assign['school_class_id'])
                        ->where('subject_id', $assign['subject_id'])
                        ->where('semester_id', $activeSemester->id)
                        ->where('teacher_id', '!=', $teacher->id)
                        ->exists();

                    if ($existing) {
                        throw ValidationException::withMessages([
                            'assignments' => 'Mata pelajaran tersebut di kelas yang dipilih sudah diampu guru lain.',
                        ]);
                    }

                    $data = [
                        'teacher_id' => $teacher->id,
                        'semester_id' => $activeSemester->id,
                        'subject_id' => $assign['subject_id'],
                        'school_class_id' => $assign['school_class_id'],
                        'weekly_hours' => $assign['weekly_hours'],
                        'description' => $assign['description'] ?? null,
                    ];

                    if (! empty($assign['id'])) {
                        TeachingAssignment::where('id', $assign['id'])
                            ->where('teacher_id', $teacher->id)
                            ->where('semester_id', $activeSemester->id)
                            ->update($data);
                    } else {
                        TeachingAssignment::create($data);
                    }
                }
            });
        } catch (ValidationException $e) {
            throw $e;
        }

        return redirect()->back()->with('success', 'Penugasan mengajar berhasil diperbarui.');
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TeachingAssignment;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class GuruAttendanceController extends Controller
{
    private function activeContext(Request $request): array
    {
        $teacher = Teacher::where('user_id', $request->user()->id)
            ->firstOrFail();

        $year = AcademicYear::where('is_active', true)->firstOrFail();

        $semester = Semester::where('academic_year_id', $year->id)
            ->where('is_active', true)
            ->firstOrFail();

        return [$teacher, $year, $semester];
    }

    private function authorizeAssignment(
        TeachingAssignment $teachingAssignment,
        Teacher $teacher,
        Semester $semester
    ): void {
        abort_unless(
            (int) $teachingAssignment->teacher_id === (int) $teacher->id &&
                (int) $teachingAssignment->semester_id === (int) $semester->id,
            403
        );
    }

    public function index(Request $request)
    {
        try {
            [$teacher, $year, $semester] = $this->activeContext($request);
        } catch (ModelNotFoundException $e) {
            return Inertia::render('guru/PresensiGuruPage', [
                'assignments' => [],
            ]);
        }

        $assignments = TeachingAssignment::query()
            ->where('teacher_id', $teacher->id)
            ->where('semester_id', $semester->id)
            ->with([
                'subject:id,name',
                'schoolClass:id,name',
            ])
            ->get()
            ->map(fn ($item) => [
                'id' => (string) $item->id,
                'subjectId' => (string) $item->subject_id,
                'subjectName' => $item->subject->name,
                'rombelId' => (string) $item->school_class_id,
                'rombelName' => $item->schoolClass->name,
            ])
            ->values();

        return Inertia::render('guru/PresensiGuruPage', [
            'assignments' => $assignments,
        ]);
    }

    public function show(
        Request $request,
        TeachingAssignment $teachingAssignment
    ) {
        [$teacher, $year, $semester] = $this->activeContext($request);

        $this->authorizeAssignment(
            $teachingAssignment,
            $teacher,
            $semester
        );

        $validated = $request->validate([
            'date' => ['required', 'date_format:Y-m-d'],
        ]);

        $date = $validated['date'];

        $students = Student::query()
            ->where('status', 'Aktif')
            ->whereHas('classStudents', function ($query) use (
                $teachingAssignment,
                $year
            ) {
                $query
                    ->where('school_class_id', $teachingAssignment->school_class_id)
                    ->where('academic_year_id', $year->id)
                    ->whereNull('ended_at');
            })
            ->with('user:id,name')
            ->orderBy('nisn')
            ->get();

        $session = DB::table('attendance_sessions')
            ->where('teaching_assignment_id', $teachingAssignment->id)
            ->where('attendance_date', $date)
            ->first();

        $attendance = $session
            ? DB::table('student_attendances')
                ->where('attendance_session_id', $session->id)
                ->get()
                ->keyBy('student_id')
            : collect();

        $statusMap = [
            'present' => 'Hadir',
            'permission' => 'Izin',
            'sick' => 'Sakit',
            'absent' => 'Alpa',
            'late' => 'Terlambat',
        ];

        return response()->json([
            'session' => [
                'id' => $session?->id,
                'status' => $session?->status ?? 'open',
                'topic' => $session?->topic,
                'start_time' => $session?->start_time,
            ],

            'students' => $students->map(function ($student) use (
                $attendance,
                $statusMap
            ) {
                $record = $attendance->get($student->id);

                return [
                    'studentId' => (string) $student->id,
                    'studentName' => $student->user?->name ?? '-',
                    'nisn' => $student->nisn,
                    'status' => $statusMap[$record?->status ?? 'present'],
                    'note' => $record?->notes ?? '',
                ];
            })->values(),
        ]);
    }

    public function store(
        Request $request,
        TeachingAssignment $teachingAssignment
    ) {
        [$teacher, $year, $semester] = $this->activeContext($request);

        $this->authorizeAssignment(
            $teachingAssignment,
            $teacher,
            $semester
        );

        $validated = $request->validate([
            'attendance_date' => ['required', 'date_format:Y-m-d'],
            'start_time' => ['nullable', 'date_format:H:i'],
            'topic' => ['nullable', 'string', 'max:255'],
            'records' => ['required', 'array', 'min:1'],
            'records.*.student_id' => [
                'required',
                'integer',
                'distinct',
                'exists:students,id',
            ],
            'records.*.status' => [
                'required',
                'in:Hadir,Izin,Sakit,Alpa,Terlambat',
            ],
            'records.*.note' => ['nullable', 'string', 'max:5000'],
        ]);

        $studentIds = collect($validated['records'])
            ->pluck('student_id')
            ->unique();

        $eligibleIds = Student::query()
            ->whereIn('id', $studentIds)
            ->where('status', 'Aktif')
            ->whereHas('classStudents', function ($query) use (
                $teachingAssignment,
                $year
            ) {
                $query
                    ->where('school_class_id', $teachingAssignment->school_class_id)
                    ->where('academic_year_id', $year->id)
                    ->whereNull('ended_at');
            })
            ->pluck('id');

        if ($eligibleIds->count() !== $studentIds->count()) {
            throw ValidationException::withMessages([
                'records' => 'Terdapat siswa yang bukan anggota kelas penugasan ini.',
            ]);
        }

        $statusMap = [
            'Hadir' => 'present',
            'Izin' => 'permission',
            'Sakit' => 'sick',
            'Alpa' => 'absent',
            'Terlambat' => 'late',
        ];

        DB::transaction(function () use (
            $validated,
            $teachingAssignment,
            $request,
            $statusMap
        ) {
            $session = DB::table('attendance_sessions')
                ->where('teaching_assignment_id', $teachingAssignment->id)
                ->where('attendance_date', $validated['attendance_date'])
                ->first();

            if ($session && $session->status === 'closed') {
                throw ValidationException::withMessages([
                    'attendance_date' => 'Sesi presensi sudah ditutup dan tidak dapat diubah.',
                ]);
            }

            if (! $session) {
                $sessionId = DB::table('attendance_sessions')->insertGetId([
                    'teaching_assignment_id' => $teachingAssignment->id,
                    'attendance_date' => $validated['attendance_date'],
                    'start_time' => $validated['start_time'] ?? null,
                    'topic' => $validated['topic'] ?? null,
                    'status' => 'open',
                    'created_by' => $request->user()->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            } else {
                $sessionId = $session->id;

                DB::table('attendance_sessions')
                    ->where('id', $sessionId)
                    ->update([
                        'start_time' => $validated['start_time'] ?? null,
                        'topic' => $validated['topic'] ?? null,
                        'updated_at' => now(),
                    ]);
            }

            foreach ($validated['records'] as $record) {
                $conditions = [
                    'attendance_session_id' => $sessionId,
                    'student_id' => $record['student_id'],
                ];

                $values = [
                    'status' => $statusMap[$record['status']],
                    'notes' => $record['note'] ?? null,
                    'recorded_by' => $request->user()->id,
                    'updated_at' => now(),
                ];

                $existing = DB::table('student_attendances')
                    ->where($conditions)
                    ->first();

                if ($existing) {
                    DB::table('student_attendances')
                        ->where('id', $existing->id)
                        ->update($values);
                } else {
                    DB::table('student_attendances')->insert([
                        ...$conditions,
                        ...$values,
                        'attachment' => null,
                        'created_at' => now(),
                    ]);
                }
            }
        });

        return response()->json([
            'message' => 'Presensi berhasil disimpan ke database.',
        ]);
    }
}

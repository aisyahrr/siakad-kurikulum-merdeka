<?php

namespace App\Http\Controllers;

use App\Models\Schedule;
use App\Models\TeachingAssignment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use App\Models\Semester;

class ScheduleController extends Controller
{
    /**
     * Jadwal Pelajaran Admin
     */
    public function index()
    {
        $activeSemester = \App\Models\Semester::where('is_active', true)->first();

        $teachingAssignments = TeachingAssignment::with([
            'teacher.user',
            'subject',
            'schoolClass',
            'semester.academicYear',
        ])
            ->when(
                $activeSemester,
                fn($query) => $query->where('semester_id', $activeSemester->id),
                fn($query) => $query->whereRaw('1 = 0')
            )
            ->get();

        $schedules = Schedule::with([
            'teachingAssignment.teacher.user',
            'teachingAssignment.subject',
            'teachingAssignment.schoolClass',
            'teachingAssignment.semester',
        ])
            ->when(
                $activeSemester,
                fn($query) => $query->whereHas(
                    'teachingAssignment',
                    fn($q) => $q->where('semester_id', $activeSemester->id)
                ),
                fn($query) => $query->whereRaw('1 = 0')
            )
            ->orderBy('day')
            ->orderBy('start_time')
            ->get();

        return Inertia::render('admin/JadwalPelajaranPage', [
            'activeSemester' => $activeSemester,
            'teachingAssignments' => $teachingAssignments,
            'dbSchedules' => $schedules,
        ]);
    }

    /**
     * Jadwal Mengajar Guru
     */
    public function teacherSchedule(Request $request)
    {
        $teacher = $request->user()->teacher;
        $activeSemester = \App\Models\Semester::where('is_active', true)->first();

        $schedules = Schedule::with([
            'teachingAssignment.subject',
            'teachingAssignment.schoolClass',
            'teachingAssignment.teacher.user',
        ])
            ->whereHas('teachingAssignment', function ($query) use ($teacher, $activeSemester) {
                $query->where('teacher_id', $teacher?->id)
                    ->when(
                        $activeSemester,
                        fn($q) => $q->where('semester_id', $activeSemester->id)
                    );
            })
            ->orderBy('day')
            ->orderBy('start_time')
            ->get();

        return Inertia::render('guru/JadwalGuruPage', [
            'dbSchedules' => $schedules,
        ]);
    }

    /**
     * Jadwal Pelajaran Siswa
     */

    public function studentSchedule(Request $request)
    {
        $student = $request->user()->student;

        // Ambil kelas siswa pada tahun ajaran aktif
        $activeAcademicYear = \App\Models\AcademicYear::where('is_active', true)->first();

        $activeClassStudent = $student?->classStudents()
            ->when(
                $activeAcademicYear,
                fn($query) => $query->where('academic_year_id', $activeAcademicYear->id),
                fn($query) => $query->whereRaw('1 = 0')
            )
            ->whereNull('ended_at')
            ->with('schoolClass')
            ->latest('id')
            ->first();

        $activeSemester = \App\Models\Semester::where('is_active', true)->first();

        $schedules = \App\Models\Schedule::with([
            'teachingAssignment.teacher.user',
            'teachingAssignment.subject',
            'teachingAssignment.schoolClass',
        ])
            ->whereHas('teachingAssignment', function ($query) use ($activeClassStudent, $activeSemester) {
                $query
                    ->where('school_class_id', $activeClassStudent?->school_class_id ?? 0)
                    ->where('semester_id', $activeSemester?->id ?? 0);
            })
            ->orderByRaw("
            CASE day
                WHEN 'Senin' THEN 1
                WHEN 'Selasa' THEN 2
                WHEN 'Rabu' THEN 3
                WHEN 'Kamis' THEN 4
                WHEN 'Jumat' THEN 5
                WHEN 'Sabtu' THEN 6
                ELSE 7
            END
        ")
            ->orderBy('start_time')
            ->get();
            

        return Inertia::render('siswa/SchedulePage', [
            'dbSchedules' => $schedules,
            'scheduleMeta' => [
                'academicYear' => $activeAcademicYear?->name ?? '-',
                'semester' => $activeSemester?->name ?? '-',
                'className' => $activeClassStudent?->schoolClass?->name ?? '-',
            ],
        ]);
    }


    /**
     * Tambah Jadwal (Admin)
     */
    public function store(Request $request)
    {
        $activeSemester = \App\Models\Semester::where('is_active', true)->first();

        if (!$activeSemester) {
            throw ValidationException::withMessages([
                'teaching_assignment_id' => 'Belum ada semester aktif.',
            ]);
        }

        $validated = $request->validate([
            'teaching_assignment_id' => 'required|exists:teaching_assignments,id',
            'day' => 'required|in:Senin,Selasa,Rabu,Kamis,Jumat,Sabtu',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'room' => 'nullable|string|max:50',
            'topic' => 'nullable|string|max:255',
        ]);

        $assignment = TeachingAssignment::where('semester_id', $activeSemester->id)
            ->find($validated['teaching_assignment_id']);

        if (!$assignment) {
            throw ValidationException::withMessages([
                'teaching_assignment_id' => 'Penugasan mengajar tidak ditemukan pada semester aktif.',
            ]);
        }

        $this->validateScheduleConflict($assignment, $validated);

        Schedule::create($validated);

        return back()->with('success', 'Jadwal pelajaran berhasil ditambahkan.');
    }

    /**
     * Update Jadwal (Admin)
     */
    public function update(Request $request, Schedule $schedule)
    {
        $validated = $request->validate([
            'teaching_assignment_id' => 'required|exists:teaching_assignments,id',
            'day' => 'required|in:Senin,Selasa,Rabu,Kamis,Jumat,Sabtu',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'room' => 'nullable|string|max:50',
            'topic' => 'nullable|string|max:255',
        ]);

        $assignment = TeachingAssignment::findOrFail(
            $validated['teaching_assignment_id']
        );

        $this->validateScheduleConflict($assignment, $validated, $schedule);

        $schedule->update($validated);

        return back()->with('success', 'Jadwal pelajaran berhasil diperbarui.');
    }

    /**
     * Hapus Jadwal (Admin)
     */
    public function destroy(Schedule $schedule)
    {
        $schedule->delete();

        return back()->with('success', 'Jadwal pelajaran berhasil dihapus.');
    }

    /**
     * Validasi bentrok jadwal guru, kelas, dan ruangan.
     */
    private function validateScheduleConflict(
        TeachingAssignment $assignment,
        array $data,
        ?Schedule $ignore = null
    ): void {
        $query = Schedule::query()
            ->where('day', $data['day'])
            ->where('start_time', '<', $data['end_time'])
            ->where('end_time', '>', $data['start_time'])
            ->whereHas('teachingAssignment', function ($q) use ($assignment) {
                $q->where('semester_id', $assignment->semester_id);
            })
            ->when($ignore, fn($q) => $q->where('id', '!=', $ignore->id));

        // Guru tidak boleh mengajar di dua kelas pada waktu yang sama.
        $teacherConflict = (clone $query)
            ->whereHas('teachingAssignment', function ($q) use ($assignment) {
                $q->where('teacher_id', $assignment->teacher_id);
            })
            ->exists();

        if ($teacherConflict) {
            throw ValidationException::withMessages([
                'start_time' => 'Guru tersebut sudah memiliki jadwal mengajar pada waktu ini.',
            ]);
        }

        // Kelas tidak boleh memiliki dua pelajaran pada waktu yang sama.
        $classConflict = (clone $query)
            ->whereHas('teachingAssignment', function ($q) use ($assignment) {
                $q->where('school_class_id', $assignment->school_class_id);
            })
            ->exists();

        if ($classConflict) {
            throw ValidationException::withMessages([
                'start_time' => 'Kelas tersebut sudah memiliki pelajaran pada waktu ini.',
            ]);
        }

        // Ruangan tidak boleh digunakan dua jadwal pada waktu yang sama.
        if (!empty($data['room'])) {
            $roomConflict = (clone $query)
                ->where('room', $data['room'])
                ->exists();

            if ($roomConflict) {
                throw ValidationException::withMessages([
                    'room' => 'Ruangan tersebut sudah digunakan pada waktu ini.',
                ]);
            }
        }
    }
}

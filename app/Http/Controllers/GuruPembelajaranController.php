<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Schedule;
use App\Models\Semester;
use App\Models\Teacher;
use App\Models\TeachingAssignment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class GuruPembelajaranController extends Controller
{
    public function index(Request $request)
    {
        // Ambil profil guru berdasarkan akun yang sedang login.
        $teacher = Teacher::where('user_id', $request->user()->id)
            ->first();

        // Ambil tahun ajaran aktif.
        $activeYear = AcademicYear::where('is_active', true)
            ->first();

        // Ambil semester aktif dari tahun ajaran aktif.
        $activeSemester = $activeYear
            ? Semester::where('academic_year_id', $activeYear->id)
            ->where('is_active', true)
            ->first()
            : null;

        // Jika profil guru atau semester aktif belum tersedia.
        if (!$teacher || !$activeSemester) {
            return Inertia::render('guru/MataPelajaranPage', [
                'teachingAssignments' => [],
                'dbSchedules' => [],
            ]);
        }

        // Ambil penugasan mengajar guru pada semester aktif.
        $assignments = TeachingAssignment::query()
            ->where('teacher_id', $teacher->id)
            ->where('semester_id', $activeSemester->id)
            ->with([
                'subject:id,name',
                'schoolClass:id,name',
                'schedules:id,teaching_assignment_id,day,start_time,end_time,room,topic',
            ])
            ->withCount('meetings')
            ->get();

        $assignmentIds = $assignments->pluck('id');
        $classIds = $assignments->pluck('school_class_id')->unique();

        // Hitung siswa aktif pada kelas di tahun ajaran aktif.
        $studentCounts = DB::table('class_students')
            ->where('academic_year_id', $activeYear->id)
            ->whereNull('ended_at')
            ->whereIn('school_class_id', $classIds)
            ->select(
                'school_class_id',
                DB::raw('COUNT(*) as total')
            )
            ->groupBy('school_class_id')
            ->pluck('total', 'school_class_id');

        // Hitung rata-rata nilai dari seluruh penilaian guru.
        $averageScores = DB::table('grades')
            ->join(
                'assessments',
                'grades.assessment_id',
                '=',
                'assessments.id'
            )
            ->whereIn('assessments.teaching_assignment_id', $assignmentIds)
            ->select(
                'assessments.teaching_assignment_id',
                DB::raw('AVG(grades.score) as average_score')
            )
            ->groupBy('assessments.teaching_assignment_id')
            ->pluck(
                'average_score',
                'assessments.teaching_assignment_id'
            );

        // Tambahkan statistik ke setiap penugasan.
        $teachingAssignments = $assignments->map(function ($assignment) use (
            $studentCounts,
            $averageScores
        ) {
            $assignment->setAttribute(
                'students_count',
                (int) ($studentCounts[$assignment->school_class_id] ?? 0)
            );

            $average = $averageScores[$assignment->id] ?? null;

            $assignment->setAttribute(
                'average_score',
                $average !== null ? round((float) $average, 1) : null
            );

            return $assignment;
        });

        // Ambil seluruh jadwal dari penugasan guru.
        $dbSchedules = Schedule::query()
            ->whereIn('teaching_assignment_id', $assignmentIds)
            ->with([
                'teachingAssignment:id,subject_id,school_class_id',
                'teachingAssignment.subject:id,name',
                'teachingAssignment.schoolClass:id,name',
            ])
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

        return Inertia::render('guru/MataPelajaranPage', [
            'teachingAssignments' => $teachingAssignments,
            'dbSchedules' => $dbSchedules,
        ]);
    }
}

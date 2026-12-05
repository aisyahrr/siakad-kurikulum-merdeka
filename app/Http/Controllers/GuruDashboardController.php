<?php

namespace App\Http\Controllers;

use App\Models\Assessment;
use App\Models\Grade;
use App\Models\Quiz;
use App\Models\Schedule;
use App\Models\Semester;
use App\Models\TeachingAssignment;
use Illuminate\Http\Request;
use Inertia\Inertia;

class GuruDashboardController extends Controller
{
    public function index(Request $request)
    {
        $teacher = $request->user()->teacher;

        $activeSemester = Semester::with('academicYear')
            ->where('is_active', true)
            ->first();

        // Penugasan mengajar milik guru pada semester aktif.
        $teachingAssignments = collect();

        if ($teacher && $activeSemester) {
            $teachingAssignments = TeachingAssignment::with([
                'subject',
                'schoolClass',
                'meetings',
                'learningMaterials',
            ])
                ->where('teacher_id', $teacher->id)
                ->where('semester_id', $activeSemester->id)
                ->get();
        }

        $assignmentIds = $teachingAssignments->pluck('id');

        // Statistik pertemuan dan materi.
        $totalMeetings = $teachingAssignments->sum(
            fn($item) => $item->meetings->count()
        );

        $totalSubjects = $teachingAssignments
            ->pluck('subject_id')
            ->unique()
            ->count();

        // Materi yang tersedia pada setiap penugasan.
        $subjects = $teachingAssignments->map(function ($item, $index) {
            $materials = $item->learningMaterials;

            return [
                'id' => $item->id,
                'subject' => $item->subject?->name ?? '-',
                'rombel' => $item->schoolClass?->name ?? '-',
                'totalMaterials' => $materials->count(),
                'publishedMaterials' => $materials
                    ->where('is_published', true)
                    ->count(),
                'isDark' => $index === 0,
            ];
        })->values();

        // Hari ini berdasarkan tanggal server.
        $todayDay = [
            1 => 'Senin',
            2 => 'Selasa',
            3 => 'Rabu',
            4 => 'Kamis',
            5 => 'Jumat',
            6 => 'Sabtu',
            7 => 'Minggu',
        ][now()->dayOfWeekIso];

        // Jadwal mengajar hari ini.
        $todaySchedules = collect();

        if ($assignmentIds->isNotEmpty()) {
            $todaySchedules = Schedule::with([
                'teachingAssignment.subject',
                'teachingAssignment.schoolClass',
            ])
                ->whereIn('teaching_assignment_id', $assignmentIds)
                ->where('day', $todayDay)
                ->orderBy('start_time')
                ->get()
                ->map(fn($schedule) => [
                    'id' => $schedule->id,
                    'time' => substr($schedule->start_time, 0, 5)
                        . ' - '
                        . substr($schedule->end_time, 0, 5),
                    'subject' => $schedule->teachingAssignment?->subject?->name ?? '-',
                    'rombel' => $schedule->teachingAssignment?->schoolClass?->name ?? '-',
                    'room' => $schedule->room ?? 'Belum ditentukan',
                    'topic' => $schedule->topic,
                ])
                ->values();
        }

        // Antrean kuis yang sudah dikumpulkan tetapi belum memiliki nilai.
        $urgentGradingQueue = collect();

        if ($assignmentIds->isNotEmpty()) {
            $urgentGradingQueue = Quiz::with([
                'teachingAssignment.subject',
                'teachingAssignment.schoolClass',
            ])
                ->withCount([
                    'attempts as pending_attempts_count' => function ($query) {
                        $query->whereNotNull('submitted_at')
                            ->whereNull('score');
                    },
                ])
                ->whereIn('teaching_assignment_id', $assignmentIds)
                ->get()
                ->filter(fn($quiz) => $quiz->pending_attempts_count > 0)
                ->map(fn($quiz) => [
                    'id' => $quiz->id,
                    'task' => $quiz->title,
                    'rombel' => $quiz->teachingAssignment?->schoolClass?->name ?? '-',
                    'subject' => $quiz->teachingAssignment?->subject?->name ?? '-',
                    'pendingCount' => $quiz->pending_attempts_count,
                ])
                ->values();
        }

        $pendingGradingCount = $urgentGradingQueue->sum('pendingCount');

        // Rata-rata nilai dari penilaian milik guru.
        $averageScore = null;

        if ($assignmentIds->isNotEmpty()) {
            $averageScore = Grade::whereHas(
                'assessment',
                fn($query) => $query->whereIn(
                    'teaching_assignment_id',
                    $assignmentIds
                )
            )
                ->whereNotNull('score')
                ->avg('score');
        }

        return Inertia::render('guru/DashboardPage', [
            'stats' => [
                'totalSubjects' => $totalSubjects,
                'totalMeetings' => $totalMeetings,
                'pendingGrading' => $pendingGradingCount,
                'averageScore' => $averageScore !== null
                    ? round((float) $averageScore, 1)
                    : null,
            ],
            'subjects' => $subjects,
            'urgentGradingQueue' => $urgentGradingQueue,
            'todaySchedule' => $todaySchedules,
            'todayDay' => $todayDay,
            'activeSemester' => $activeSemester,
        ]);
    }
}

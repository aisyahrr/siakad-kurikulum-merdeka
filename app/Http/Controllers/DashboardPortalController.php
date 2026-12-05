<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Announcement;
use App\Models\AttendanceSession;
use App\Models\Schedule;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardPortalController extends Controller
{
    private function getIndonesianDayName(?Carbon $date = null): string
    {
        $date = $date ?? Carbon::now();
        $days = [
            0 => 'Minggu',
            1 => 'Senin',
            2 => 'Selasa',
            3 => 'Rabu',
            4 => 'Kamis',
            5 => 'Jumat',
            6 => 'Sabtu',
        ];

        return $days[$date->dayOfWeek] ?? 'Senin';
    }

    public function studentDashboard(Request $request)
    {
        $user = $request->user();
        $student = $user->student;
        if (! $student) {
            return Inertia::render('siswa/StudentDashboardPage', ['error' => 'Data profil siswa tidak ditemukan.']);
        }
        $activeYear = AcademicYear::where('is_active', true)->first();
        $activeSemester = $activeYear?->activeSemester;
        $currentClass = $student->currentClass();

        // 1. Presensi
        $attendances = $student->attendances;
        $present = $attendances->where('status', 'present')->count();
        $sick = $attendances->where('status', 'sick')->count();
        $permission = $attendances->where('status', 'permission')->count();
        $absent = $attendances->where('status', 'absent')->count();
        $late = $attendances->where('status', 'late')->count();
        $totalAtt = $attendances->count();
        $attendanceRate = $totalAtt > 0 ? round((($present + $late) / $totalAtt) * 100, 1) : 0.0;

        // 2. Jadwal Hari Ini
        $today = $this->getIndonesianDayName();
        $todaySchedules = [];
        if ($currentClass) {
            $todaySchedules = Schedule::whereHas('teachingAssignment', function ($q) use ($currentClass) {
                $q->where('school_class_id', $currentClass->id);
            })
                ->where('day', $today)
                ->with(['teachingAssignment.subject', 'teachingAssignment.teacher.user'])
                ->orderBy('start_time')
                ->get()
                ->map(function ($sch, $index) {
                    return [
                        'id' => $sch->id,
                        'session' => $index + 1,
                        'time' => substr($sch->start_time, 0, 5).' - '.substr($sch->end_time, 0, 5),
                        'subject' => $sch->teachingAssignment->subject->name ?? '-',
                        'teacher' => $sch->teachingAssignment->teacher->user->name ?? '-',
                        'room' => $sch->room ?? 'Ruang Kelas',
                        'type' => 'Teori & Diskusi',
                        'status' => 'Mendatang',
                    ];
                });
        }

        // 3. Nilai & Performa
        $grades = $student->grades()->with('assessment.teachingAssignment.subject')->get();
        $avgScore = $grades->count() > 0 ? round($grades->avg('score'), 1) : 0;
        $reportCard = $student->reportCards()->where('academic_year_id', $activeYear?->id)->first();

        // 4. Tagihan SPP
        $payments = $student->bills()->orderBy('due_date')->get();
        $unpaidCount = $payments->where('status', 'unpaid')->count();
        $totalUnpaid = $payments->where('status', 'unpaid')->sum('amount');

        // 5. Pengumuman Terkini
        $announcements = Announcement::where('is_active', true)
            ->where(function ($q) use ($currentClass) {
                $q->whereIn('target_role', ['all', 'siswa']);
                if ($currentClass) {
                    $q->orWhere('school_class_id', $currentClass->id);
                }
            })
            ->orderBy('is_pinned', 'desc')
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        return Inertia::render('siswa/StudentDashboardPage', [
            'dbStudent' => [
                'id' => $student?->id,
                'name' => $student?->user?->name ?? 'Siswa',
                'nisn' => $student?->nisn ?? '0000000000',
                'rombel' => $currentClass?->name ?? 'XII MIPA 1',
                'gpa' => $avgScore,
                'rank' => $reportCard?->rank ?? 1,
                'semester' => $activeSemester?->name ?? 'Ganjil',
            ],
            'dbAttendance' => [
                'present' => $present,
                'sick' => $sick,
                'permission' => $permission,
                'absent' => $absent,
                'late' => $late,
                'percentage' => $attendanceRate,
                'total' => $totalAtt,
            ],
            'dbSchedules' => $todaySchedules,
            'dbPayments' => [
                'unpaid_count' => $unpaidCount,
                'unpaid_amount' => $totalUnpaid,
                'list' => $payments,
            ],
            'dbAnnouncements' => $announcements,
        ]);
    }

    public function studentProfile(Request $request)
    {
        $user = $request->user();
        $student = $user->student;

        return Inertia::render('siswa/ProfilPage', [
            'profile' => \App\Support\ProfilePresenter::student($student),
        ]);
    }

    public function parentDashboard(Request $request)
    {
        $user = $request->user();
        $student = $user->student
            ?? $user->parent?->students()->with('user')->first()
            ?? Student::where('parent_user_id', $user->id)->with('user')->first();
        if (! $student) {
            return Inertia::render('orangtua/DashboardOrangTuaPage', ['error' => 'Data anak tidak ditemukan.']);
        }
        $student->loadMissing('user');

        $activeYear = AcademicYear::where('is_active', true)->first();
        $activeSemester = $activeYear?->activeSemester;
        $currentClass = $student->currentClass();
        $wali = $currentClass?->waliKelas;

        // 1. Presensi Anak
        $attendances = $student->attendances;
        $present = $attendances->where('status', 'present')->count();
        $totalAtt = $attendances->count();
        $attRate = $totalAtt > 0 ? round((($present + $attendances->where('status', 'late')->count()) / $totalAtt) * 100, 1) : 0;

        $todaySession = AttendanceSession::where('attendance_date', Carbon::today())->first();
        $todayAtt = $todaySession ? $student->attendances()->where('attendance_session_id', $todaySession->id)->first() : null;
        $todayStatus = $todayAtt ? "{$todayAtt->status}" : 'Belum tercatat';

        // 2. Nilai & Capaian
        $grades = $student->grades()->with('assessment.teachingAssignment.subject')->get();
        $avgScore = $grades->count() > 0 ? round($grades->avg('score'), 1) : 0;
        $reportCard = $student->reportCards()->where('academic_year_id', $activeYear?->id)->first();

        $recentGrades = $grades->sortByDesc('created_at')->take(3)->map(function ($g) {
            return [
                'subject' => $g->assessment->teachingAssignment->subject->name ?? 'N/A',
                'type' => $g->assessment->type ?? 'Formatif',
                'score' => (float) $g->score,
                'kktp' => 70,
            ];
        });

        // 3. Pengumuman
        $announcements = Announcement::where('is_active', true)
            ->where(function ($q) use ($currentClass) {
                $q->whereIn('target_role', ['all', 'orangtua']);
                if ($currentClass) {
                    $q->orWhere('school_class_id', $currentClass->id);
                }
            })
            ->orderBy('is_pinned', 'desc')
            ->take(3)
            ->get();

        // 4. Tagihan SPP
        $payments = $student->bills()->get();

        return Inertia::render('orangtua/DashboardOrangTuaPage', [
            'studentInfo' => [
                'name' => $student->user->name,
                'nisn' => $student->nisn,
                'rombel' => $currentClass?->name ?? '-',
                'academicYear' => ($activeYear ? "{$activeYear->name} (".($activeSemester?->name ?? '-').')' : '-'),
                'homeroomTeacher' => $wali?->user?->name ?? '-',
                'homeroomPhone' => $wali?->phone ?? '-',
                'todayStatus' => $todayStatus,
                'overallAverage' => $avgScore,
                'rank' => $reportCard?->rank ?? null,
                'attendanceRate' => $attRate,
            ],
            'recentGrades' => $recentGrades->count() > 0 ? $recentGrades : null,
            'urgentAlerts' => $announcements->count() > 0 ? $announcements->map(fn ($a) => [
                'id' => $a->id,
                'title' => $a->title,
                'date' => $a->published_at ? $a->published_at->format('d M Y') : 'Hari Ini',
                'desc' => substr($a->content, 0, 120).'...',
                'isImportant' => $a->is_pinned,
            ]) : null,
            'payments' => $payments,
        ]);
    }
}

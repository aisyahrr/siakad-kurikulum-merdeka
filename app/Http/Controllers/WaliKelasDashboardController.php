<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Announcement;
use App\Models\AttendanceSession;
use App\Models\Bimbingan;
use App\Models\HomeroomAssignment;
use App\Models\LeaveRequest;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class WaliKelasDashboardController extends Controller
{
    protected function getMyClass(Request $request)
    {
        $teacher = $request->user()->teacher;
        $activeYear = AcademicYear::where('is_active', true)->first();

        if (! $teacher || ! $activeYear) {
            return null;
        }

        $homeroomAssignment = HomeroomAssignment::with(['schoolClass', 'academicYear'])
            ->where('teacher_id', $teacher->id)
            ->where('academic_year_id', $activeYear->id)
            ->first();

        if ($homeroomAssignment) {
            return $homeroomAssignment->schoolClass;
        }

        // Fallback untuk data yang belum memiliki baris homeroom_assignments.
        return SchoolClass::where('wali_kelas_id', $teacher->id)->first();
    }

    protected function getStudentsWithDetails($class, $activeYear)
    {
        if (! $class) {
            return [];
        }

        $students = Student::with([
            'user',
            'parents' => fn ($q) => $q->wherePivot('is_primary', true),
            'classStudents' => fn ($q) => $q->where('academic_year_id', $activeYear?->id)->whereNull('ended_at'),
            'grades' => function ($query) use ($activeYear) {
                $semesterId = $activeYear?->activeSemester?->id
                    ?? $activeYear?->semesters()->first()?->id;

                $query->with('assessment.teachingAssignment.subject')
                    ->whereHas(
                        'assessment.teachingAssignment',
                        fn ($assignment) => $assignment->when(
                            $semesterId,
                            fn ($inner) => $inner->where('semester_id', $semesterId)
                        )
                    );
            },
            'reportCards' => fn ($q) => $q->where('academic_year_id', $activeYear?->id),
            'attendances' => fn ($q) => $q->with('attendanceSession.teachingAssignment.subject'),
        ])
            ->whereHas('classStudents', fn ($q) => $q
                ->where('school_class_id', $class->id)
                ->where('academic_year_id', $activeYear?->id)
                ->whereNull('ended_at')
            )
            ->get();

        return $students;
    }

    public function index(Request $request)
    {
        $teacher = $request->user()->teacher;
        $activeYear = AcademicYear::where('is_active', true)->first();
        $myClass = $this->getMyClass($request);

        if (! $teacher || ! $activeYear || ! $myClass) {
            return Inertia::render('wali-kelas/DashboardWaliPage', [
                'myClass' => null,
                'activeYear' => $activeYear,
                'metrics' => [
                    'total_students' => 0,
                    'average_score' => 0,
                    'attendance_rate' => 0,
                    'at_risk_count' => 0,
                ],
                'atRiskStudents' => [],
            ]);
        }

        $students = $this->getStudentsWithDetails($myClass, $activeYear);

        // Calculate metrics
        $totalStudents = $students->count();

        // Average score across all grades
        $allGrades = $students->flatMap(fn ($s) => $s->grades);
        $averageScore = $allGrades->count() > 0
            ? round($allGrades->avg('score'), 1)
            : 0;

        // Attendance rate
        $totalSessions = AttendanceSession::whereHas('teachingAssignment', fn ($q) => $q->where('school_class_id', $myClass->id))
            ->when($activeYear, fn ($q) => $q->whereHas('teachingAssignment', fn ($ta) => $ta->where('semester_id', $activeYear->activeSemester?->id ?? $activeYear->semesters()->first()?->id)))
            ->count();

        $totalPresent = StudentAttendance::whereHas('student', fn ($q) => $q->whereHas('classStudents', fn ($cs) => $cs
            ->where('school_class_id', $myClass->id)
            ->where('academic_year_id', $activeYear?->id)
            ->whereNull('ended_at')
        ))
            ->whereIn('status', ['present', 'late'])
            ->count();

        $attendanceRate = $totalSessions > 0 ? round(($totalPresent / ($totalStudents * max($totalSessions, 1))) * 100, 1) : 0;

        // At-risk students
        $atRiskStudents = $students->map(function ($student) {
            $grades = $student->grades;
            $avgScore = $grades->count() > 0 ? round($grades->avg('score'), 1) : 0;

            $studentAttendances = $student->attendances;
            $totalSessions = $studentAttendances->count();
            $presentCount = $studentAttendances->where('status', 'present')->count() + $studentAttendances->where('status', 'hadir')->count() + $studentAttendances->where('status', 'late')->count();
            $attendanceRateVal = $totalSessions > 0 ? round(($presentCount / $totalSessions) * 100, 1) : 0;

            $riskFactors = [];
            if ($attendanceRateVal < 75) {
                $riskFactors[] = "Presensi {$attendanceRateVal}% (<75%)";
            }

            $lowGrades = $grades->where('score', '<', 70);
            foreach ($lowGrades as $grade) {
                $subName = $grade->assessment?->teachingAssignment?->subject?->name ?? 'Mata Pelajaran';
                $riskFactors[] = "{$subName} {$grade->score} (<KKTP)";
            }

            return [
                'id' => 'std-'.$student->id,
                'name' => $student->user->name,
                'nisn' => $student->nisn,
                'avatarLetter' => strtoupper(substr($student->user->name, 0, 1)),
                'riskFactor' => implode(' & ', $riskFactors) ?: 'Tidak ada risiko terdeteksi',
                'attendanceRate' => $attendanceRateVal,
                'averageScore' => $avgScore,
                'parentPhone' => $student->parents->first()?->user->phone ?? '081234567890',
            ];
        })
            ->filter(fn ($s) => $s['attendanceRate'] < 75 || $s['averageScore'] < 70)
            ->values()
            ->toArray();

        return Inertia::render('wali-kelas/DashboardWaliPage', [
            'myClass' => [
                'id' => $myClass->id,
                'name' => $myClass->name,
            ],
            'activeYear' => $activeYear,
            'metrics' => [
                'total_students' => $totalStudents,
                'average_score' => $averageScore,
                'attendance_rate' => $attendanceRate,
                'at_risk_count' => count($atRiskStudents),
            ],
            'atRiskStudents' => $atRiskStudents,
        ]);
    }

    public function presensi(Request $request)
    {
        $teacher = $request->user()->teacher;
        $activeYear = AcademicYear::where('is_active', true)->first();
        $myClass = $this->getMyClass($request);

        if (! $teacher || ! $activeYear || ! $myClass) {
            return Inertia::render('wali-kelas/PresensiKelasPage', [
                'myClass' => null,
                'activeYear' => $activeYear,
                'leaveRequests' => [],
                'attendanceSummary' => [],
                'classSummary' => [
                    'totalHadir' => 0,
                    'totalIzin' => 0,
                    'totalSakit' => 0,
                    'totalAlpa' => 0,
                    'rate' => 0,
                ],
            ]);
        }

        $students = $this->getStudentsWithDetails($myClass, $activeYear);

        // Get attendance sessions for this class in active semester
        $activeSemester = $activeYear->activeSemester ?? $activeYear->semesters()->first();

        $sessions = AttendanceSession::with([
            'teachingAssignment.subject',
            'studentAttendances.student.user',
        ])
            ->whereHas('teachingAssignment', fn ($q) => $q->where('school_class_id', $myClass->id))
            ->when($activeSemester, fn ($q) => $q->whereHas('teachingAssignment', fn ($ta) => $ta->where('semester_id', $activeSemester->id)))
            ->orderBy('attendance_date', 'desc')
            ->get();

        // Build attendance summary per student
        $attendanceSummary = $students->map(function ($student) use ($sessions) {
            $studentAttendances = $student->attendances;

            $hadir = $studentAttendances->whereIn('status', ['present', 'late'])->count();
            $izin = $studentAttendances->where('status', 'permission')->count();
            $sakit = $studentAttendances->where('status', 'sick')->count();
            $alpa = $studentAttendances->where('status', 'absent')->count();
            $totalSessions = $sessions->count();

            return [
                'id' => 'std-'.$student->id,
                'name' => $student->user->name,
                'nisn' => $student->nisn,
                'hadir' => $hadir,
                'izin' => $izin,
                'sakit' => $sakit,
                'alpa' => $alpa,
                'totalSessions' => $totalSessions,
            ];
        })->toArray();

        // Class summary
        $totalHadir = array_sum(array_column($attendanceSummary, 'hadir'));
        $totalIzin = array_sum(array_column($attendanceSummary, 'izin'));
        $totalSakit = array_sum(array_column($attendanceSummary, 'sakit'));
        $totalAlpa = array_sum(array_column($attendanceSummary, 'alpa'));
        $grandTotal = $totalHadir + $totalIzin + $totalSakit + $totalAlpa;
        $rate = $grandTotal > 0 ? round(($totalHadir / $grandTotal) * 1000) / 10 : 0;

        // Leave requests yang menunggu verifikasi wali kelas.
        $leaveRequests = LeaveRequest::with('student.user')
            ->whereIn('student_id', $students->pluck('id'))
            ->orderByRaw("CASE status WHEN 'Menunggu' THEN 0 ELSE 1 END")
            ->latest()
            ->get()
            ->map(function (LeaveRequest $leaveRequest) {
                $start = $leaveRequest->start_date;
                $end = $leaveRequest->end_date;

                $dateRange = $start?->translatedFormat('d F Y') ?? '-';

                if ($end && $start && ! $end->isSameDay($start)) {
                    $dateRange .= ' - '.$end->translatedFormat('d F Y');
                }

                return [
                    'id' => $leaveRequest->id,
                    'studentName' => $leaveRequest->student?->user?->name ?? '-',
                    'nisn' => $leaveRequest->student?->nisn ?? '-',
                    'category' => $leaveRequest->category,
                    'dateRange' => $dateRange,
                    'reason' => $leaveRequest->reason,
                    'documentFile' => $leaveRequest->attachment_name ?? 'Tidak ada lampiran',
                    'attachmentUrl' => $leaveRequest->attachment_path
                        ? Storage::disk('public')->url($leaveRequest->attachment_path)
                        : null,
                    'status' => $leaveRequest->status,
                ];
            })
            ->values()
            ->all();

        return Inertia::render('wali-kelas/PresensiKelasPage', [
            'myClass' => [
                'id' => $myClass->id,
                'name' => $myClass->name,
            ],
            'activeYear' => $activeYear,
            'leaveRequests' => $leaveRequests,
            'attendanceSummary' => $attendanceSummary,
            'classSummary' => [
                'totalHadir' => $totalHadir,
                'totalIzin' => $totalIzin,
                'totalSakit' => $totalSakit,
                'totalAlpa' => $totalAlpa,
                'rate' => $rate,
            ],
        ]);
    }

    public function rekapNilai(Request $request)
    {
        $teacher = $request->user()->teacher;
        $activeYear = AcademicYear::where('is_active', true)->first();
        $myClass = $this->getMyClass($request);

        if (! $teacher || ! $activeYear || ! $myClass) {
            return Inertia::render('wali-kelas/RekapNilaiPage', [
                'myClass' => null,
                'activeYear' => $activeYear,
                'dbStudents' => [],
            ]);
        }

        $students = $this->getStudentsWithDetails($myClass, $activeYear);

        $dbStudents = $students->map(function ($student, $index) {
            $grades = $student->grades;
            $avgScore = $grades->count() > 0 ? round($grades->avg('score'), 1) : 0;

            $report = $student->reportCards->first();

            // Group grades by subject
            $subjectGrades = [];
            foreach ($grades as $grade) {
                $subjectName = $grade->assessment?->teachingAssignment?->subject?->name ?? 'Mata Pelajaran';
                if (! isset($subjectGrades[$subjectName])) {
                    $subjectGrades[$subjectName] = [];
                }
                $subjectGrades[$subjectName][] = $grade->score;
            }

            // Calculate average per subject
            $subjectAverages = [];
            foreach ($subjectGrades as $subject => $scores) {
                $subjectAverages[$subject] = round(array_sum($scores) / count($scores), 1);
            }

            return [
                'id' => (string) $student->id,
                'name' => $student->user->name,
                'nisn' => $student->nisn,
                'gpa' => $avgScore,
                'rank' => $report?->rank ?? ($index + 1),
                'notes' => $report?->notes ?? 'Menunjukkan perkembangan belajar yang baik.',
                'status' => $report?->status ?? 'Terbit',
                'subjectGrades' => $subjectAverages,
            ];
        })->values()->toArray();

        // Sort by GPA descending for ranking
        usort($dbStudents, fn ($a, $b) => $b['gpa'] <=> $a['gpa']);
        foreach ($dbStudents as $index => &$student) {
            $student['rank'] = $index + 1;
        }

        return Inertia::render('wali-kelas/RekapNilaiPage', [
            'myClass' => [
                'id' => $myClass->id,
                'name' => $myClass->name,
            ],
            'activeYear' => $activeYear,
            'dbStudents' => $dbStudents,
        ]);
    }

    public function dossier(Request $request)
    {
        $teacher = $request->user()->teacher;
        $activeYear = AcademicYear::where('is_active', true)->first();
        $myClass = $this->getMyClass($request);

        if (! $teacher || ! $activeYear || ! $myClass) {
            return Inertia::render('wali-kelas/DossierSiswaPage', [
                'myClass' => null,
                'activeYear' => $activeYear,
                'dbStudents' => [],
            ]);
        }

        $students = $this->getStudentsWithDetails($myClass, $activeYear);

        $dbStudents = $students->map(function ($student) {
            $grades = $student->grades;

            // Group grades by subject
            $subjectGrades = [];
            foreach ($grades as $grade) {
                $subjectName = $grade->assessment?->teachingAssignment?->subject?->name ?? 'Mata Pelajaran';
                if (! isset($subjectGrades[$subjectName])) {
                    $subjectGrades[$subjectName] = [];
                }
                $subjectGrades[$subjectName][] = $grade->score;
            }

            // Calculate averages per subject
            $gradeDetails = [];
            foreach ($subjectGrades as $subject => $scores) {
                $avg = round(array_sum($scores) / count($scores), 1);
                $gradeDetails[] = [
                    'id' => 'g-'.uniqid(),
                    'subjectName' => $subject,
                    'teacherName' => 'Guru Mapel', // Would need to join through assessment
                    'formatif' => $scores[0] ?? 0,
                    'sts' => $scores[1] ?? 0,
                    'sas' => $scores[2] ?? 0,
                    'finalScore' => $avg,
                    'kktpPassed' => $avg >= 70,
                ];
            }

            $allGrades = collect($gradeDetails)->pluck('finalScore');
            $avgScore = $allGrades->isNotEmpty() ? round($allGrades->avg(), 1) : 0;

            // Attendance
            $studentAttendances = $student->attendances;
            $totalSessions = $studentAttendances->count();
            $hadir = $studentAttendances->where('status', 'hadir')->count() + $studentAttendances->where('status', 'present')->count() + $studentAttendances->where('status', 'late')->count();
            $izin = $studentAttendances->where('status', 'izin')->count() + $studentAttendances->where('status', 'permission')->count();
            $sakit = $studentAttendances->where('status', 'sakit')->count() + $studentAttendances->where('status', 'sick')->count();
            $alpa = $studentAttendances->where('status', 'alpa')->count() + $studentAttendances->where('status', 'absent')->count();
            $rate = $totalSessions > 0 ? round(($hadir / $totalSessions) * 1000) / 10 : 0;

            // Primary parent
            $primaryParent = $student->parents->where('pivot.is_primary', true)->first();

            return [
                'id' => 'std-'.$student->id,
                'name' => $student->user->name,
                'nisn' => $student->nisn,
                'rank' => 1, // Would need proper ranking
                'gender' => $student->gender ?? 'L',
                'avatarLetter' => strtoupper(substr($student->user->name, 0, 1)),
                'status' => $avgScore >= 70 && $rate >= 75 ? 'Aman' : 'Perhatian Khusus',
                'attendance' => [
                    'hadir' => $hadir,
                    'izin' => $izin,
                    'sakit' => $sakit,
                    'alpa' => $alpa,
                    'rate' => $rate,
                ],
                'parent' => [
                    'name' => $primaryParent?->user->name ?? 'Orang Tua',
                    'relation' => $primaryParent?->pivot->relationship ?? 'Wali Murid',
                    'phone' => $primaryParent?->user->phone ?? '081234567890',
                    'address' => $primaryParent?->address ?? 'Alamat tidak tersedia',
                ],
                'grades' => $gradeDetails,
            ];
        })->values()->toArray();

        return Inertia::render('wali-kelas/DossierSiswaPage', [
            'myClass' => [
                'id' => $myClass->id,
                'name' => $myClass->name,
            ],
            'activeYear' => $activeYear,
            'dbStudents' => $dbStudents,
        ]);
    }

    public function bimbingan(Request $request)
    {
        $teacher = $request->user()->teacher;
        $activeYear = AcademicYear::where('is_active', true)->first();
        $myClass = $this->getMyClass($request);

        if (! $teacher || ! $activeYear || ! $myClass) {
            return Inertia::render('wali-kelas/BimbinganPage', [
                'myClass' => null,
                'activeYear' => $activeYear,
                'dbLogs' => [],
                'students' => [],
            ]);
        }

        $logs = Bimbingan::with(['student.user', 'schoolClass'])
            ->where('teacher_id', $teacher->id)
            ->orderBy('date', 'desc')
            ->get();

        $students = Student::with('user')
            ->whereHas('classStudents', fn ($q) => $q
                ->where('school_class_id', $myClass->id)
                ->where('academic_year_id', $activeYear?->id)
                ->whereNull('ended_at')
            )
            ->get();

        return Inertia::render('wali-kelas/BimbinganPage', [
            'myClass' => [
                'id' => $myClass->id,
                'name' => $myClass->name,
            ],
            'activeYear' => $activeYear,
            'dbLogs' => $logs,
            'students' => $students,
        ]);
    }

    public function pengumuman(Request $request)
    {
        $teacher = $request->user()->teacher;
        $activeYear = AcademicYear::where('is_active', true)->first();
        $myClass = $this->getMyClass($request);

        if (! $teacher || ! $activeYear || ! $myClass) {
            return Inertia::render('wali-kelas/PengumumanWaliPage', [
                'myClass' => null,
                'activeYear' => $activeYear,
                'dbAnnouncements' => [],
            ]);
        }

        $announcements = Announcement::with(['author', 'schoolClass'])
            ->where(function ($q) use ($myClass) {
                $q->whereIn('target_role', ['all', 'wali-kelas', 'guru']);
                if ($myClass) {
                    $q->orWhere('school_class_id', $myClass->id);
                }
            })
            ->orderBy('is_pinned', 'desc')
            ->orderBy('published_at', 'desc')
            ->get();

        return Inertia::render('wali-kelas/PengumumanWaliPage', [
            'myClass' => [
                'id' => $myClass->id,
                'name' => $myClass->name,
            ],
            'activeYear' => $activeYear,
            'dbAnnouncements' => $announcements,
        ]);
    }
}

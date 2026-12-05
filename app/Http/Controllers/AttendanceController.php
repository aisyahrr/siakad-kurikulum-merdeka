<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\AttendanceSession;
use App\Models\LeaveRequest;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AttendanceController extends Controller
{
    public function teacherAttendance(Request $request)
    {
        $teacher = $request->user()->teacher;
        $date = $request->input('date', now()->toDateString());
        $classId = $request->input('class_id');
        $subjectId = $request->input('subject_id');

        $classes = SchoolClass::all();
        $subjects = Subject::all();

        $session = null;
        $attendances = [];

        if ($classId && $subjectId && $teacher) {
            $session = AttendanceSession::with('attendances.student.user')
                ->where('teacher_id', $teacher->id)
                ->where('school_class_id', $classId)
                ->where('subject_id', $subjectId)
                ->where('date', $date)
                ->first();

            if ($session) {
                $attendances = $session->attendances;
            }
        }

        return Inertia::render('guru/PresensiGuruPage', [
            'classes' => $classes,
            'subjects' => $subjects,
            'currentSession' => $session,
            'attendances' => $attendances,
        ]);
    }

    public function saveTeacherAttendance(Request $request)
    {
        $teacher = $request->user()->teacher;

        $validated = $request->validate([
            'school_class_id' => 'required|exists:school_classes,id',
            'subject_id' => 'required|exists:subjects,id',
            'date' => 'required|date',
            'title' => 'nullable|string',
            'meeting_id' => 'nullable|exists:meetings,id',
            'records' => 'required|array',
            'records.*.student_id' => 'required|exists:students,id',
            'records.*.status' => 'required|in:Hadir,Izin,Sakit,Alpa',
            'records.*.note' => 'nullable|string|max:255',
        ]);

        $session = AttendanceSession::firstOrCreate(
            [
                'teacher_id' => $teacher?->id,
                'school_class_id' => $validated['school_class_id'],
                'subject_id' => $validated['subject_id'],
                'date' => $validated['date'],
            ],
            [
                'title' => $validated['title'] ?? 'Presensi Harian',
                'meeting_id' => $validated['meeting_id'] ?? null,
            ]
        );

        foreach ($validated['records'] as $record) {
            Attendance::updateOrCreate(
                [
                    'attendance_session_id' => $session->id,
                    'student_id' => $record['student_id'],
                ],
                [
                    'status' => $record['status'],
                    'note' => $record['note'] ?? null,
                    'check_in_time' => now()->toTimeString(),
                ]
            );
        }

        return redirect()->back()->with('success', 'Presensi berhasil disimpan.');
    }

    public function studentAttendance(Request $request)
    {
        $student = $request->user()->student;

        if (! $student) {
            return Inertia::render('siswa/PresensiPage', ['error' => 'Data profil siswa tidak ditemukan.']);
        }

        $attendances = StudentAttendance::with(['attendanceSession.teachingAssignment.subject'])
            ->where('student_id', $student->id)
            ->orderByDesc('created_at')
            ->get();

        $leaveRequests = LeaveRequest::with('student.user')
            ->where('student_id', $student->id)
            ->latest()
            ->get();

        return Inertia::render('siswa/PresensiPage', [
            'dbAttendances' => $attendances->map(function ($att) {
                return [
                    'id' => $att->id,
                    'date' => $att->attendanceSession?->attendance_date?->format('Y-m-d'),
                    'subject' => $att->attendanceSession->teachingAssignment->subject->name ?? '-',
                    'status' => $att->status,
                    'notes' => $att->notes,
                ];
            }),
            'dbLeaveRequests' => $this->mapLeaveRequests($leaveRequests),
        ]);
    }

    public function parentAttendance(Request $request)
    {
        $user = $request->user();
        $child = $user->parent?->students()->with('user')->first()
            ?? Student::where('parent_user_id', $user->id)->with('user')->first();

        if (! $child) {
            return Inertia::render('orangtua/PresensiAnakPage', [
                'studentInfo' => null,
                'attendanceStats' => $this->buildAttendanceStats(collect()),
                'dbLeaveRequests' => [],
            ]);
        }

        $attendances = StudentAttendance::where('student_id', $child->id)->get();

        $leaveRequests = LeaveRequest::with('student.user')
            ->where('student_id', $child->id)
            ->latest()
            ->get();

        $currentClass = $child->currentClass();

        return Inertia::render('orangtua/PresensiAnakPage', [
            'studentInfo' => [
                'name' => $child->user?->name ?? 'Siswa',
                'nisn' => $child->nisn,
                'rombel' => $currentClass?->name ?? '-',
            ],
            'attendanceStats' => $this->buildAttendanceStats($attendances),
            'dbLeaveRequests' => $this->mapLeaveRequests($leaveRequests),
        ]);
    }

    /**
     * @param  Collection<int, StudentAttendance>  $attendances
     * @return array<string, int|float>
     */
    private function buildAttendanceStats($attendances): array
    {
        $hadir = $attendances->whereIn('status', ['present', 'late'])->count();
        $izin = $attendances->where('status', 'permission')->count();
        $sakit = $attendances->where('status', 'sick')->count();
        $alpa = $attendances->where('status', 'absent')->count();
        $total = $attendances->count();

        return [
            'hadir' => $hadir,
            'izin' => $izin,
            'sakit' => $sakit,
            'alpa' => $alpa,
            'totalSessions' => $total,
            'rate' => $total > 0 ? round(($hadir / $total) * 100, 1) : 0.0,
        ];
    }

    /**
     * @param  Collection<int, LeaveRequest>  $leaveRequests
     * @return array<int, array<string, mixed>>
     */
    private function mapLeaveRequests($leaveRequests): array
    {
        return $leaveRequests->map(function (LeaveRequest $leaveRequest) {
            $start = $leaveRequest->start_date;
            $end = $leaveRequest->end_date;

            $dateRange = $start?->translatedFormat('d F Y') ?? '-';

            if ($end && $start && ! $end->isSameDay($start)) {
                $dateRange .= ' - '.$end->translatedFormat('d F Y');
            }

            return [
                'id' => $leaveRequest->id,
                'studentName' => $leaveRequest->student?->user?->name,
                'nisn' => $leaveRequest->student?->nisn,
                'category' => $leaveRequest->category,
                'date' => $start?->format('Y-m-d'),
                'dateRange' => $dateRange,
                'reason' => $leaveRequest->reason,
                'documentFile' => $leaveRequest->attachment_name ?? 'Tidak ada lampiran',
                'attachmentUrl' => $leaveRequest->attachment_path
                    ? Storage::disk('public')->url($leaveRequest->attachment_path)
                    : null,
                'status' => $leaveRequest->status,
            ];
        })->values()->all();
    }
}

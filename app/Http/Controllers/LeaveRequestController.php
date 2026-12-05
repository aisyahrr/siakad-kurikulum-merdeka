<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\AttendanceSession;
use App\Models\HomeroomAssignment;
use App\Models\LeaveRequest;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentAttendance;
use Illuminate\Http\Request;

class LeaveRequestController extends Controller
{
    public function store(Request $request)
    {
        $student = $this->resolveStudent($request);

        if (! $student) {
            abort(403, 'Akun ini tidak terhubung dengan data siswa.');
        }

        $validated = $request->validate([
            'category' => 'required|in:Sakit,Izin Dispensasi',
            'date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:date',
            'reason' => 'required|string|max:2000',
            'attachment' => 'nullable|file|max:5120|mimes:pdf,jpg,jpeg,png',
        ]);

        $payload = [
            'student_id' => $student->id,
            'requested_by' => $request->user()->id,
            'category' => $validated['category'],
            'start_date' => $validated['date'],
            'end_date' => $validated['end_date'] ?? null,
            'reason' => $validated['reason'],
            'status' => LeaveRequest::STATUS_PENDING,
        ];

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $payload['attachment_path'] = $file->store('leave-requests', 'public');
            $payload['attachment_name'] = $file->getClientOriginalName();
        }

        LeaveRequest::create($payload);

        return redirect()->back()->with(
            'success',
            'Pengajuan izin berhasil dikirim dan menunggu verifikasi wali kelas.'
        );
    }

    public function approve(Request $request, LeaveRequest $leaveRequest)
    {
        $this->authorizeHomeroom($request, $leaveRequest);

        $leaveRequest->update([
            'status' => LeaveRequest::STATUS_APPROVED,
            'verified_by' => $request->user()->id,
            'verified_at' => now(),
            'verification_note' => $request->input('verification_note'),
        ]);

        $this->syncAttendance($leaveRequest);

        return redirect()->back()->with(
            'success',
            'Pengajuan izin disetujui dan presensi siswa diperbarui.'
        );
    }

    public function reject(Request $request, LeaveRequest $leaveRequest)
    {
        $this->authorizeHomeroom($request, $leaveRequest);

        $leaveRequest->update([
            'status' => LeaveRequest::STATUS_REJECTED,
            'verified_by' => $request->user()->id,
            'verified_at' => now(),
            'verification_note' => $request->input('verification_note'),
        ]);

        return redirect()->back()->with('success', 'Pengajuan izin ditolak.');
    }

    private function resolveStudent(Request $request): ?Student
    {
        $user = $request->user();

        if ($user->hasRole('orangtua')) {
            $student = $user->parent?->students()->first();

            return $student ?? Student::where('parent_user_id', $user->id)->first();
        }

        return $user->student;
    }

    private function authorizeHomeroom(Request $request, LeaveRequest $leaveRequest): void
    {
        $teacher = $request->user()->teacher;

        if (! $teacher) {
            abort(403, 'Data guru tidak ditemukan.');
        }

        $activeYear = AcademicYear::where('is_active', true)->first();

        $classId = $leaveRequest->student
            ?->classStudents()
            ->whereNull('ended_at')
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->latest('id')
            ->value('school_class_id');

        $isHomeroom = $classId && (
            HomeroomAssignment::query()
                ->where('teacher_id', $teacher->id)
                ->where('school_class_id', $classId)
                ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
                ->exists()
            || SchoolClass::query()
                ->where('id', $classId)
                ->where('wali_kelas_id', $teacher->id)
                ->exists()
        );

        abort_unless($isHomeroom, 403, 'Anda bukan wali kelas siswa ini.');
    }

    private function syncAttendance(LeaveRequest $leaveRequest): void
    {
        $student = $leaveRequest->student;

        if (! $student) {
            return;
        }

        $classId = $student->currentClass()?->id;

        if (! $classId) {
            return;
        }

        $dates = collect([$leaveRequest->start_date]);

        if ($leaveRequest->start_date && $leaveRequest->end_date && $leaveRequest->end_date->gt($leaveRequest->start_date)) {
            $dates = collect();
            $cursor = $leaveRequest->start_date->copy();

            while ($cursor->lte($leaveRequest->end_date)) {
                $dates->push($cursor->copy());
                $cursor->addDay();
            }
        }

        $sessionIds = AttendanceSession::query()
            ->whereIn('attendance_date', $dates->map(fn ($date) => $date->toDateString()))
            ->whereHas('teachingAssignment', fn ($q) => $q->where('school_class_id', $classId))
            ->pluck('id');

        foreach ($sessionIds as $sessionId) {
            StudentAttendance::updateOrCreate(
                [
                    'attendance_session_id' => $sessionId,
                    'student_id' => $student->id,
                ],
                [
                    'status' => $leaveRequest->attendanceStatus(),
                    'notes' => 'Izin disetujui: '.$leaveRequest->reason,
                    'recorded_by' => $leaveRequest->verified_by,
                ]
            );
        }
    }
}

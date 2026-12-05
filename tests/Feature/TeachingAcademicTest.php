<?php

use App\Models\Meeting;
use App\Models\Schedule;
use App\Models\Semester;
use App\Models\StudentAttendance;
use App\Models\Subject;
use App\Models\TeachingAssignment;
use App\Models\User;
use Database\Seeders\AcademicMasterSeeder;
use Database\Seeders\UserSeeder;

beforeEach(function () {
    $this->seed(UserSeeder::class);
    $this->seed(AcademicMasterSeeder::class);
});

test('guru can view schedule and admin can add new schedule', function () {
    $admin = User::where('role', 'admin')->first();
    $guru = User::where('email', 'guru@siakad.test')->first();
    $mat = Subject::where('code', 'MAT-P')->first();
    $semester = Semester::where('is_active', true)->first();

    $assignment = TeachingAssignment::where('teacher_id', $guru->teacher->id)
        ->where('subject_id', $mat->id)
        ->where('semester_id', $semester->id)
        ->first();

    // 1. View schedule.
    $this->actingAs($guru)->get(route('guru.jadwal'))->assertOk();

    // 2. Admin adds a new schedule.
    $storeResponse = $this->actingAs($admin)->post(route('admin.jadwal-pelajaran.store'), [
        'teaching_assignment_id' => $assignment->id,
        'day' => 'Selasa',
        'start_time' => '11:00',
        'end_time' => '12:30',
        'room' => 'Lab Biologi',
        'topic' => 'Biologi Sel & Genetika',
    ]);

    $storeResponse->assertRedirect();
    expect(Schedule::where('room', 'Lab Biologi')->exists())->toBeTrue();
});

test('guru can view meetings and add new meeting', function () {
    $guru = User::where('email', 'guru@siakad.test')->first();
    $mat = Subject::where('code', 'MAT-P')->first();
    $semester = Semester::where('is_active', true)->first();

    $assignment = TeachingAssignment::where('teacher_id', $guru->teacher->id)
        ->where('subject_id', $mat->id)
        ->where('semester_id', $semester->id)
        ->first();

    // 1. View meetings.
    $this->actingAs($guru)->get(route('guru.pertemuan'))->assertOk();

    // 2. Add new meeting.
    $storeResponse = $this->actingAs($guru)->post(route('guru.pertemuan.store'), [
        'teaching_assignment_id' => $assignment->id,
        'meeting_number' => 2,
        'title' => 'Integral Parsial dan Substitusi',
        'description' => 'Materi pembahasan integral teknik lanjutan.',
        'meeting_date' => now()->addDays(7)->toDateString(),
        'status' => 'completed',
    ]);

    $storeResponse->assertRedirect();
    expect(Meeting::where('title', 'Integral Parsial dan Substitusi')->exists())->toBeTrue();
});

test('guru can record attendance and siswa can view their attendance', function () {
    $guru = User::where('email', 'guru@siakad.test')->first();
    $siswa = User::where('email', 'siswa@siakad.test')->first();
    $mat = Subject::where('code', 'MAT-P')->first();
    $semester = Semester::where('is_active', true)->first();

    $assignment = TeachingAssignment::where('teacher_id', $guru->teacher->id)
        ->where('subject_id', $mat->id)
        ->where('semester_id', $semester->id)
        ->first();

    // 1. Teacher records attendance.
    $postResponse = $this->actingAs($guru)->post(route('guru.presensi.store', $assignment), [
        'attendance_date' => now()->toDateString(),
        'topic' => 'Presensi Sesi Khusus',
        'records' => [
            [
                'student_id' => $siswa->student->id,
                'status' => 'Hadir',
                'note' => 'Aktif bertanya di kelas',
            ],
        ],
    ]);

    $postResponse->assertOk();

    $attendanceRecord = StudentAttendance::where('student_id', $siswa->student->id)->latest()->first();
    expect($attendanceRecord)->not->toBeNull();
    expect($attendanceRecord->status)->toBe('present');

    // 2. Siswa views their attendance.
    $this->actingAs($siswa)->get(route('siswa.presensi'))->assertOk();

    // 3. Siswa views their schedule.
    $this->actingAs($siswa)->get(route('siswa.schedule'))->assertOk();
});

<?php

use App\Models\AcademicYear;
use App\Models\ClassStudent;
use App\Models\HomeroomAssignment;
use App\Models\LeaveRequest;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    foreach (['admin', 'guru', 'wali-kelas', 'siswa', 'orangtua'] as $role) {
        Role::firstOrCreate(['name' => $role, 'guard_name' => 'web']);
    }

    $this->year = AcademicYear::create([
        'name' => '2026/2027',
        'start_date' => '2026-07-01',
        'end_date' => '2027-06-30',
        'is_active' => true,
    ]);

    Semester::create([
        'academic_year_id' => $this->year->id,
        'name' => 'Ganjil',
        'start_date' => '2026-07-01',
        'end_date' => '2026-12-31',
        'is_active' => true,
    ]);

    $this->class = SchoolClass::create([
        'name' => 'XII TEST 1',
        'grade_level' => 'XII',
        'capacity' => 36,
    ]);

    $this->waliUser = User::create([
        'name' => 'Wali Test',
        'email' => 'wali.test@example.com',
        'password' => 'password',
        'is_active' => true,
    ]);
    $this->waliUser->assignRole('wali-kelas');

    $this->waliTeacher = Teacher::create([
        'user_id' => $this->waliUser->id,
        'nip' => '1111111111',
    ]);

    $this->class->update(['wali_kelas_id' => $this->waliTeacher->id]);

    HomeroomAssignment::create([
        'teacher_id' => $this->waliTeacher->id,
        'school_class_id' => $this->class->id,
        'academic_year_id' => $this->year->id,
    ]);

    $this->siswaUser = User::create([
        'name' => 'Siswa Test',
        'email' => 'siswa.test@example.com',
        'password' => 'password',
        'is_active' => true,
    ]);
    $this->siswaUser->assignRole('siswa');

    $this->student = Student::create([
        'user_id' => $this->siswaUser->id,
        'nisn' => '9999999999',
        'gender' => 'L',
        'status' => 'Aktif',
    ]);

    ClassStudent::create([
        'school_class_id' => $this->class->id,
        'student_id' => $this->student->id,
        'academic_year_id' => $this->year->id,
    ]);

    $this->ortuUser = User::create([
        'name' => 'Orang Tua Test',
        'email' => 'ortu.test@example.com',
        'password' => 'password',
        'is_active' => true,
    ]);
    $this->ortuUser->assignRole('orangtua');

    $this->student->update(['parent_user_id' => $this->ortuUser->id]);
});

test('siswa can submit a leave request', function () {
    $response = $this->actingAs($this->siswaUser)->post(route('siswa.izin.store'), [
        'category' => 'Sakit',
        'date' => '2026-11-20',
        'reason' => 'Demam dan disarankan istirahat oleh dokter.',
    ]);

    $response->assertRedirect();

    $leave = LeaveRequest::where('student_id', $this->student->id)->first();

    expect($leave)->not->toBeNull();
    expect($leave->category)->toBe('Sakit');
    expect($leave->status)->toBe(LeaveRequest::STATUS_PENDING);
    expect($leave->requested_by)->toBe($this->siswaUser->id);
});

test('orang tua can submit a leave request for their child', function () {
    $response = $this->actingAs($this->ortuUser)->post(route('orangtua.izin.store'), [
        'category' => 'Izin Dispensasi',
        'date' => '2026-11-21',
        'reason' => 'Mengikuti lomba tingkat provinsi.',
    ]);

    $response->assertRedirect();

    expect(
        LeaveRequest::where('student_id', $this->student->id)
            ->where('category', 'Izin Dispensasi')
            ->exists()
    )->toBeTrue();
});

test('wali kelas can approve a leave request', function () {
    $leave = LeaveRequest::create([
        'student_id' => $this->student->id,
        'requested_by' => $this->siswaUser->id,
        'category' => 'Sakit',
        'start_date' => '2026-11-20',
        'reason' => 'Demam.',
        'status' => LeaveRequest::STATUS_PENDING,
    ]);

    $response = $this->actingAs($this->waliUser)->patch(
        route('wali.leave.approve', $leave)
    );

    $response->assertRedirect();

    $leave->refresh();

    expect($leave->status)->toBe(LeaveRequest::STATUS_APPROVED);
    expect($leave->verified_by)->toBe($this->waliUser->id);
    expect($leave->verified_at)->not->toBeNull();
});

test('wali kelas can reject a leave request', function () {
    $leave = LeaveRequest::create([
        'student_id' => $this->student->id,
        'requested_by' => $this->siswaUser->id,
        'category' => 'Izin Dispensasi',
        'start_date' => '2026-11-22',
        'reason' => 'Urusan keluarga.',
        'status' => LeaveRequest::STATUS_PENDING,
    ]);

    $response = $this->actingAs($this->waliUser)->patch(
        route('wali.leave.reject', $leave)
    );

    $response->assertRedirect();
    expect($leave->fresh()->status)->toBe(LeaveRequest::STATUS_REJECTED);
});

test('a non homeroom teacher cannot approve a leave request', function () {
    $otherUser = User::create([
        'name' => 'Guru Lain',
        'email' => 'guru.lain@example.com',
        'password' => 'password',
        'is_active' => true,
    ]);
    $otherUser->assignRole('wali-kelas');

    Teacher::create([
        'user_id' => $otherUser->id,
        'nip' => '2222222222',
    ]);

    $leave = LeaveRequest::create([
        'student_id' => $this->student->id,
        'requested_by' => $this->siswaUser->id,
        'category' => 'Sakit',
        'start_date' => '2026-11-23',
        'reason' => 'Demam.',
        'status' => LeaveRequest::STATUS_PENDING,
    ]);

    $response = $this->actingAs($otherUser)->patch(
        route('wali.leave.approve', $leave)
    );

    $response->assertForbidden();
    expect($leave->fresh()->status)->toBe(LeaveRequest::STATUS_PENDING);
});

test('wali kelas presensi page lists submitted leave requests', function () {
    LeaveRequest::create([
        'student_id' => $this->student->id,
        'requested_by' => $this->siswaUser->id,
        'category' => 'Sakit',
        'start_date' => '2026-11-20',
        'reason' => 'Demam.',
        'status' => LeaveRequest::STATUS_PENDING,
    ]);

    $response = $this->actingAs($this->waliUser)->get(route('wali.presensi'));

    $response->assertOk();
    $response->assertInertia(
        fn ($page) => $page
            ->component('wali-kelas/PresensiKelasPage')
            ->has('leaveRequests', 1)
    );
});

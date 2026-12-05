<?php

use App\Models\Meeting;
use App\Models\Quiz;
use App\Models\Schedule;
use App\Models\Semester;
use App\Models\Subject;
use App\Models\TeachingAssignment;
use App\Models\User;
use Database\Seeders\AcademicMasterSeeder;
use Database\Seeders\UserSeeder;

beforeEach(function () {
    $this->seed(UserSeeder::class);
    $this->seed(AcademicMasterSeeder::class);
});

test('guru static UI pages can be rendered', function () {
    $guru = User::where('role', 'guru')->first();

    $this->actingAs($guru)->get(route('guru.dashboard'))->assertOk();
    $this->actingAs($guru)->get(route('guru.mata-pelajaran'))->assertOk();
    $this->actingAs($guru)->get(route('guru.pengumuman'))->assertOk();
});

test('guru can update and delete meeting', function () {
    $guru = User::where('role', 'guru')->first();
    $mat = Subject::where('code', 'MAT-P')->first();
    $semester = Semester::where('is_active', true)->first();

    $assignment = TeachingAssignment::where('teacher_id', $guru->teacher->id)
        ->where('subject_id', $mat->id)
        ->where('semester_id', $semester->id)
        ->first();

    $meeting = Meeting::create([
        'teaching_assignment_id' => $assignment->id,
        'meeting_number' => 5,
        'meeting_date' => '2026-11-25',
        'topic' => 'Pertemuan Aljabar Linear',
        'title' => 'Pertemuan Aljabar Linear',
        'description' => 'Ringkasan materi bab 1',
        'status' => 'planned',
    ]);

    // Update meeting.
    $updateResponse = $this->actingAs($guru)->put(route('guru.pertemuan.update', $meeting), [
        'teaching_assignment_id' => $assignment->id,
        'meeting_number' => 5,
        'meeting_date' => '2026-11-25',
        'title' => 'Pertemuan Aljabar Linear (Terbit)',
        'description' => 'Ringkasan lengkap',
        'status' => 'completed',
    ]);
    $updateResponse->assertRedirect();
    expect($meeting->fresh()->title)->toBe('Pertemuan Aljabar Linear (Terbit)');
    expect($meeting->fresh()->status)->toBe('completed');

    // Delete meeting.
    $deleteResponse = $this->actingAs($guru)->delete(route('guru.pertemuan.destroy', $meeting));
    $deleteResponse->assertRedirect();
    expect(Meeting::find($meeting->id))->toBeNull();
});

test('admin can update and delete schedule', function () {
    $admin = User::where('role', 'admin')->first();
    $guru = User::where('role', 'guru')->first();
    $mat = Subject::where('code', 'MAT-P')->first();
    $semester = Semester::where('is_active', true)->first();

    $assignment = TeachingAssignment::where('teacher_id', $guru->teacher->id)
        ->where('subject_id', $mat->id)
        ->where('semester_id', $semester->id)
        ->first();

    $schedule = Schedule::create([
        'teaching_assignment_id' => $assignment->id,
        'day' => 'Rabu',
        'start_time' => '13:00',
        'end_time' => '14:30',
        'room' => 'Lab 1',
        'topic' => 'Kalkulus Dasar',
    ]);

    // Update schedule.
    $updateResponse = $this->actingAs($admin)->put(route('admin.jadwal-pelajaran.update', $schedule), [
        'teaching_assignment_id' => $assignment->id,
        'day' => 'Kamis',
        'start_time' => '08:00',
        'end_time' => '09:30',
        'room' => 'Lab 2',
        'topic' => 'Kalkulus Lanjutan',
    ]);
    $updateResponse->assertRedirect();
    expect($schedule->fresh()->day)->toBe('Kamis');
    expect($schedule->fresh()->room)->toBe('Lab 2');

    // Delete schedule.
    $deleteResponse = $this->actingAs($admin)->delete(route('admin.jadwal-pelajaran.destroy', $schedule));
    $deleteResponse->assertRedirect();
    expect(Schedule::find($schedule->id))->toBeNull();
});

test('guru can update and delete quiz', function () {
    $guru = User::where('role', 'guru')->first();
    $mat = Subject::where('code', 'MAT-P')->first();
    $semester = Semester::where('is_active', true)->first();

    $assignment = TeachingAssignment::where('teacher_id', $guru->teacher->id)
        ->where('subject_id', $mat->id)
        ->where('semester_id', $semester->id)
        ->first();

    $quiz = Quiz::create([
        'teaching_assignment_id' => $assignment->id,
        'created_by' => $guru->id,
        'title' => 'Kuis Matriks 1',
        'type' => 'quiz',
        'type_label' => 'Formatif',
        'duration_minutes' => 60,
        'is_published' => false,
    ]);

    // Update quiz.
    $updateResponse = $this->actingAs($guru)->put(route('guru.kuis.update', $quiz), [
        'teaching_assignment_id' => $assignment->id,
        'title' => 'Kuis Matriks 1 Final',
        'type_label' => 'Formatif',
        'duration_minutes' => 90,
        'is_published' => true,
    ]);
    $updateResponse->assertRedirect();
    expect($quiz->fresh()->title)->toBe('Kuis Matriks 1 Final');
    expect($quiz->fresh()->duration_minutes)->toBe(90);

    // Delete quiz.
    $deleteResponse = $this->actingAs($guru)->delete(route('guru.kuis.destroy', $quiz));
    $deleteResponse->assertRedirect();
    expect(Quiz::find($quiz->id))->toBeNull();
});

test('guru operations negative validation cases', function () {
    $admin = User::where('role', 'admin')->first();
    $guru = User::where('role', 'guru')->first();

    // Invalid schedule: invalid assignment, day, and times.
    $scheduleResponse = $this->actingAs($admin)->post(route('admin.jadwal-pelajaran.store'), [
        'teaching_assignment_id' => 99999,
        'day' => 'Minggu',
        'start_time' => '',
        'end_time' => '',
    ]);
    $scheduleResponse->assertSessionHasErrors([
        'teaching_assignment_id',
        'day',
        'start_time',
        'end_time',
    ]);

    // Invalid quiz: missing title and type label.
    $quizResponse = $this->actingAs($guru)->post(route('guru.kuis.store'), [
        'teaching_assignment_id' => 99999,
        'title' => '',
        'type_label' => '',
        'duration_minutes' => 4,
    ]);
    $quizResponse->assertSessionHasErrors([
        'teaching_assignment_id',
        'title',
        'type_label',
    ]);
});

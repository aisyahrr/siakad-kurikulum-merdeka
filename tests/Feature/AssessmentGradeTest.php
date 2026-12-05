<?php

use App\Models\Assessment;
use App\Models\Grade;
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

test('guru can view gradebook and submit assessment scores', function () {
    $guru = User::where('email', 'guru@siakad.test')->first();
    $siswa = User::where('email', 'siswa@siakad.test')->first();
    $activeSemester = Semester::where('is_active', true)->first();
    $mat = Subject::where('code', 'MAT-P')->first();

    $assignment = TeachingAssignment::where('teacher_id', $guru->teacher->id)
        ->where('subject_id', $mat->id)
        ->where('semester_id', $activeSemester->id)
        ->first();

    expect($assignment)->not->toBeNull();

    // 1. Guru accesses gradebook.
    $response = $this->actingAs($guru)->get(route('guru.nilai'));
    $response->assertOk();

    // 2. Guru fetches assessment data for the assignment.
    $this->actingAs($guru)
        ->get(route('guru.nilai.data', $assignment))
        ->assertOk()
        ->assertJsonStructure(['students', 'assessments']);

    // 3. Guru submits a score for an existing assessment.
    $assessment = Assessment::where('teaching_assignment_id', $assignment->id)->first();
    expect($assessment)->not->toBeNull();

    $storeResponse = $this->actingAs($guru)->post(route('guru.nilai.store', $assignment), [
        'grades' => [
            [
                'student_id' => $siswa->student->id,
                'assessment_id' => $assessment->id,
                'score' => 95,
            ],
        ],
    ]);

    $storeResponse->assertOk();

    $grade = Grade::where('student_id', $siswa->student->id)
        ->where('assessment_id', $assessment->id)
        ->first();

    expect($grade)->not->toBeNull();
    expect((float) $grade->score)->toBe(95.0);
});

test('siswa can view their published grades', function () {
    $siswa = User::where('email', 'siswa@siakad.test')->first();

    $response = $this->actingAs($siswa)->get(route('siswa.nilai'));
    $response->assertOk();
});

test('orang tua can view their child grades', function () {
    $ortu = User::where('email', 'orangtua@siakad.test')->first();

    $response = $this->actingAs($ortu)->get(route('orangtua.nilai'));
    $response->assertOk();
});

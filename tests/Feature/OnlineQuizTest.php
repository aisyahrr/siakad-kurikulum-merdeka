<?php

use App\Models\Quiz;
use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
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

test('guru can view quiz list and create new quiz', function () {
    $guru = User::where('email', 'guru@siakad.test')->first();
    $mat = Subject::where('code', 'MAT-P')->first();
    $semester = Semester::where('is_active', true)->first();

    $assignment = TeachingAssignment::where('teacher_id', $guru->teacher->id)
        ->where('subject_id', $mat->id)
        ->where('semester_id', $semester->id)
        ->first();

    // 1. Guru accesses quiz list.
    $this->actingAs($guru)->get(route('guru.kuis'))->assertOk();

    // 2. Guru creates new quiz.
    $storeResponse = $this->actingAs($guru)->post(route('guru.kuis.store'), [
        'teaching_assignment_id' => $assignment->id,
        'title' => 'Kuis Integral Subtitusi & Parsial',
        'type_label' => 'Formatif',
        'duration_minutes' => 60,
        'is_published' => true,
        'questions' => [
            [
                'question' => 'Jelaskan konsep dasar integral substitusi!',
                'question_type' => 'essay',
                'score' => 10,
            ],
        ],
    ]);

    $storeResponse->assertRedirect();
    expect(Quiz::where('title', 'Kuis Integral Subtitusi & Parsial')->exists())->toBeTrue();
});

test('guru can grade essay submission of student', function () {
    $guru = User::where('email', 'guru@siakad.test')->first();
    $attempt = QuizAttempt::first();

    expect($attempt)->not->toBeNull();

    $essayAnswer = QuizAnswer::where('quiz_attempt_id', $attempt->id)
        ->whereHas('question', fn ($query) => $query->where('question_type', 'essay'))
        ->first();

    expect($essayAnswer)->not->toBeNull();

    $gradeResponse = $this->actingAs($guru)->post(route('guru.kuis.grade', $attempt), [
        'answers' => [
            [
                'id' => $essayAnswer->id,
                'score' => 18,
                'feedback' => 'Penjelasan langkah matematis runtut dan jelas.',
            ],
        ],
    ]);

    $gradeResponse->assertRedirect();

    $essayAnswer->refresh();
    expect((float) $essayAnswer->score)->toBe(18.0);
    expect($essayAnswer->feedback)->toContain('runtut dan jelas');

    expect($attempt->fresh()->status)->toBe('graded');
});

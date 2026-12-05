<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quiz_attempts', function (Blueprint $table) {
            $table->id();

            $table->foreignId('quiz_id')
                ->constrained('quizzes')
                ->cascadeOnDelete();

            $table->foreignId('student_id')
                ->constrained('students')
                ->cascadeOnDelete();

            $table->dateTime('started_at')->nullable();
            $table->dateTime('submitted_at')->nullable();

            $table->decimal('score', 7, 2)->nullable();

            $table->enum('status', [
                'in_progress',
                'submitted',
                'graded',
                'expired'
            ])->default('in_progress');

            $table->timestamps();

            $table->unique(
                ['quiz_id', 'student_id'],
                'quiz_attempts_quiz_student_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quiz_attempts');
    }
};

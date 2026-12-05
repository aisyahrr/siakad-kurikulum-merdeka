<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quiz_answers', function (Blueprint $table) {
            $table->id();

            $table->foreignId('quiz_attempt_id')
                ->constrained('quiz_attempts')
                ->cascadeOnDelete();

            $table->foreignId('quiz_question_id')
                ->constrained('quiz_questions')
                ->cascadeOnDelete();

            $table->foreignId('quiz_option_id')
                ->nullable()
                ->constrained('quiz_options')
                ->nullOnDelete();

            $table->text('answer_text')->nullable();
            $table->decimal('score', 7, 2)->nullable();
            $table->boolean('is_correct')->nullable();

            $table->timestamps();

            $table->unique(
                ['quiz_attempt_id', 'quiz_question_id'],
                'quiz_answers_attempt_question_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quiz_answers');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quiz_questions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('quiz_id')
                ->constrained('quizzes')
                ->cascadeOnDelete();

            $table->text('question');
            $table->enum('question_type', [
                'multiple_choice',
                'true_false',
                'essay'
            ]);

            $table->decimal('score', 6, 2)->default(1);
            $table->unsignedInteger('order_number')->default(1);
            $table->string('image_path')->nullable();

            $table->timestamps();

            $table->index(['quiz_id', 'order_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quiz_questions');
    }
};

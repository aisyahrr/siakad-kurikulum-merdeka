<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assessments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('teaching_assignment_id')
                ->constrained('teaching_assignments')
                ->cascadeOnDelete();

            $table->string('title');
            $table->enum('type', [
                'assignment',
                'quiz',
                'midterm',
                'final',
                'project',
                'practical'
            ]);

            $table->text('description')->nullable();
            $table->decimal('max_score', 6, 2)->default(100);
            $table->decimal('weight', 5, 2)->default(1);

            $table->date('assessment_date')->nullable();
            $table->date('deadline')->nullable();

            $table->boolean('is_published')->default(false);

            $table->timestamps();

            $table->index([
                'teaching_assignment_id',
                'type'
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assessments');
    }
};

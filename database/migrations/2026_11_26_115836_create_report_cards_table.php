<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('report_cards', function (Blueprint $table) {
            $table->id();

            $table->foreignId('student_id')
                ->constrained('students')
                ->cascadeOnDelete();

            $table->foreignId('semester_id')
                ->constrained('semesters')
                ->restrictOnDelete();

            $table->foreignId('homeroom_assignment_id')
                ->nullable()
                ->constrained('homeroom_assignments')
                ->nullOnDelete();

            $table->decimal('attendance_present', 5, 2)->nullable();
            $table->text('teacher_notes')->nullable();

            $table->enum('status', [
                'draft',
                'published'
            ])->default('draft');

            $table->timestamp('published_at')->nullable();

            $table->timestamps();

            $table->unique(
                ['student_id', 'semester_id'],
                'report_cards_student_semester_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('report_cards');
    }
};

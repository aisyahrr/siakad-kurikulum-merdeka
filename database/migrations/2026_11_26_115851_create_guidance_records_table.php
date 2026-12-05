
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('guidance_records', function (Blueprint $table) {
            $table->id();

            $table->foreignId('student_id')
                ->constrained('students')
                ->cascadeOnDelete();

            $table->foreignId('teacher_id')
                ->constrained('teachers')
                ->restrictOnDelete();

            $table->foreignId('homeroom_assignment_id')
                ->nullable()
                ->constrained('homeroom_assignments')
                ->nullOnDelete();

            $table->date('guidance_date');

            $table->enum('category', [
                'academic',
                'behavior',
                'attendance',
                'personal',
                'other'
            ])->default('other');

            $table->text('description');
            $table->text('follow_up')->nullable();

            $table->enum('status', [
                'open',
                'in_progress',
                'completed'
            ])->default('open');

            $table->timestamps();

            $table->index(['student_id', 'guidance_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guidance_records');
    }
};

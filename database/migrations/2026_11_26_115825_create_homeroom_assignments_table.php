<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('homeroom_assignments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('teacher_id')
                ->constrained('teachers')
                ->restrictOnDelete();

            $table->foreignId('school_class_id')
                ->constrained('school_classes')
                ->cascadeOnDelete();

            $table->foreignId('academic_year_id')
                ->constrained('academic_years')
                ->cascadeOnDelete();

            $table->date('assigned_at')->nullable();
            $table->date('ended_at')->nullable();

            $table->timestamps();

            $table->unique(
                ['school_class_id', 'academic_year_id'],
                'homeroom_class_year_unique'
            );

            $table->unique(
                ['teacher_id', 'academic_year_id'],
                'homeroom_teacher_year_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('homeroom_assignments');
    }
};

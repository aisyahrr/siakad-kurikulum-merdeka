<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('class_students', function (Blueprint $table) {
            $table->dropUnique('class_students_student_year_unique');

            $table->index(
                ['student_id', 'academic_year_id', 'ended_at'],
                'class_students_enrollment_history_index'
            );
        });
    }

    public function down(): void
    {
        Schema::table('class_students', function (Blueprint $table) {
            $table->dropIndex('class_students_enrollment_history_index');

            $table->unique(
                ['student_id', 'academic_year_id'],
                'class_students_student_year_unique'
            );
        });
    }
};

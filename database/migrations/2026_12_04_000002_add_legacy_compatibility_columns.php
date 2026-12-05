<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Kolom kompatibilitas untuk modul lama yang belum sepenuhnya
     * dimigrasikan ke skema ternormalisasi.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->nullable()->index();
        });

        Schema::table('announcements', function (Blueprint $table) {
            $table->foreignId('author_id')->nullable()->index();
            $table->foreignId('school_class_id')->nullable()->index();
            $table->string('category')->nullable();
            $table->string('target_role')->default('all');
            $table->string('badge_text')->nullable();
            $table->string('reference_code')->nullable();
            $table->boolean('is_pinned')->default(false);
            $table->boolean('is_active')->default(true);
        });

        Schema::table('report_cards', function (Blueprint $table) {
            $table->foreignId('academic_year_id')->nullable()->index();
            $table->foreignId('school_class_id')->nullable()->index();
            $table->foreignId('homeroom_teacher_id')->nullable()->index();
            $table->decimal('gpa', 5, 2)->nullable();
            $table->unsignedInteger('rank')->nullable();
            $table->text('notes')->nullable();
            $table->unsignedInteger('sick_count')->default(0);
            $table->unsignedInteger('permission_count')->default(0);
            $table->unsignedInteger('absent_count')->default(0);
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->foreignId('student_id')->nullable()->index();
            $table->string('title')->nullable();
            $table->date('due_date')->nullable();
            $table->dateTime('paid_date')->nullable();
        });

        Schema::table('meetings', function (Blueprint $table) {
            $table->string('title')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('meetings', function (Blueprint $table) {
            $table->dropColumn('title');
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn(['student_id', 'title', 'due_date', 'paid_date']);
        });

        Schema::table('report_cards', function (Blueprint $table) {
            $table->dropColumn([
                'academic_year_id',
                'school_class_id',
                'homeroom_teacher_id',
                'gpa',
                'rank',
                'notes',
                'sick_count',
                'permission_count',
                'absent_count',
            ]);
        });

        Schema::table('announcements', function (Blueprint $table) {
            $table->dropColumn([
                'author_id',
                'school_class_id',
                'category',
                'target_role',
                'badge_text',
                'reference_code',
                'is_pinned',
                'is_active',
            ]);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });
    }
};

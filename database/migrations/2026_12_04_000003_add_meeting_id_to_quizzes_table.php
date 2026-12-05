<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('quizzes') && !Schema::hasColumn('quizzes', 'meeting_id')) {
            Schema::table('quizzes', function (Blueprint $table) {
                $table->foreignId('meeting_id')
                    ->nullable()
                    ->after('teaching_assignment_id')
                    ->constrained('meetings')
                    ->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('quizzes') && Schema::hasColumn('quizzes', 'meeting_id')) {
            Schema::table('quizzes', function (Blueprint $table) {
                $table->dropForeign(['meeting_id']);
                $table->dropColumn('meeting_id');
            });
        }
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('quizzes', function (Blueprint $table) {
            $table->unsignedBigInteger('assessment_id')->nullable()->index();
            $table->string('type_label')->nullable();
        });

        Schema::table('quiz_answers', function (Blueprint $table) {
            $table->text('feedback')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('quizzes', function (Blueprint $table) {
            $table->dropColumn(['assessment_id', 'type_label']);
        });

        Schema::table('quiz_answers', function (Blueprint $table) {
            $table->dropColumn('feedback');
        });
    }
};

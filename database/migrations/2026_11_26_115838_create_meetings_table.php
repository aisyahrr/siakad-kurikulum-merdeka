<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('meetings', function (Blueprint $table) {
            $table->id();

            $table->foreignId('teaching_assignment_id')
                ->constrained('teaching_assignments')
                ->cascadeOnDelete();

            $table->unsignedInteger('meeting_number');
            $table->date('meeting_date');
            $table->string('topic');
            $table->text('description')->nullable();
            $table->text('teacher_notes')->nullable();

            $table->enum('status', [
                'planned',
                'ongoing',
                'completed',
                'cancelled'
            ])->default('planned');

            $table->timestamps();

            $table->unique(
                ['teaching_assignment_id', 'meeting_number'],
                'meetings_assignment_number_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('meetings');
    }
};

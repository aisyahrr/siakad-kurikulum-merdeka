<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('report_card_details', function (Blueprint $table) {
            $table->id();

            $table->foreignId('report_card_id')
                ->constrained('report_cards')
                ->cascadeOnDelete();

            $table->foreignId('teaching_assignment_id')
                ->constrained('teaching_assignments')
                ->restrictOnDelete();

            $table->decimal('final_score', 6, 2)->nullable();
            $table->string('grade', 5)->nullable();
            $table->text('description')->nullable();

            $table->timestamps();

            $table->unique(
                ['report_card_id', 'teaching_assignment_id'],
                'report_card_assignment_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('report_card_details');
    }
};

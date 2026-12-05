<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('teachers', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->unique()
                ->constrained('users')
                ->cascadeOnDelete();

            $table->string('nip', 30)->nullable()->unique();
            $table->string('nidn', 30)->nullable()->unique();
            $table->enum('gender', ['L', 'P'])->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('birth_place')->nullable();
            $table->date('birth_date')->nullable();
            $table->text('address')->nullable();
            $table->string('education_level')->nullable();
            $table->string('main_subject')->nullable(); // Mata pelajaran utama
            $table->unsignedTinyInteger('teaching_hours')->default(0); // Jam mengajar per minggu
            $table->string('employment_status')->nullable();
            $table->date('join_date')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('teachers');
    }
};

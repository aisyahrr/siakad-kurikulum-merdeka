<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->unique()
                ->constrained('users')
                ->cascadeOnDelete();

            $table->foreignId('parent_user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->string('nisn', 20)->unique();
            $table->string('nis', 30)->nullable()->unique();

            $table->enum('gender', ['L', 'P'])->nullable();
            $table->string('birth_place')->nullable();
            $table->date('birth_date')->nullable();
            $table->string('phone', 20)->nullable();
            $table->text('address')->nullable();

            $table->string('entry_year', 4)->nullable(); // Tahun masuk
            $table->date('admission_date')->nullable();
            $table->string('previous_school')->nullable();
            $table->enum('status', ['Aktif', 'Lulus', 'Pindah', 'Nonaktif'])
                ->default('Aktif');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};

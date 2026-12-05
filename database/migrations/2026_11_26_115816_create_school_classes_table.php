<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_classes', function (Blueprint $table) {
            $table->id();

            $table->string('name', 100);
            $table->string('grade_level', 30);
            $table->foreignId('wali_kelas_id')
                ->nullable()
                ->constrained('teachers')
                ->nullOnDelete();
            $table->string('peminatan', 100)->nullable(); // MIPA, IPS, Umum, etc.

            $table->string('room', 50)->nullable();
            $table->unsignedSmallInteger('capacity')->default(36);

            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->unique(['name', 'grade_level']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_classes');
    }
};

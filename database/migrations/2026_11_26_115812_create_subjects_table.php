<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subjects', function (Blueprint $table) {
            $table->id();
            $table->string('code', 30)->unique();
            $table->string('name');
            $table->string('category')->nullable(); // Wajib, Pilihan MIPA, Muatan Lokal, etc.
            $table->text('description')->nullable();
            $table->unsignedTinyInteger('default_sks')->default(2);
            $table->unsignedTinyInteger('hours_per_week')->default(2);
            $table->decimal('kktp', 5, 2)->default(70.00); // Kriteria Ketuntasan Minimal
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subjects');
    }
};

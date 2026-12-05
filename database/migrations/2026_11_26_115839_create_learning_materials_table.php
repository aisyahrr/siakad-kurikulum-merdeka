<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('learning_materials', function (Blueprint $table) {
            $table->id();

            $table->foreignId('teaching_assignment_id')
                ->constrained('teaching_assignments')
                ->cascadeOnDelete();

            $table->foreignId('meeting_id')
                ->nullable()
                ->constrained('meetings')
                ->nullOnDelete();

            $table->foreignId('created_by')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->foreignId('subject_id')
                ->nullable()
                ->constrained('subjects')
                ->nullOnDelete();

            $table->foreignId('school_class_id')
                ->nullable()
                ->constrained('school_classes')
                ->nullOnDelete();

            $table->string('title');
            $table->text('description')->nullable();
            $table->text('content')->nullable(); // Isi materi / catatan pembelajaran
            $table->string('link')->nullable(); // Tautan referensi (YouTube, Drive, dll)
            $table->string('file_path')->nullable();
            $table->string('file_type', 50)->nullable();
            $table->unsignedBigInteger('file_size')->nullable();

            $table->enum('type', ['Modul', 'Dokumen', 'Video', 'Tautan'])->default('Modul');
            $table->enum('semester', ['Ganjil', 'Genap'])->default('Ganjil');
            $table->enum('status', ['Draft', 'Terbit'])->default('Draft');

            $table->timestamp('published_at')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('learning_materials');
    }
};

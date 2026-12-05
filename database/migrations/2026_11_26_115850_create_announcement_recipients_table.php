
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('announcement_recipients', function (Blueprint $table) {
            $table->id();

            $table->foreignId('announcement_id')
                ->constrained('announcements')
                ->cascadeOnDelete();

            $table->enum('recipient_type', [
                'all',
                'admin',
                'guru',
                'wali-kelas',
                'siswa',
                'orangtua',
                'class'
            ]);

            $table->foreignId('school_class_id')
                ->nullable()
                ->constrained('school_classes')
                ->cascadeOnDelete();

            $table->timestamps();

            $table->index(['recipient_type', 'school_class_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('announcement_recipients');
    }
};

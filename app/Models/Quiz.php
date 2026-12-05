<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Quiz extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'duration_minutes' => 'integer',
            'passing_score' => 'decimal:2',
            'start_at' => 'datetime',
            'end_at' => 'datetime',
            'shuffle_questions' => 'boolean',
            'show_result_immediately' => 'boolean',
            'is_published' => 'boolean',
        ];
    }

    // Pertemuan
    public function meeting(): BelongsTo
    {
        return $this->belongsTo(Meeting::class);
    }

    // Penugasan mengajar
    public function teachingAssignment(): BelongsTo
    {
        return $this->belongsTo(TeachingAssignment::class);
    }

    // Pembuat kuis
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Asesmen nilai yang terhubung (untuk sinkronisasi ke rekap nilai)
    public function assessment(): BelongsTo
    {
        return $this->belongsTo(Assessment::class);
    }

    // Daftar pertanyaan
    public function questions(): HasMany
    {
        return $this->hasMany(QuizQuestion::class);
    }

    // Percobaan pengerjaan siswa
    public function attempts(): HasMany
    {
        return $this->hasMany(QuizAttempt::class);
    }
}

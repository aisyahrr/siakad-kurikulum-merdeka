<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Grade extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'score' => 'decimal:2',
            'graded_at' => 'datetime',
        ];
    }

    // Penilaian yang menjadi sumber nilai
    public function assessment(): BelongsTo
    {
        return $this->belongsTo(Assessment::class);
    }

    // Siswa yang menerima nilai
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    // User yang memberikan nilai
    public function grader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'graded_by');
    }
}

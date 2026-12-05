<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Meeting extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'meeting_date' => 'date',
        ];
    }

    // Penugasan mengajar
    public function teachingAssignment(): BelongsTo
    {
        return $this->belongsTo(TeachingAssignment::class);
    }

    // Materi pembelajaran pada pertemuan
    public function learningMaterials(): HasMany
    {
        return $this->hasMany(Material::class, 'meeting_id');
    }

    // Kuis / Tugas pada pertemuan
    public function quizzes(): HasMany
    {
        return $this->hasMany(Quiz::class, 'meeting_id');
    }
}

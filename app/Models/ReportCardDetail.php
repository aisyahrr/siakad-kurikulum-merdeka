<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReportCardDetail extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'final_score' => 'decimal:2',
        ];
    }

    // Rapor induk
    public function reportCard(): BelongsTo
    {
        return $this->belongsTo(ReportCard::class);
    }

    // Penugasan mata pelajaran
    public function teachingAssignment(): BelongsTo
    {
        return $this->belongsTo(TeachingAssignment::class);
    }
}

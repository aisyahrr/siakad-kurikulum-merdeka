<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ReportCard extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'attendance_present' => 'decimal:2',
            'published_at' => 'datetime',
        ];
    }

    // Siswa pemilik rapor
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    // Semester rapor
    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    // Penugasan wali kelas saat rapor dibuat
    public function homeroomAssignment(): BelongsTo
    {
        return $this->belongsTo(HomeroomAssignment::class);
    }

    // Rincian nilai setiap mata pelajaran
    public function details(): HasMany
    {
        return $this->hasMany(ReportCardDetail::class);
    }
}

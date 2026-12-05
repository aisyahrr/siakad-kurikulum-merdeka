<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class AcademicYear extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'is_active' => 'boolean',
        ];
    }

    // Semester dalam tahun ajaran
    public function semesters(): HasMany
    {
        return $this->hasMany(Semester::class);
    }

    // Semester yang sedang aktif pada tahun ajaran ini
    public function activeSemester(): HasOne
    {
        return $this->hasOne(Semester::class)->where('is_active', true);
    }

    // Penempatan siswa dalam tahun ajaran
    public function classStudents(): HasMany
    {
        return $this->hasMany(ClassStudent::class);
    }

    // Penugasan wali kelas dalam tahun ajaran
    public function homeroomAssignments(): HasMany
    {
        return $this->hasMany(HomeroomAssignment::class);
    }
}

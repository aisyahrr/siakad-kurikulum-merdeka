<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Teacher extends Model
{
    protected $guarded = ['id'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Penugasan mengajar guru
    public function teachingAssignments(): HasMany
    {
        return $this->hasMany(TeachingAssignment::class);
    }

    // Penugasan sebagai wali kelas
    public function homeroomAssignments(): HasMany
    {
        return $this->hasMany(HomeroomAssignment::class);
    }

    // Kelas yang dibina sebagai wali kelas
    public function classes(): HasMany
    {
        return $this->hasMany(SchoolClass::class, 'wali_kelas_id');
    }

    // Jadwal mengajar melalui penugasan
    public function schedules()
    {
        return $this->hasManyThrough(
            Schedule::class,
            TeachingAssignment::class,
            'teacher_id',              // FK teaching_assignments
            'teaching_assignment_id',  // FK schedules
            'id',                      // PK teachers
            'id'                       // PK teaching_assignments
        );
    }

    // Riwayat bimbingan siswa
    public function guidanceRecords(): HasMany
    {
        return $this->hasMany(GuidanceRecord::class);
    }
}

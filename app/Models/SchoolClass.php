<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class SchoolClass extends Model
{
    protected $guarded = ['id'];

    // Wali kelas yang membina rombel ini
    public function waliKelas(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'wali_kelas_id');
    }

    // Riwayat penempatan siswa di kelas
    public function classStudents(): HasMany
    {
        return $this->hasMany(ClassStudent::class, 'school_class_id');
    }

    // Daftar siswa melalui tabel class_students
    public function students(): BelongsToMany
    {
        return $this->belongsToMany(
            Student::class,
            'class_students',
            'school_class_id',
            'student_id'
        )->withPivot(
            'academic_year_id',
            'enrolled_at',
            'ended_at'
        )->withTimestamps();
    }

    // Riwayat penugasan sebagai wali kelas
    public function homeroomAssignments(): HasMany
    {
        return $this->hasMany(HomeroomAssignment::class, 'school_class_id');
    }

    // Riwayat guru dan mata pelajaran yang mengajar
    public function teachingAssignments(): HasMany
    {
        return $this->hasMany(TeachingAssignment::class, 'school_class_id');
    }
}

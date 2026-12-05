<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Subject extends Model
{
    protected $guarded = ['id'];

    // Penugasan mata pelajaran kepada guru dan kelas
    public function teachingAssignments(): HasMany
    {
        return $this->hasMany(TeachingAssignment::class);
    }

    // Jadwal dari seluruh penugasan mata pelajaran
    public function schedules(): HasManyThrough
    {
        return $this->hasManyThrough(
            Schedule::class,
            TeachingAssignment::class,
            'subject_id',
            'teaching_assignment_id'
        );
    }
}

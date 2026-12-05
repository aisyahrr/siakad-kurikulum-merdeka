<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOneThrough;

use App\Models\Teacher;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\User;

class Material extends Model
{
    protected $table = 'learning_materials';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
            'published_at' => 'datetime',
        ];
    }

    // Penugasan mengajar
    public function teachingAssignment(): BelongsTo
    {
        return $this->belongsTo(TeachingAssignment::class);
    }

    // Pertemuan pembelajaran
    public function meeting(): BelongsTo
    {
        return $this->belongsTo(Meeting::class);
    }

    // User yang membuat materi
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Guru pengajar (via teaching assignment)
    public function teacher(): BelongsTo
    {
        return $this->hasOneThrough(Teacher::class, TeachingAssignment::class, 'id', 'id', 'teaching_assignment_id', 'teacher_id');
    }

    // Kelas sekolah
    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'school_class_id');
    }

    // Mata pelajaran
    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class, 'subject_id');
    }
}

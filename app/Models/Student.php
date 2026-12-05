<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Student extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'admission_date' => 'date',
        ];
    }

    // Relasi ke akun pengguna
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function parentUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_user_id');
    }

    // Relasi ke orang tua melalui tabel pivot
    public function parents(): BelongsToMany
    {
        return $this->belongsToMany(
            ParentModel::class,
            'student_parents',
            'student_id',
            'parent_id'
        )->withPivot('relationship', 'is_primary')
            ->withTimestamps();
    }

    // Riwayat kelas siswa
    public function classStudents(): HasMany
    {
        return $this->hasMany(ClassStudent::class);
    }

    // Presensi siswa
    public function attendances(): HasMany
    {
        return $this->hasMany(StudentAttendance::class);
    }

    // Nilai siswa
    public function grades(): HasMany
    {
        return $this->hasMany(Grade::class);
    }

    // Tagihan siswa
    public function bills(): HasMany
    {
        return $this->hasMany(StudentBill::class);
    }

    // Rapor siswa
    public function reportCards(): HasMany
    {
        return $this->hasMany(ReportCard::class);
    }

    // Pengajuan izin / sakit siswa
    public function leaveRequests(): HasMany
    {
        return $this->hasMany(LeaveRequest::class);
    }

    // Percobaan kuis siswa
    public function quizAttempts(): HasMany
    {
        return $this->hasMany(QuizAttempt::class);
    }

    // Mengambil kelas aktif atau penempatan kelas terbaru
    public function currentClass(): ?SchoolClass
    {
        return $this->classStudents()
            ->whereNull('ended_at')
            ->latest('id')
            ->first()?->schoolClass;
    }
}

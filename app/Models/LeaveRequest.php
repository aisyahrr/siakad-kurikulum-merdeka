<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LeaveRequest extends Model
{
    protected $guarded = ['id'];

    public const CATEGORY_SICK = 'Sakit';

    public const CATEGORY_PERMISSION = 'Izin Dispensasi';

    public const STATUS_PENDING = 'Menunggu';

    public const STATUS_APPROVED = 'Disetujui';

    public const STATUS_REJECTED = 'Ditolak';

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'verified_at' => 'datetime',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    /**
     * Status presensi yang dipakai tabel student_attendances.
     */
    public function attendanceStatus(): string
    {
        return $this->category === self::CATEGORY_SICK ? 'sick' : 'permission';
    }
}

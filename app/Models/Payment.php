<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Payment extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'due_date' => 'date',
            'paid_at' => 'datetime',
            'paid_date' => 'datetime',
            'verified_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Payment $payment) {
            if (empty($payment->transaction_number)) {
                $payment->transaction_number = 'PAY-'.Str::upper(Str::random(12));
            }

            if (empty($payment->student_bill_id) && $payment->student_id) {
                $type = PaymentType::firstOrCreate(
                    ['name' => 'Tagihan Umum'],
                    ['is_recurring' => false, 'is_active' => true]
                );

                $amount = $payment->amount ?? 0;

                $bill = StudentBill::create([
                    'student_id' => $payment->student_id,
                    'payment_type_id' => $type->id,
                    'bill_number' => 'BILL-'.Str::upper(Str::random(12)),
                    'description' => $payment->title,
                    'amount' => $amount,
                    'paid_amount' => $payment->status === 'lunas' ? $amount : 0,
                    'billing_date' => now()->toDateString(),
                    'due_date' => $payment->due_date,
                    'status' => $payment->status === 'lunas' ? 'paid' : 'unpaid',
                ]);

                $payment->student_bill_id = $bill->id;
            }
        });
    }

    /**
     * Status lama (pending/lunas) dipetakan ke enum baru (pending/verified).
     */
    protected function status(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => $value === 'verified' ? 'lunas' : $value,
            set: fn (?string $value) => $value === 'lunas' ? 'verified' : $value,
        );
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function studentBill(): BelongsTo
    {
        return $this->belongsTo(StudentBill::class);
    }

    public function payer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'paid_by');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}

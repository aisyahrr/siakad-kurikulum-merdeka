<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PaymentType extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'is_recurring' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function studentBills(): HasMany
    {
        return $this->hasMany(StudentBill::class);
    }
}

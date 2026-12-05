
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('student_bill_id')
                ->constrained('student_bills')
                ->restrictOnDelete();

            $table->foreignId('paid_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->string('transaction_number')->unique();
            $table->decimal('amount', 14, 2);

            $table->enum('payment_method', [
                'cash',
                'bank_transfer',
                'virtual_account',
                'other'
            ])->default('cash');

            $table->enum('status', [
                'pending',
                'verified',
                'rejected'
            ])->default('pending');

            $table->string('proof_path')->nullable();
            $table->text('notes')->nullable();

            $table->dateTime('paid_at')->nullable();
            $table->dateTime('verified_at')->nullable();

            $table->foreignId('verified_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();

            $table->index(['student_bill_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};

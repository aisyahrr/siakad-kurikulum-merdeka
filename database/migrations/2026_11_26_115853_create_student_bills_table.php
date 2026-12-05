
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_bills', function (Blueprint $table) {
            $table->id();

            $table->foreignId('student_id')
                ->constrained('students')
                ->restrictOnDelete();

            $table->foreignId('payment_type_id')
                ->constrained('payment_types')
                ->restrictOnDelete();

            $table->string('bill_number')->unique();
            $table->string('description')->nullable();

            $table->decimal('amount', 14, 2);
            $table->decimal('paid_amount', 14, 2)->default(0);

            $table->date('billing_date');
            $table->date('due_date')->nullable();

            $table->enum('status', [
                'unpaid',
                'partial',
                'paid',
                'cancelled'
            ])->default('unpaid');

            $table->timestamps();

            $table->index(['student_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_bills');
    }
};

<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;

#[Fillable([
    'name',
    'email',
    'password',
    'avatar',
    'is_active',
    'role',
])]
#[Hidden([
    'password',
    'remember_token',
])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, HasRoles;

    protected $appends = ['avatar_url'];

    public function getAvatarUrlAttribute(): ?string
    {
        return $this->avatar ? asset('storage/' . $this->avatar) : null;
    }

    protected static function booted(): void
    {
        static::saved(function (User $user) {
            if (! $user->role) {
                return;
            }

            $role = \Spatie\Permission\Models\Role::findOrCreate(
                $user->role,
                'web'
            );

            if (! $user->hasRole($role)) {
                $user->syncRoles([$role]);
            }
        });
    }

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'is_active' => 'boolean',
            'password' => 'hashed',
        ];
    }

    public function teacher(): HasOne
    {
        return $this->hasOne(Teacher::class);
    }

    public function student(): HasOne
    {
        return $this->hasOne(Student::class);
    }

    public function parent(): HasOne
    {
        return $this->hasOne(ParentModel::class);
    }

    public function homePath(): ?string
    {
        return match (true) {
            $this->hasRole('admin') => '/admin',
            $this->hasRole('guru') => '/guru',
            $this->hasRole('wali-kelas') => '/wali-kelas',
            $this->hasRole('siswa') => '/siswa',
            $this->hasRole('orangtua') => '/orang-tua',
            default => null,
        };
    }
}

<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name' => 'Administrator',
                'email' => 'admin@siakad.test',
                'role' => 'admin',
            ],
            [
                'name' => 'Guru Demo',
                'email' => 'guru@siakad.test',
                'role' => 'guru',
            ],
            [
                'name' => 'Wali Kelas Demo',
                'email' => 'walikelas@siakad.test',
                'role' => 'wali-kelas',
            ],
            [
                'name' => 'Siswa Demo',
                'email' => 'siswa@siakad.test',
                'role' => 'siswa',
            ],
            [
                'name' => 'Orang Tua Demo',
                'email' => 'orangtua@siakad.test',
                'role' => 'orangtua',
            ],
        ];

        foreach ($users as $data) {
            $role = Role::firstOrCreate([
                'name' => $data['role'],
                'guard_name' => 'web',
            ]);

            $user = User::updateOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'role' => $data['role'],
                    'password' => Hash::make('password'),
                    'is_active' => true,
                ]
            );

            $user->syncRoles([$role]);
        }
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'manage-users',
            'manage-academic',
            'manage-grades',
            'manage-attendance',
            'manage-quizzes',
            'manage-finance',
            'manage-settings',
            'manage-announcements',
            'publish-reports',
            'submit-leave',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $adminRole->givePermissionTo(Permission::all());

        $guruRole = Role::firstOrCreate(['name' => 'guru', 'guard_name' => 'web']);
        $guruRole->givePermissionTo([
            'manage-grades',
            'manage-attendance',
            'manage-quizzes',
            'manage-announcements',
        ]);

        $waliRole = Role::firstOrCreate(['name' => 'wali-kelas', 'guard_name' => 'web']);
        $waliRole->givePermissionTo([
            'manage-grades',
            'manage-attendance',
            'manage-quizzes',
            'manage-announcements',
            'publish-reports',
        ]);

        $siswaRole = Role::firstOrCreate(['name' => 'siswa', 'guard_name' => 'web']);
        $siswaRole->givePermissionTo([
            'submit-leave',
        ]);

        $ortuRole = Role::firstOrCreate(['name' => 'orangtua', 'guard_name' => 'web']);
        $ortuRole->givePermissionTo([
            'submit-leave',
        ]);
    }
}

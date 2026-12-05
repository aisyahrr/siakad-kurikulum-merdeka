<?php

namespace App\Http\Controllers;

use App\Models\ParentModel;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $query = User::with(['roles', 'teacher', 'student', 'parent']);

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($builder) use ($search) {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhereHas(
                        'teacher',
                        fn ($q) => $q->where('nip', 'like', "%{$search}%")
                            ->orWhere('nidn', 'like', "%{$search}%")
                    )
                    ->orWhereHas(
                        'student',
                        fn ($q) => $q->where('nisn', 'like', "%{$search}%")
                            ->orWhere('nis', 'like', "%{$search}%")
                    )
                    ->orWhereHas(
                        'parent',
                        fn ($q) => $q->where('nik', 'like', "%{$search}%")
                    );
            });
        }

        if ($request->filled('role') && $request->role !== 'Semua') {
            $query->role($request->role);
        }

        $users = $query
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (User $user) => [
                'id' => (string) $user->id,
                'name' => $user->name,
                'username' => strstr($user->email, '@', true),
                'email' => $user->email,
                'role' => $user->roles->first()?->name ?? '-',
                'identifier' => $user->teacher?->nip
                    ?? $user->student?->nisn
                    ?? $user->parent?->nik
                    ?? '-',
                'isActive' => (bool) $user->is_active,
                'lastLogin' => 'Belum tersedia',
            ]);

        return Inertia::render('admin/ManajemenPenggunaPage', [
            'users' => $users,
            'filters' => $request->only(['search', 'role']),
            'summary' => [
                'total' => User::count(),
                'students' => User::role('siswa')->count(),
                'teachers' => User::role(['guru', 'wali-kelas'])->count(),
                'active' => User::where('is_active', true)->count(),
            ],
        ]);
    }

    private function generateUniqueIdentifier(string $role): string
    {
        do {
            $identifier = $this->generateRandomIdentifier($role);

            $exists = match ($role) {
                'siswa' => Student::where('nisn', $identifier)->exists(),
                'guru', 'wali-kelas' => Teacher::where('nip', $identifier)->exists(),
                'orangtua' => ParentModel::where('nik', $identifier)->exists(),
                default => false,
            };
        } while ($exists);

        return $identifier;
    }

    private function generateRandomIdentifier(string $role): string
    {
        return match ($role) {
            'siswa' => (string) random_int(1000000000, 9999999999), // 10 digit
            'guru', 'wali-kelas' => (string) random_int(100000000000000000, 999999999999999999), // 18 digit
            'orangtua' => (string) random_int(1000000000000000, 9999999999999999), // 16 digit
            default => (string) random_int(10000000, 99999999),
        };
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => [
                'required',
                Rule::in(['admin', 'guru', 'wali-kelas', 'siswa', 'orangtua']),
            ],
        ]);

        DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'is_active' => true,
                'role' => $validated['role'],
                'email_verified_at' => now(),
            ]);

            $user->syncRoles([$validated['role']]);

            $identifier = $this->generateUniqueIdentifier($validated['role']);

            if (in_array($validated['role'], ['guru', 'wali-kelas'], true)) {
                $teacher = new Teacher;

                $teacher->forceFill([
                    'user_id' => $user->id,
                    'nip' => $identifier,
                ])->save();
            }

            if ($validated['role'] === 'siswa') {
                $student = new Student;

                $student->forceFill([
                    'user_id' => $user->id,
                    'nisn' => $identifier,
                    'status' => 'Aktif',
                ])->save();
            }

            if ($validated['role'] === 'orangtua') {
                $parent = new ParentModel;

                $parent->forceFill([
                    'user_id' => $user->id,
                    'nik' => $identifier,
                ])->save();
            }
        });

        return redirect()->back()->with(
            'success',
            'Pengguna berhasil ditambahkan.'
        );
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
        ]);

        $user->update($validated);

        return redirect()->back()->with(
            'success',
            'Data pengguna berhasil diperbarui.'
        );
    }

    public function toggleStatus(Request $request, User $user)
    {
        if ($request->user()->id === $user->id) {
            return redirect()->back()->with(
                'error',
                'Anda tidak dapat menonaktifkan akun sendiri.'
            );
        }

        $user->update([
            'is_active' => ! $user->is_active,
        ]);

        return redirect()->back()->with(
            'success',
            $user->is_active
                ? 'Akun berhasil diaktifkan.'
                : 'Akun berhasil dinonaktifkan.'
        );
    }

    public function resetPassword(Request $request, User $user)
    {
        $validated = $request->validate([
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        return redirect()->back()->with(
            'success',
            'Password pengguna berhasil direset.'
        );
    }

    public function destroy(Request $request, User $user)
    {
        if ($request->user()->id === $user->id) {
            return redirect()->back()->with(
                'error',
                'Anda tidak dapat menghapus akun sendiri.'
            );
        }

        $user->delete();

        return redirect()->back()->with(
            'success',
            'Pengguna berhasil dihapus.'
        );
    }
}

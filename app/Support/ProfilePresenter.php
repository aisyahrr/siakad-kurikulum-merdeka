<?php

namespace App\Support;

use App\Models\User;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\ParentModel;

class ProfilePresenter
{
    public static function forUser(User $user): ?array
    {
        $user->loadMissing([
            'teacher.homeroomAssignments.schoolClass',
            'student.parentUser',
            'student.parents.user',
            'student.classStudents.schoolClass',
            'parent.students.user',
            'parent.students.classStudents.schoolClass',
        ]);

        $role = $user->getRoleNames()->first() ?? $user->role;

        if ($role === 'guru' || $role === 'wali-kelas') {
            return self::teacher($user->teacher);
        }

        if ($role === 'siswa') {
            return self::studentRole($user->student);
        }

        if ($role === 'orangtua') {
            return self::parentRole($user->parent);
        }

        return [
            'roleLabel' => 'Administrator',
            'fields' => [
                ['label' => 'Status Akun', 'value' => $user->is_active ? 'Aktif' : 'Nonaktif'],
                ['label' => 'Terdaftar Sejak', 'value' => $user->created_at?->format('d M Y') ?? '-'],
            ],
        ];
    }

    public static function student(?Student $student): array
    {
        if (! $student) {
            return [
                'nisn' => '-',
                'nis' => '-',
                'gender' => '-',
                'birth_place' => '-',
                'birth_date' => '-',
                'address' => '-',
                'entry_year' => '-',
                'parent_name' => '-',
                'parent_phone' => '-',
                'school_class' => null,
            ];
        }

        $class = $student->currentClass();
        $parent = $student->parentUser ?? $student->parents->first()?->user;

        return [
            'id' => $student->id,
            'nisn' => $student->nisn ?? '-',
            'nis' => $student->nis ?? '-',
            'gender' => $student->gender ?? '-',
            'birth_place' => $student->birth_place ?? '-',
            'birth_date' => $student->birth_date?->format('Y-m-d') ?? '-',
            'religion' => '-',
            'address' => $student->address ?? '-',
            'entry_year' => $student->entry_year ?? '-',
            'status' => $student->status ?? 'Aktif',
            'parent_name' => $parent?->name ?? '-',
            'parent_phone' => $parent?->phone ?? $student->phone ?? '-',
            'school_class' => $class ? ['name' => $class->name] : null,
        ];
    }

    private static function studentRole(?Student $student): array
    {
        $raw = self::student($student);
        return [
            'roleLabel' => 'Peserta Didik (Siswa)',
            'fields' => [
                ['label' => 'NISN', 'value' => $raw['nisn']],
                ['label' => 'NIS', 'value' => $raw['nis']],
                ['label' => 'Kelas', 'value' => $raw['school_class']['name'] ?? '-'],
                ['label' => 'Angkatan', 'value' => $raw['entry_year']],
                ['label' => 'Jenis Kelamin', 'value' => $raw['gender'] === 'L' ? 'Laki-laki' : 'Perempuan'],
                ['label' => 'Tempat, Tanggal Lahir', 'value' => "{$raw['birth_place']}, {$raw['birth_date']}"],
                ['label' => 'Alamat', 'value' => $raw['address']],
                ['label' => 'Orang Tua / Wali', 'value' => $raw['parent_name']],
                ['label' => 'Kontak Orang Tua', 'value' => $raw['parent_phone']],
            ],
        ];
    }

    private static function teacher(?Teacher $teacher): array
    {
        if (! $teacher) {
            return [
                'roleLabel' => 'Pendidik (Guru)',
                'fields' => [],
            ];
        }

        $homeroom = $teacher->homeroomAssignments->map(fn ($h) => $h->schoolClass?->name)->filter()->implode(', ');
        $subjects = $teacher->teachingAssignments()->with('subject')->get()->map(fn ($t) => $t->subject?->name)->filter()->unique()->implode(', ');

        return [
            'roleLabel' => 'Pendidik (Guru)',
            'fields' => [
                ['label' => 'NIP', 'value' => $teacher->nip ?? '-'],
                ['label' => 'NIDN', 'value' => $teacher->nidn ?? '-'],
                ['label' => 'Mata Pelajaran Diampu', 'value' => $subjects ?: ($teacher->main_subject ?? '-')],
                ['label' => 'Wali Kelas', 'value' => $homeroom ?: '-'],
                ['label' => 'Jam Mengajar / Minggu', 'value' => (string) ($teacher->teaching_hours ?? 0)],
                ['label' => 'Status Kepegawaian', 'value' => $teacher->employment_status ?? 'PNS / Tetap'],
                ['label' => 'Pendidikan Terakhir', 'value' => $teacher->education_level ?? 'S1 / S2'],
                ['label' => 'Jenis Kelamin', 'value' => $teacher->gender === 'L' ? 'Laki-laki' : ($teacher->gender === 'P' ? 'Perempuan' : '-')],
                ['label' => 'Tempat, Tanggal Lahir', 'value' => ($teacher->birth_place ?? '-') . ', ' . ($teacher->birth_date?->format('d M Y') ?? '-')],
                ['label' => 'No. Telepon', 'value' => $teacher->phone ?? '-'],
                ['label' => 'Alamat', 'value' => $teacher->address ?? '-'],
                ['label' => 'Tanggal Bergabung', 'value' => $teacher->join_date?->format('d M Y') ?? '-'],
            ],
        ];
    }

    private static function parentRole(?ParentModel $parent): array
    {
        if (! $parent) {
            return [
                'roleLabel' => 'Orang Tua / Wali Murid',
                'fields' => [],
            ];
        }

        $children = $parent->students->map(function ($s) {
            $cls = $s->currentClass()?->name;
            return "{$s->user?->name} (" . ($cls ?? 'Tanpa Kelas') . " - NISN: {$s->nisn})";
        })->implode('; ');

        return [
            'roleLabel' => 'Orang Tua / Wali Murid',
            'fields' => [
                ['label' => 'NIK', 'value' => $parent->nik ?? '-'],
                ['label' => 'Pekerjaan', 'value' => $parent->occupation ?? '-'],
                ['label' => 'No. Telepon / WhatsApp', 'value' => $parent->phone ?? '-'],
                ['label' => 'Alamat', 'value' => $parent->address ?? '-'],
                ['label' => 'Anak / Siswa Terdaftar', 'value' => $children ?: '-'],
            ],
        ];
    }
}

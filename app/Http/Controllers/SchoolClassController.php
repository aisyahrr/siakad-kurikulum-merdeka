<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\HomeroomAssignment;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class SchoolClassController extends Controller
{
    private function normalizeGradeLevel(?string $gradeLevel, ?string $fase): string
    {
        $raw = trim((string) ($gradeLevel ?? $fase ?? ''));

        if ($raw === '') {
            return 'X';
        }

        $upper = strtoupper($raw);

        if (str_contains($upper, 'XII') || str_contains($raw, '12')) {
            return 'XII';
        }

        if (str_contains($upper, 'XI') || str_contains($raw, '11')) {
            return 'XI';
        }

        if (str_contains($upper, 'X') || str_contains($raw, '10')) {
            return 'X';
        }

        return $raw;
    }

    private function faseLabel(string $gradeLevel): string
    {
        return match (strtoupper($gradeLevel)) {
            'X' => 'Fase E (Kelas 10)',
            'XI' => 'Fase F (Kelas 11)',
            'XII' => 'Fase F (Kelas 12)',
            default => $gradeLevel,
        };
    }

    public function index(Request $request)
    {
        $activeYear = AcademicYear::where('is_active', true)->first();

        $query = SchoolClass::query()
            ->with([
                'homeroomAssignments' => fn ($query) => $query
                    ->when(
                        $activeYear,
                        fn ($assignmentQuery) => $assignmentQuery
                            ->where('academic_year_id', $activeYear->id)
                    )
                    ->with('teacher.user'),
                'classStudents' => fn ($query) => $query
                    ->when(
                        $activeYear,
                        fn ($studentQuery) => $studentQuery
                            ->where('academic_year_id', $activeYear->id)
                    )
                    ->whereNull('ended_at'),
            ]);

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($builder) use ($search) {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('grade_level', 'like', "%{$search}%")
                    ->orWhere('peminatan', 'like', "%{$search}%");
            });
        }

        $classes = $query->orderBy('grade_level')->get()->map(
            function (SchoolClass $class) {
                $assignment = $class->homeroomAssignments->first();

                return [
                    'id' => (string) $class->id,
                    'name' => $class->name,
                    'grade_level' => $class->grade_level,
                    'fase' => $this->faseLabel($class->grade_level),
                    'peminatan' => $class->peminatan ?? 'Umum',
                    'capacity' => $class->capacity ?? 36,
                    'totalStudents' => $class->classStudents->count(),
                    'homeroomTeacher' => $assignment?->teacher?->user?->name
                        ?? 'Belum ditentukan',
                    'wali_kelas_id' => $assignment?->teacher_id,
                ];
            }
        );

        $subjects = Subject::with('teachingAssignments.semester')
            ->orderBy('code')
            ->get()
            ->map(fn ($subject) => [
                'id' => $subject->id,
                'code' => $subject->code,
                'name' => $subject->name,
                'category' => $subject->category ?? 'Wajib',
                'hoursPerWeek' => $subject->hours_per_week ?? 3,
                'kktp' => $subject->kktp ?? 70,
                'teacherCount' => $subject->teachingAssignments
                    ->where('semester.is_active', true)
                    ->pluck('teacher_id')
                    ->unique()
                    ->count(),
            ]);

        $teachers = Teacher::with('user')
            ->whereHas('user', fn ($query) => $query->role(['guru', 'wali-kelas']))
            ->get()
            ->map(fn (Teacher $teacher) => [
                'id' => $teacher->id,
                'name' => $teacher->user?->name ?? '-',
            ]);

        return Inertia::render('admin/MasterDataPage', [
            'classes' => $classes,
            'subjects' => $subjects,
            'teachers' => $teachers,
            'filters' => $request->only(['search']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'grade_level' => 'nullable|string|max:30',
            'fase' => 'nullable|string|max:50',
            'peminatan' => 'nullable|string|max:100',
            'capacity' => 'nullable|integer|min:1|max:100',
            'wali_kelas_id' => 'nullable|exists:teachers,id',
        ]);

        $activeYear = AcademicYear::where('is_active', true)->first();

        if ($request->filled('wali_kelas_id') && ! $activeYear) {
            return back()->withErrors([
                'wali_kelas_id' => 'Tahun ajaran aktif belum tersedia.',
            ]);
        }

        if (! empty($validated['wali_kelas_id'])) {
            $alreadyHomeroom = HomeroomAssignment::where(
                'teacher_id',
                $validated['wali_kelas_id']
            )->where('academic_year_id', $activeYear->id)->exists();

            if ($alreadyHomeroom) {
                return back()->withErrors([
                    'wali_kelas_id' => 'Guru tersebut sudah menjadi wali kelas di tahun ajaran ini.',
                ]);
            }
        }

        $gradeLevel = $this->normalizeGradeLevel(
            $validated['grade_level'] ?? null,
            $validated['fase'] ?? null
        );

        DB::transaction(function () use ($validated, $gradeLevel, $activeYear) {
            $class = SchoolClass::create([
                'name' => $validated['name'],
                'grade_level' => $gradeLevel,
                'peminatan' => $validated['peminatan'] ?? null,
                'capacity' => $validated['capacity'] ?? 36,
            ]);

            if (! empty($validated['wali_kelas_id'])) {
                HomeroomAssignment::create([
                    'teacher_id' => $validated['wali_kelas_id'],
                    'school_class_id' => $class->id,
                    'academic_year_id' => $activeYear->id,
                    'assigned_at' => now()->toDateString(),
                ]);
            }
        });

        return back()->with('success', 'Kelas berhasil ditambahkan.');
    }

    public function update(Request $request, SchoolClass $schoolClass)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('school_classes', 'name')
                    ->where('grade_level', $request->input('grade_level', $schoolClass->grade_level))
                    ->ignore($schoolClass->id),
            ],
            'grade_level' => 'nullable|string|max:30',
            'fase' => 'nullable|string|max:50',
            'peminatan' => 'nullable|string|max:100',
            'capacity' => 'nullable|integer|min:1|max:100',
            'wali_kelas_id' => 'nullable|exists:teachers,id',
        ]);

        $activeYear = AcademicYear::where('is_active', true)->first();

        if ($request->filled('wali_kelas_id') && ! $activeYear) {
            return back()->withErrors([
                'wali_kelas_id' => 'Tahun ajaran aktif belum tersedia.',
            ]);
        }

        if (! empty($validated['wali_kelas_id']) && $activeYear) {
            $alreadyHomeroom = HomeroomAssignment::where(
                'teacher_id',
                $validated['wali_kelas_id']
            )
                ->where('academic_year_id', $activeYear->id)
                ->where('school_class_id', '!=', $schoolClass->id)
                ->exists();

            if ($alreadyHomeroom) {
                return back()->withErrors([
                    'wali_kelas_id' => 'Guru tersebut sudah menjadi wali kelas di tahun ajaran ini.',
                ]);
            }
        }

        $gradeLevel = $this->normalizeGradeLevel(
            $validated['grade_level'] ?? null,
            $validated['fase'] ?? null
        );

        DB::transaction(function () use (
            $validated,
            $schoolClass,
            $gradeLevel,
            $activeYear
        ) {
            $schoolClass->update([
                'name' => $validated['name'],
                'grade_level' => $gradeLevel,
                'peminatan' => $validated['peminatan'] ?? null,
                'capacity' => $validated['capacity'] ?? 36,
            ]);

            if (! $activeYear) {
                return;
            }

            $assignment = HomeroomAssignment::where(
                'school_class_id',
                $schoolClass->id
            )->where('academic_year_id', $activeYear->id)->first();

            $teacherId = $validated['wali_kelas_id'] ?? null;

            if (! $teacherId) {
                $assignment?->delete();

                return;
            }

            if ($assignment) {
                $assignment->update([
                    'teacher_id' => $teacherId,
                ]);
            } else {
                HomeroomAssignment::create([
                    'teacher_id' => $teacherId,
                    'school_class_id' => $schoolClass->id,
                    'academic_year_id' => $activeYear->id,
                    'assigned_at' => now()->toDateString(),
                ]);
            }
        });

        return back()->with('success', 'Kelas berhasil diperbarui.');
    }

    public function destroy(SchoolClass $schoolClass)
    {
        $schoolClass->delete();

        return back()->with('success', 'Kelas berhasil dihapus.');
    }
}

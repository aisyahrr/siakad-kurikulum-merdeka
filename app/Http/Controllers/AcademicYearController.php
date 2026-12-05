<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Semester;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AcademicYearController extends Controller
{
    public function index(Request $request)
    {
        $query = AcademicYear::with('semesters')
            ->withCount('semesters');

        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        $years = $query
            ->orderByDesc('is_active')
            ->orderByDesc('start_date')
            ->get()
            ->map(fn (AcademicYear $year) => [
                'id' => $year->id,
                'name' => $year->name,
                'start_date' => $year->start_date->format('Y-m-d'),
                'end_date' => $year->end_date->format('Y-m-d'),
                'is_active' => $year->is_active,
                'semesters' => $year->semesters->map(fn (Semester $semester) => [
                    'id' => $semester->id,
                    'name' => $semester->name,
                    'start_date' => $semester->start_date->format('Y-m-d'),
                    'end_date' => $semester->end_date->format('Y-m-d'),
                    'is_active' => $semester->is_active,
                ])->values(),
            ]);

        return Inertia::render('admin/AcademicYearPage', [
            'academicYears' => $years,
            'activeYear' => $years->firstWhere('is_active', true),
            'filters' => $request->only('search'),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:20', 'unique:academic_years,name'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
        ]);

        AcademicYear::create([
            ...$validated,
            'is_active' => false,
        ]);

        return back()->with('success', 'Tahun ajaran berhasil ditambahkan.');
    }

    public function update(Request $request, AcademicYear $academicYear)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:20',
                Rule::unique('academic_years', 'name')->ignore($academicYear->id),
            ],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
        ]);

        $academicYear->update($validated);

        return back()->with('success', 'Tahun ajaran berhasil diperbarui.');
    }

    public function activate(AcademicYear $academicYear)
    {
        DB::transaction(function () use ($academicYear) {
            AcademicYear::query()->update(['is_active' => false]);

            $academicYear->update(['is_active' => true]);

            // Semester dari tahun ajaran lain tidak boleh tetap aktif.
            Semester::where('academic_year_id', '!=', $academicYear->id)
                ->update(['is_active' => false]);
        });

        return back()->with('success', 'Tahun ajaran berhasil diaktifkan.');
    }

    public function destroy(AcademicYear $academicYear)
    {
        if (
            $academicYear->semesters()->exists() ||
            $academicYear->classStudents()->exists() ||
            $academicYear->homeroomAssignments()->exists()
        ) {
            return back()->with(
                'error',
                'Tahun ajaran tidak dapat dihapus karena masih memiliki data akademik terkait.'
            );
        }

        $academicYear->delete();

        return back()->with('success', 'Tahun ajaran berhasil dihapus.');
    }

    public function storeSemester(Request $request, AcademicYear $academicYear)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                Rule::in(['Ganjil', 'Genap']),
                Rule::unique('semesters', 'name')
                    ->where('academic_year_id', $academicYear->id),
            ],
            'start_date' => ['required', 'date', 'after_or_equal:' . $academicYear->start_date->format('Y-m-d')],
            'end_date' => ['required', 'date', 'after:start_date', 'before_or_equal:' . $academicYear->end_date->format('Y-m-d')],
        ], [
            'name.unique' => 'Semester tersebut sudah tersedia pada tahun ajaran ini.',
            'start_date.after_or_equal' => 'Tanggal mulai semester tidak boleh sebelum tahun ajaran.',
            'end_date.before_or_equal' => 'Tanggal selesai semester tidak boleh melewati tahun ajaran.',
        ]);

        $academicYear->semesters()->create([
            ...$validated,
            'is_active' => false,
        ]);

        return back()->with('success', 'Semester berhasil ditambahkan.');
    }

    public function updateSemester(Request $request, Semester $semester)
    {
        $academicYear = $semester->academicYear;

        $validated = $request->validate([
            'name' => [
                'required',
                Rule::in(['Ganjil', 'Genap']),
                Rule::unique('semesters', 'name')
                    ->where('academic_year_id', $academicYear->id)
                    ->ignore($semester->id),
            ],
            'start_date' => ['required', 'date', 'after_or_equal:' . $academicYear->start_date->format('Y-m-d')],
            'end_date' => ['required', 'date', 'after:start_date', 'before_or_equal:' . $academicYear->end_date->format('Y-m-d')],
        ]);

        $semester->update($validated);

        return back()->with('success', 'Semester berhasil diperbarui.');
    }

    public function activateSemester(Semester $semester)
    {
        if (!$semester->academicYear?->is_active) {
            return back()->with(
                'error',
                'Aktifkan tahun ajaran terlebih dahulu sebelum mengaktifkan semester.'
            );
        }

        DB::transaction(function () use ($semester) {
            Semester::query()->update(['is_active' => false]);

            $semester->update(['is_active' => true]);
        });

        return back()->with('success', 'Semester berhasil diaktifkan.');
    }

    public function destroySemester(Semester $semester)
    {
        if (
            $semester->teachingAssignments()->exists() ||
            $semester->reportCards()->exists()
        ) {
            return back()->with(
                'error',
                'Semester tidak dapat dihapus karena sudah memiliki data akademik terkait.'
            );
        }

        $semester->delete();

        return back()->with('success', 'Semester berhasil dihapus.');
    }
}

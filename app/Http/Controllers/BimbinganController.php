<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Bimbingan;
use App\Models\Student;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BimbinganController extends Controller
{
    /**
     * Memastikan user adalah guru yang memiliki kelas binaan
     * pada tahun ajaran aktif.
     */
    private function getTeacher(Request $request)
    {
        $teacher = $request->user()?->teacher;

        abort_unless($teacher, 403, 'Akun ini tidak memiliki data guru.');

        return $teacher;
    }

    public function index(Request $request)
    {
        $teacher = $this->getTeacher($request);

        $academicYear = AcademicYear::where('is_active', true)->first();

        abort_unless($academicYear, 404, 'Tahun ajaran aktif belum tersedia.');

        $assignment = $teacher->homeroomAssignments()
            ->with('schoolClass')
            ->where('academic_year_id', $academicYear->id)
            ->first();

        abort_unless($assignment, 403, 'Anda belum memiliki kelas binaan pada tahun ajaran aktif.');

        $schoolClass = $assignment->schoolClass;

        $logs = Bimbingan::with([
            'student.user',
            'student.parents.user',
            'schoolClass',
        ])
            ->where('teacher_id', $teacher->id)
            ->where('school_class_id', $schoolClass->id)
            ->orderByDesc('date')
            ->get();

        $students = Student::query()
            ->with('user')
            ->whereHas('classStudents', function ($query) use ($schoolClass, $academicYear) {
                $query->where('school_class_id', $schoolClass->id)
                    ->where('academic_year_id', $academicYear->id)
                    ->whereNull('ended_at');
            })
            ->get();

        return Inertia::render('wali-kelas/BimbinganPage', [
            'dbLogs' => $logs,
            'students' => $students,
            'classInfo' => [
                'id' => $schoolClass->id,
                'name' => $schoolClass->name,
            ],
        ]);
    }

    public function store(Request $request)
    {
        $teacher = $this->getTeacher($request);

        $academicYear = AcademicYear::where('is_active', true)->first();

        abort_unless($academicYear, 404, 'Tahun ajaran aktif belum tersedia.');

        $assignment = $teacher->homeroomAssignments()
            ->where('academic_year_id', $academicYear->id)
            ->first();

        abort_unless($assignment, 403, 'Anda belum memiliki kelas binaan.');

        $validated = $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'category' => ['required', 'in:Akademik,Kedisiplinan,Presensi,Karakter'],
            'date' => ['required', 'date'],
            'issue' => ['required', 'string'],
            'action_plan' => ['required', 'string'],
            'parent_contacted' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'in:Dalam Pemantauan,Tuntas'],
        ]);

        $studentBelongsToClass = Student::query()
            ->whereKey($validated['student_id'])
            ->whereHas('classStudents', function ($query) use ($assignment, $academicYear) {
                $query->where('school_class_id', $assignment->school_class_id)
                    ->where('academic_year_id', $academicYear->id)
                    ->whereNull('ended_at');
            })
            ->exists();

        abort_unless($studentBelongsToClass, 403, 'Siswa bukan anggota kelas binaan Anda.');

        Bimbingan::create([
            ...$validated,
            'teacher_id' => $teacher->id,
            'school_class_id' => $assignment->school_class_id,
            'parent_contacted' => $validated['parent_contacted'] ?? false,
            'status' => $validated['status'] ?? 'Dalam Pemantauan',
        ]);

        return back()->with('success', 'Catatan bimbingan berhasil disimpan.');
    }

    public function update(Request $request, Bimbingan $bimbingan)
    {
        $teacher = $this->getTeacher($request);

        abort_unless($bimbingan->teacher_id === $teacher->id, 403);

        $validated = $request->validate([
            'category' => ['sometimes', 'in:Akademik,Kedisiplinan,Presensi,Karakter'],
            'date' => ['sometimes', 'date'],
            'issue' => ['sometimes', 'string'],
            'action_plan' => ['sometimes', 'string'],
            'parent_contacted' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'in:Dalam Pemantauan,Tuntas'],
        ]);

        $bimbingan->update($validated);

        return back()->with('success', 'Catatan bimbingan berhasil diperbarui.');
    }

    public function destroy(Request $request, Bimbingan $bimbingan)
    {
        $teacher = $this->getTeacher($request);

        abort_unless($bimbingan->teacher_id === $teacher->id, 403);

        $bimbingan->delete();

        return back()->with('success', 'Catatan bimbingan berhasil dihapus.');
    }
}

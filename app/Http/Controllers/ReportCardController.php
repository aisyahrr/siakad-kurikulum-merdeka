<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\ReportCard;
use App\Models\SchoolClass;
use App\Models\Semester;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ReportCardController extends Controller
{
    /**
     * Rekap nilai untuk wali kelas.
     */
    public function rekapNilai(Request $request)
    {
        $teacher = $request->user()->teacher;

        $activeYear = AcademicYear::where('is_active', true)->first();

        if (! $teacher) {
            abort(403, 'Data guru tidak ditemukan.');
        }

        // Hanya mengambil kelas yang menjadi tanggung jawab wali kelas.
        // Tidak menggunakan fallback ke kelas pertama.
        $myClass = SchoolClass::with([
            'students.user',
            'students.grades.assessment.teachingAssignment.subject',
        ])
            ->where('wali_kelas_id', $teacher->id)
            ->first();

        if (! $myClass) {
            return Inertia::render('wali-kelas/RekapNilaiPage', [
                'myClass' => null,
                'dbStudents' => [],
                'activeYear' => $activeYear,
            ]);
        }

        $students = $myClass->students;

        // Hitung rata-rata nilai masing-masing siswa.
        $studentsWithScores = $students->map(function ($student) {
            $grades = $student->grades;

            $average = $grades->isNotEmpty()
                ? round($grades->avg('score'), 1)
                : 0;

            return [
                'student' => $student,
                'grades' => $grades,
                'average' => $average,
            ];
        });

        // Urutkan berdasarkan nilai tertinggi untuk menentukan peringkat.
        $sortedStudents = $studentsWithScores
            ->sortByDesc('average')
            ->values();

        $studentsData = $studentsWithScores->map(
            function ($item, $index) use ($activeYear, $sortedStudents) {
                $student = $item['student'];

                $report = ReportCard::query()
                    ->where('student_id', $student->id)
                    ->when(
                        $activeYear,
                        fn ($query) => $query->where(
                            'academic_year_id',
                            $activeYear->id
                        )
                    )
                    ->first();

                // Peringkat berdasarkan rata-rata nilai.
                $calculatedRank = $sortedStudents->search(
                    fn ($sortedItem) => $sortedItem['student']->id === $student->id
                );

                return [
                    'id' => (string) $student->id,
                    'name' => $student->user?->name ?? '-',
                    'nisn' => $student->nisn,
                    'gpa' => $report?->gpa ?? $item['average'],
                    'rank' => $report?->rank ?? ($calculatedRank + 1),
                    'notes' => $report?->notes ?? '',
                    'status' => $report?->status === 'published' ? 'Terbit' : 'Draft',
                    'grades' => $item['grades'],
                ];
            }
        );

        return Inertia::render('wali-kelas/RekapNilaiPage', [
            'myClass' => $myClass,
            'dbStudents' => $studentsData,
            'activeYear' => $activeYear,
        ]);
    }

    /**
     * Simpan atau terbitkan rapor siswa.
     */
    public function publish(Request $request)
    {
        $teacher = $request->user()->teacher;

        if (! $teacher) {
            abort(403, 'Data guru tidak ditemukan.');
        }

        $activeYear = AcademicYear::where('is_active', true)->first();

        if (! $activeYear) {
            return redirect()->back()->withErrors([
                'academic_year' => 'Belum ada tahun ajaran aktif.',
            ]);
        }

        $activeSemester = Semester::where(
            'academic_year_id',
            $activeYear->id
        )->where('is_active', true)->first()
            ?? Semester::where('academic_year_id', $activeYear->id)->first();

        $validated = $request->validate([
            'student_id' => 'required|exists:students,id',
            'school_class_id' => 'required|exists:school_classes,id',
            'gpa' => 'required|numeric|min:0|max:100',
            'rank' => 'nullable|integer|min:1',
            'notes' => 'nullable|string',
            'status' => 'required|in:Draft,Terbit',
        ]);

        // Pastikan kelas memang merupakan kelas wali kelas tersebut.
        $schoolClass = SchoolClass::where('id', $validated['school_class_id'])
            ->where('wali_kelas_id', $teacher->id)
            ->first();

        if (! $schoolClass) {
            abort(403, 'Lu tidak memiliki akses ke kelas ini.');
        }

        // Pastikan siswa benar-benar anggota kelas tersebut.
        $studentExists = $schoolClass->students()
            ->where('students.id', $validated['student_id'])
            ->exists();

        if (! $studentExists) {
            return redirect()->back()->withErrors([
                'student_id' => 'Siswa tidak terdaftar di kelas tersebut.',
            ]);
        }

        DB::transaction(function () use (
            $validated,
            $activeYear,
            $activeSemester,
            $teacher
        ) {
            $status = $validated['status'] === 'Terbit' ? 'published' : 'draft';

            ReportCard::updateOrCreate(
                [
                    'academic_year_id' => $activeYear->id,
                    'student_id' => $validated['student_id'],
                ],
                [
                    'semester_id' => $activeSemester?->id,
                    'school_class_id' => $validated['school_class_id'],
                    'homeroom_teacher_id' => $teacher->id,
                    'gpa' => $validated['gpa'],
                    'rank' => $validated['rank'] ?? null,
                    'notes' => $validated['notes'] ?? null,
                    'status' => $status,
                    'published_at' => $status === 'published' ? now() : null,
                ]
            );
        });

        return redirect()->back()->with(
            'success',
            'Rapor hasil belajar berhasil disimpan.'
        );
    }

    /**
     * Rapor untuk siswa yang sedang login.
     */
    public function studentReport(Request $request)
    {
        $student = $request->user()->student;

        if (! $student) {
            abort(404, 'Data siswa tidak ditemukan.');
        }

        $student->load('user');

        $activeSemester = Semester::where('is_active', true)->first();
        $classStudent = $student->classStudents()->with('schoolClass')->latest()->first();

        $reportCard = ReportCard::with([
            'semester',
            'homeroomAssignment.teacher.user',
            'details.teachingAssignment.subject',
        ])
            ->where('student_id', $student->id)
            ->when($activeSemester, function ($query) use ($activeSemester) {
                $query->where('semester_id', $activeSemester->id);
            })
            ->first();

        return Inertia::render('siswa/RaporPage', [
            'student' => $student,
            'reportCard' => $reportCard,
            'currentClass' => $classStudent?->schoolClass,
            'activeSemester' => $activeSemester,
        ]);
    }
}

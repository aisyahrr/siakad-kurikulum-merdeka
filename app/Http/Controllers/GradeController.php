<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Semester;
use App\Models\Student;
use App\Models\TeachingAssignment;
use Illuminate\Http\Request;
use Inertia\Inertia;

class GradeController extends Controller
{
    public function studentGrades(Request $request)
    {
        $student = $request->user()->student;

        return Inertia::render('siswa/NilaiPage', [
            'dbGrades' => $student ? $this->buildGrades($student) : [],
        ]);
    }

    public function childGrades(Request $request)
    {
        $user = $request->user();
        $child = $user->parent?->students()->with('user')->first();

        return Inertia::render('orangtua/NilaiAnakPage', [
            'child' => $child,
            'dbGrades' => $child ? $this->buildGrades($child) : [],
        ]);
    }

    /**
     * Membangun rekap nilai per mata pelajaran dari asesmen yang tersimpan.
     *
     * @return array<int, array<string, mixed>>
     */
    private function buildGrades(Student $student): array
    {
        $year = AcademicYear::where('is_active', true)->first();
        $semester = Semester::where('is_active', true)->first();

        $classId = null;

        if ($year) {
            $classId = $student->classStudents()
                ->where('academic_year_id', $year->id)
                ->whereNull('ended_at')
                ->latest('id')
                ->value('school_class_id');
        }

        $classId ??= $student->currentClass()?->id;

        if (! $classId) {
            return [];
        }

        $assignments = TeachingAssignment::query()
            ->where('school_class_id', $classId)
            ->when($semester, fn ($query) => $query->where('semester_id', $semester->id))
            ->with([
                'subject:id,name',
                'teacher.user:id,name',
                'assessments.grades',
            ])
            ->get();

        $grades = [];

        foreach ($assignments as $assignment) {
            // Kumpulkan skor per kategori untuk setiap siswa.
            $categoryScores = [];

            foreach ($assignment->assessments as $assessment) {
                $category = match ($assessment->type) {
                    'midterm' => 'midterm',
                    'final' => 'final',
                    default => 'formatif',
                };

                foreach ($assessment->grades as $grade) {
                    if ($grade->score === null) {
                        continue;
                    }

                    $categoryScores[$grade->student_id][$category][] = (float) $grade->score;
                }
            }

            $average = function (array $scores): ?float {
                return count($scores) > 0 ? array_sum($scores) / count($scores) : null;
            };

            $finalScoreFor = function (int $studentId) use ($categoryScores, $average): ?float {
                $scores = $categoryScores[$studentId] ?? [];

                $formatif = $average($scores['formatif'] ?? []);
                $midterm = $average($scores['midterm'] ?? []);
                $final = $average($scores['final'] ?? []);

                if ($formatif === null || $midterm === null || $final === null) {
                    return null;
                }

                return ($formatif * 0.4) + ($midterm * 0.3) + ($final * 0.3);
            };

            $ownScores = $categoryScores[$student->id] ?? [];
            $formatif = $average($ownScores['formatif'] ?? []);
            $midterm = $average($ownScores['midterm'] ?? []);
            $final = $average($ownScores['final'] ?? []);
            $finalScore = $finalScoreFor($student->id);

            $classFinals = collect(array_keys($categoryScores))
                ->map(fn ($studentId) => $finalScoreFor((int) $studentId))
                ->filter(fn ($value) => $value !== null);

            $classAverage = $classFinals->isNotEmpty()
                ? $classFinals->avg()
                : 0;

            $roundedFinal = $finalScore !== null ? (int) round($finalScore) : 0;

            $subjectName = $assignment->subject?->name ?? 'Mata Pelajaran';
            $teacherName = $assignment->teacher?->user?->name ?? '-';

            $grades[] = [
                'id' => $assignment->id,
                'subject' => $subjectName,
                'category' => $this->categoryFor($subjectName),
                'teacher' => $teacherName,
                'score' => $roundedFinal,
                'letter' => $this->letterFor($roundedFinal),
                'classAverage' => (int) round($classAverage),
                'completion' => $roundedFinal,
                'assignment' => $formatif !== null ? (int) round($formatif) : 0,
                'midterm' => $midterm !== null ? (int) round($midterm) : 0,
                'final' => $final !== null ? (int) round($final) : 0,
                'icon' => $this->iconFor($subjectName),
            ];
        }

        return $grades;
    }

    private function letterFor(int $score): string
    {
        return match (true) {
            $score >= 90 => 'A',
            $score >= 80 => 'B',
            $score >= 70 => 'C',
            $score > 0 => 'D',
            default => '-',
        };
    }

    private function categoryFor(string $subject): string
    {
        $subject = strtolower($subject);

        if (
            str_contains($subject, 'matematika') ||
            str_contains($subject, 'fisika') ||
            str_contains($subject, 'kimia') ||
            str_contains($subject, 'biologi')
        ) {
            return 'MIPA / Peminatan';
        }

        if (
            str_contains($subject, 'indonesia') ||
            str_contains($subject, 'inggris') ||
            str_contains($subject, 'pancasila') ||
            str_contains($subject, 'agama')
        ) {
            return 'Wajib Nasional';
        }

        return 'Muatan Lokal';
    }

    private function iconFor(string $subject): string
    {
        $subject = strtolower($subject);

        return match (true) {
            str_contains($subject, 'matematika') => 'calculator',
            str_contains($subject, 'fisika') => 'physics',
            str_contains($subject, 'kimia') => 'chemistry',
            str_contains($subject, 'biologi') => 'biology',
            str_contains($subject, 'inggris') => 'english',
            str_contains($subject, 'indonesia') => 'indonesia',
            default => 'book',
        };
    }
}

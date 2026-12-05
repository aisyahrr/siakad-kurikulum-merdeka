<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Assessment;
use App\Models\Grade;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TeachingAssignment;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class GuruGradeController extends Controller
{
    private const TYPES = [
        'assignment',
        'quiz',
        'midterm',
        'final',
        'project',
        'practical',
    ];

    private function activeContext(Request $request): array
    {
        $teacher = Teacher::where('user_id', $request->user()->id)
            ->firstOrFail();

        $year = AcademicYear::where('is_active', true)
            ->firstOrFail();

        $semester = Semester::where('academic_year_id', $year->id)
            ->where('is_active', true)
            ->firstOrFail();

        return [$teacher, $year, $semester];
    }

    private function authorizeAssignment(
        TeachingAssignment $teachingAssignment,
        Teacher $teacher,
        Semester $semester
    ): void {
        abort_unless(
            (int) $teachingAssignment->teacher_id === (int) $teacher->id &&
                (int) $teachingAssignment->semester_id === (int) $semester->id,
            403
        );
    }

    public function index(Request $request)
    {
        try {
            [$teacher, $year, $semester] = $this->activeContext($request);
        } catch (ModelNotFoundException $e) {
            return Inertia::render('guru/NilaiGuruPage', [
                'assignments' => [],
            ]);
        }

        $assignments = TeachingAssignment::query()
            ->where('teacher_id', $teacher->id)
            ->where('semester_id', $semester->id)
            ->with([
                'subject:id,name',
                'schoolClass:id,name',
            ])
            ->get()
            ->map(fn ($item) => [
                'id' => (string) $item->id,
                'subjectId' => (string) $item->subject_id,
                'subjectName' => $item->subject->name,
                'rombelId' => (string) $item->school_class_id,
                'rombelName' => $item->schoolClass->name,
            ])
            ->values();

        return Inertia::render('guru/NilaiGuruPage', [
            'assignments' => $assignments,
        ]);
    }

    /**
     * Mengambil siswa dan seluruh asesmen dalam satu penugasan.
     */
    public function show(
        Request $request,
        TeachingAssignment $teachingAssignment
    ) {
        [$teacher, $year, $semester] = $this->activeContext($request);

        $this->authorizeAssignment(
            $teachingAssignment,
            $teacher,
            $semester
        );

        $students = Student::query()
            ->where('status', 'Aktif')
            ->whereHas('classStudents', function ($query) use (
                $teachingAssignment,
                $year
            ) {
                $query
                    ->where('school_class_id', $teachingAssignment->school_class_id)
                    ->where('academic_year_id', $year->id)
                    ->whereNull('ended_at');
            })
            ->with('user:id,name')
            ->orderBy('nisn')
            ->get();

        $assessments = Assessment::query()
            ->where('teaching_assignment_id', $teachingAssignment->id)
            ->whereIn('type', self::TYPES)
            ->orderBy('assessment_date')
            ->orderBy('id')
            ->get();

        $grades = Grade::query()
            ->whereIn('assessment_id', $assessments->pluck('id'))
            ->whereIn('student_id', $students->pluck('id'))
            ->get()
            ->groupBy('assessment_id');

        return response()->json([
            'students' => $students->map(fn ($student) => [
                'id' => (string) $student->id,
                'name' => $student->user?->name ?? '-',
                'nisn' => $student->nisn,
            ])->values(),

            // Semua asesmen dikirim, termasuk banyak tugas formatif.
            'assessments' => $assessments->map(function ($assessment) use ($grades) {
                return [
                    'id' => (int) $assessment->id,
                    'type' => $assessment->type,
                    'title' => $assessment->title,
                    'max_score' => (float) $assessment->max_score,
                    'weight' => (float) $assessment->weight,
                    'assessment_date' => $assessment->assessment_date?->format('Y-m-d'),
                    'grades' => $grades
                        ->get($assessment->id, collect())
                        ->mapWithKeys(fn ($grade) => [
                            (string) $grade->student_id => [
                                'score' => (float) $grade->score,
                                'feedback' => $grade->feedback,
                            ],
                        ]),
                ];
            })->values(),
        ]);
    }

    /**
     * Menyimpan nilai berdasarkan ID asesmen masing-masing.
     */
    public function store(
        Request $request,
        TeachingAssignment $teachingAssignment
    ) {
        [$teacher, $year, $semester] = $this->activeContext($request);

        $this->authorizeAssignment(
            $teachingAssignment,
            $teacher,
            $semester
        );

        $validated = $request->validate([
            'grades' => ['required', 'array', 'min:1'],
            'grades.*.student_id' => [
                'required',
                'integer',
                'exists:students,id',
            ],
            'grades.*.assessment_id' => [
                'required',
                'integer',
                'exists:assessments,id',
            ],
            'grades.*.score' => [
                'present',
                'nullable',
                'numeric',
                'min:0',
                'max:100',
            ],
        ]);

        $studentIds = collect($validated['grades'])
            ->pluck('student_id')
            ->unique();

        $eligibleIds = Student::query()
            ->whereIn('id', $studentIds)
            ->where('status', 'Aktif')
            ->whereHas('classStudents', function ($query) use (
                $teachingAssignment,
                $year
            ) {
                $query
                    ->where('school_class_id', $teachingAssignment->school_class_id)
                    ->where('academic_year_id', $year->id)
                    ->whereNull('ended_at');
            })
            ->pluck('id');

        if ($eligibleIds->count() !== $studentIds->count()) {
            throw ValidationException::withMessages([
                'grades' => 'Terdapat siswa yang bukan anggota kelas penugasan ini.',
            ]);
        }

        $assessmentIds = collect($validated['grades'])
            ->pluck('assessment_id')
            ->unique();

        // Pastikan asesmen benar-benar milik penugasan guru ini.
        $eligibleAssessments = Assessment::query()
            ->whereIn('id', $assessmentIds)
            ->where('teaching_assignment_id', $teachingAssignment->id)
            ->whereIn('type', self::TYPES)
            ->pluck('id');

        if ($eligibleAssessments->count() !== $assessmentIds->count()) {
            throw ValidationException::withMessages([
                'grades' => 'Terdapat asesmen yang tidak sesuai dengan penugasan ini.',
            ]);
        }

        DB::transaction(function () use ($validated, $request) {
            foreach ($validated['grades'] as $item) {
                $conditions = [
                    'assessment_id' => $item['assessment_id'],
                    'student_id' => $item['student_id'],
                ];

                // Jika nilai dikosongkan, hapus nilai sebelumnya.
                if ($item['score'] === null) {
                    Grade::where($conditions)->delete();

                    continue;
                }

                Grade::updateOrCreate($conditions, [
                    'score' => $item['score'],
                    'graded_by' => $request->user()->id,
                    'graded_at' => now(),
                ]);
            }
        });

        return response()->json([
            'message' => 'Nilai berhasil disimpan.',
        ]);
    }

    public function storeAssessment(
        Request $request,
        TeachingAssignment $teachingAssignment
    ) {
        [$teacher, , $semester] = $this->activeContext($request);

        $this->authorizeAssignment(
            $teachingAssignment,
            $teacher,
            $semester
        );

        $validated = $this->validateAssessmentPayload($request);
        $validated['teaching_assignment_id'] = $teachingAssignment->id;

        $assessment = Assessment::create($validated);

        return response()->json([
            'message' => 'Asesmen berhasil dibuat.',
            'assessment' => $assessment,
        ]);
    }

    public function updateAssessment(
        Request $request,
        Assessment $assessment
    ) {
        [$teacher, , $semester] = $this->activeContext($request);

        $this->authorizeAssignment(
            $assessment->teachingAssignment,
            $teacher,
            $semester
        );

        $assessment->update($this->validateAssessmentPayload($request));

        return response()->json([
            'message' => 'Asesmen berhasil diperbarui.',
            'assessment' => $assessment,
        ]);
    }

    public function destroyAssessment(
        Request $request,
        Assessment $assessment
    ) {
        [$teacher, , $semester] = $this->activeContext($request);

        $this->authorizeAssignment(
            $assessment->teachingAssignment,
            $teacher,
            $semester
        );

        if ($assessment->grades()->exists()) {
            return response()->json([
                'message' => 'Asesmen tidak dapat dihapus karena sudah memiliki nilai.',
            ], 422);
        }

        $assessment->delete();

        return response()->json([
            'message' => 'Asesmen berhasil dihapus.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateAssessmentPayload(Request $request): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:'.implode(',', self::TYPES)],
            'description' => ['nullable', 'string'],
            'max_score' => ['nullable', 'numeric', 'min:1', 'max:1000'],
            'weight' => ['nullable', 'numeric', 'min:0.01', 'max:100'],
            'assessment_date' => ['nullable', 'date'],
            'deadline' => ['nullable', 'date'],
            'is_published' => ['boolean'],
        ]);

        $validated['max_score'] = $validated['max_score'] ?? 100;
        $validated['weight'] = $validated['weight'] ?? 1;
        $validated['is_published'] = $validated['is_published'] ?? false;

        return $validated;
    }
}

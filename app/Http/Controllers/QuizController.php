<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Assessment;
use App\Models\Grade;
use App\Models\Quiz;
use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TeachingAssignment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class QuizController extends Controller
{
    /**
     * Peta label asesmen ramah guru ke tipe quiz + tipe asesmen nilai.
     *
     * @var array<string, array{0: string, 1: string}>
     */
    private const TYPE_MAP = [
        'formatif' => ['quiz', 'assignment'],
        'kuis' => ['quiz', 'assignment'],
        'praktik' => ['practice', 'assignment'],
        'sts' => ['exam', 'midterm'],
        'sas' => ['exam', 'final'],
        'sumatif' => ['exam', 'final'],
    ];

    /**
     * @return array{0: Teacher, 1: AcademicYear, 2: Semester}
     */
    private function activeContext(Request $request): array
    {
        $teacher = Teacher::where('user_id', $request->user()->id)->firstOrFail();
        $year = AcademicYear::where('is_active', true)->firstOrFail();
        $semester = Semester::where('academic_year_id', $year->id)
            ->where('is_active', true)
            ->firstOrFail();

        return [$teacher, $year, $semester];
    }

    private function authorizeAssignment(
        TeachingAssignment $assignment,
        Teacher $teacher,
        Semester $semester
    ): void {
        abort_unless(
            (int) $assignment->teacher_id === (int) $teacher->id &&
                (int) $assignment->semester_id === (int) $semester->id,
            403
        );
    }

    public function index(Request $request)
    {
        try {
            [$teacher, , $semester] = $this->activeContext($request);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException) {
            return Inertia::render('guru/KuisPage', [
                'dbQuizzes' => [],
                'assignments' => [],
                'subjects' => [],
                'classes' => [],
            ]);
        }

        $assignments = TeachingAssignment::query()
            ->where('teacher_id', $teacher->id)
            ->where('semester_id', $semester->id)
            ->with(['subject:id,name', 'schoolClass:id,name'])
            ->get();

        $quizzes = Quiz::query()
            ->whereIn('teaching_assignment_id', $assignments->pluck('id'))
            ->with([
                'teachingAssignment.subject:id,name',
                'teachingAssignment.schoolClass:id,name',
                'questions.options',
                'attempts.student.user:id,name',
                'attempts.answers',
            ])
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Quiz $quiz) => $this->mapQuizForTeacher($quiz))
            ->values();

        return Inertia::render('guru/KuisPage', [
            'dbQuizzes' => $quizzes,
            'assignments' => $assignments->map(fn (TeachingAssignment $item) => [
                'id' => (string) $item->id,
                'subject_id' => (string) $item->subject_id,
                'school_class_id' => (string) $item->school_class_id,
                'subject_name' => $item->subject?->name ?? '-',
                'class_name' => $item->schoolClass?->name ?? '-',
            ])->values(),
            'subjects' => $assignments
                ->map(fn ($item) => $item->subject)
                ->filter()
                ->unique('id')
                ->map(fn ($subject) => ['id' => $subject->id, 'name' => $subject->name])
                ->values(),
            'classes' => $assignments
                ->map(fn ($item) => $item->schoolClass)
                ->filter()
                ->unique('id')
                ->map(fn ($class) => ['id' => $class->id, 'name' => $class->name])
                ->values(),
        ]);
    }

    public function store(Request $request)
    {
        [$teacher, , $semester] = $this->activeContext($request);

        $validated = $this->validateQuiz($request);
        $assignment = $this->resolveAssignment($teacher, $semester, $validated);
        $questions = $this->validateQuestions($request);

        DB::transaction(function () use ($request, $validated, $assignment, $questions) {
            $assessment = $this->syncAssessment(null, $assignment, $validated);

            $quiz = Quiz::create([
                'teaching_assignment_id' => $assignment->id,
                'created_by' => $request->user()->id,
                'assessment_id' => $assessment->id,
                'title' => $validated['title'],
                'description' => $validated['description'] ?? null,
                'type' => $validated['type'],
                'type_label' => $validated['type_label'],
                'duration_minutes' => $validated['duration_minutes'] ?? null,
                'passing_score' => $validated['passing_score'] ?? null,
                'start_at' => $validated['start_at'] ?? null,
                'end_at' => $validated['end_at'] ?? null,
                'shuffle_questions' => $validated['shuffle_questions'] ?? false,
                'show_result_immediately' => $validated['show_result_immediately'] ?? false,
                'is_published' => $validated['is_published'] ?? false,
            ]);

            foreach ($questions as $index => $question) {
                $this->createQuestion($quiz, $question, $index + 1);
            }
        });

        return redirect()->back()->with('success', 'Kuis berhasil dibuat.');
    }

    public function update(Request $request, Quiz $quiz)
    {
        [$teacher, , $semester] = $this->activeContext($request);

        $this->authorizeAssignment($quiz->teachingAssignment, $teacher, $semester);

        $validated = $this->validateQuiz($request);
        $assignment = $this->resolveAssignment($teacher, $semester, $validated);

        $hasAttempts = $quiz->attempts()->exists();

        DB::transaction(function () use ($request, $quiz, $validated, $assignment, $hasAttempts) {
            $assessment = $quiz->assessment
                ? $this->syncAssessment($quiz->assessment, $assignment, $validated)
                : $this->syncAssessment(null, $assignment, $validated);

            $quiz->update([
                'teaching_assignment_id' => $assignment->id,
                'assessment_id' => $assessment->id,
                'title' => $validated['title'],
                'description' => $validated['description'] ?? null,
                'type' => $validated['type'],
                'type_label' => $validated['type_label'],
                'duration_minutes' => $validated['duration_minutes'] ?? null,
                'passing_score' => $validated['passing_score'] ?? null,
                'start_at' => $validated['start_at'] ?? null,
                'end_at' => $validated['end_at'] ?? null,
                'shuffle_questions' => $validated['shuffle_questions'] ?? false,
                'show_result_immediately' => $validated['show_result_immediately'] ?? false,
                'is_published' => $validated['is_published'] ?? false,
            ]);

            if ($request->has('questions') && ! $hasAttempts) {
                $quiz->questions()->delete();

                foreach ($this->validateQuestions($request) as $index => $question) {
                    $this->createQuestion($quiz, $question, $index + 1);
                }
            }
        });

        return redirect()->back()->with('success', 'Kuis berhasil diperbarui.');
    }

    public function destroy(Request $request, Quiz $quiz)
    {
        [$teacher, , $semester] = $this->activeContext($request);

        $this->authorizeAssignment($quiz->teachingAssignment, $teacher, $semester);

        if ($quiz->attempts()->exists()) {
            return redirect()->back()->with(
                'error',
                'Kuis tidak dapat dihapus karena sudah memiliki respons siswa.'
            );
        }

        $assessment = $quiz->assessment;

        DB::transaction(function () use ($quiz, $assessment) {
            $quiz->delete();

            if ($assessment && ! $assessment->grades()->exists()) {
                $assessment->delete();
            }
        });

        return redirect()->back()->with('success', 'Kuis berhasil dihapus.');
    }

    public function gradeEssay(Request $request, QuizAttempt $attempt)
    {
        [$teacher, , $semester] = $this->activeContext($request);

        $this->authorizeAssignment(
            $attempt->quiz->teachingAssignment,
            $teacher,
            $semester
        );

        $validated = $request->validate([
            'answers' => ['required', 'array', 'min:1'],
            'answers.*.id' => ['required', 'integer', 'exists:quiz_answers,id'],
            'answers.*.score' => ['required', 'numeric', 'min:0'],
            'answers.*.feedback' => ['nullable', 'string', 'max:5000'],
        ]);

        $attempt->load(['quiz.questions', 'answers.question']);

        $totalPossible = (float) $attempt->quiz->questions->sum('score');

        DB::transaction(function () use ($attempt, $validated, $request, $totalPossible) {
            $essayQuestionIds = $attempt->quiz->questions
                ->where('question_type', 'essay')
                ->pluck('id')
                ->all();

            $answerMap = $attempt->answers->keyBy('id');

            foreach ($validated['answers'] as $item) {
                $answer = $answerMap->get($item['id']);

                if (! $answer || ! in_array($answer->quiz_question_id, $essayQuestionIds, true)) {
                    continue;
                }

                $max = (float) $attempt->quiz->questions
                    ->firstWhere('id', $answer->quiz_question_id)?->score;

                $answer->update([
                    'score' => min((float) $item['score'], $max),
                    'feedback' => $item['feedback'] ?? null,
                ]);
            }

            $attempt->refresh()->load('answers');

            $allGraded = $attempt->answers
                ->whereIn('quiz_question_id', $essayQuestionIds)
                ->every(fn ($answer) => $answer->score !== null);

            if (! $allGraded) {
                $attempt->update(['status' => 'submitted']);

                return;
            }

            $earned = (float) $attempt->answers->sum('score');
            $score = $totalPossible > 0 ? round(($earned / $totalPossible) * 100, 2) : 0;

            $attempt->update([
                'score' => $score,
                'status' => 'graded',
            ]);

            $this->syncAttemptToGrade($attempt, $request->user()->id, true);
        });

        return redirect()->back()->with('success', 'Koreksi essay berhasil disimpan.');
    }

    public function studentIndex(Request $request)
    {
        $student = $request->user()->student;
        $class = $student?->currentClass();

        if (! $student || ! $class) {
            return Inertia::render('siswa/KuisPage', [
                'dbQuizzes' => [],
            ]);
        }

        $quizzes = Quiz::query()
            ->whereHas('teachingAssignment', function ($query) use ($class) {
                $query->where('school_class_id', $class->id);
            })
            ->where('is_published', true)
            ->with([
                'teachingAssignment.subject:id,name',
                'teachingAssignment.schoolClass:id,name',
                'questions.options',
            ])
            ->orderByDesc('created_at')
            ->get()
            ->map(function (Quiz $quiz) use ($student) {
                $attempt = QuizAttempt::query()
                    ->where('quiz_id', $quiz->id)
                    ->where('student_id', $student->id)
                    ->with('answers')
                    ->first();

                return [
                    'id' => $quiz->id,
                    'title' => $quiz->title,
                    'description' => $quiz->description,
                    'type' => $quiz->type,
                    'type_label' => $quiz->type_label ?? ucfirst($quiz->type),
                    'duration' => $quiz->duration_minutes,
                    'passing_score' => $quiz->passing_score !== null
                        ? (float) $quiz->passing_score
                        : null,
                    'start_time' => $quiz->start_at?->toIso8601String(),
                    'end_time' => $quiz->end_at?->toIso8601String(),
                    'show_result_immediately' => (bool) $quiz->show_result_immediately,
                    'availability' => $this->availability($quiz),
                    'subject' => $quiz->teachingAssignment?->subject
                        ? [
                            'id' => $quiz->teachingAssignment->subject->id,
                            'name' => $quiz->teachingAssignment->subject->name,
                        ]
                        : null,
                    'school_class' => $quiz->teachingAssignment?->schoolClass
                        ? [
                            'id' => $quiz->teachingAssignment->schoolClass->id,
                            'name' => $quiz->teachingAssignment->schoolClass->name,
                        ]
                        : null,
                    'questions' => $quiz->questions
                        ->sortBy('order_number')
                        ->values()
                        ->map(fn ($question) => [
                            'id' => $question->id,
                            'type' => $question->question_type === 'essay' ? 'essay' : 'mcq',
                            'question_text' => $question->question,
                            'points' => (float) $question->score,
                            'options' => $question->options
                                ->sortBy('order_number')
                                ->values()
                                ->map(fn ($option) => [
                                    'id' => $option->id,
                                    'option_text' => $option->option_text,
                                ]),
                        ]),
                    'my_submission' => $attempt ? [
                        'id' => $attempt->id,
                        'score' => $attempt->score !== null ? (float) $attempt->score : null,
                        'status' => $attempt->status,
                        'submitted_at' => $attempt->submitted_at?->toIso8601String(),
                        'answers' => $attempt->answers->map(fn ($answer) => [
                            'quiz_question_id' => $answer->quiz_question_id,
                            'quiz_option_id' => $answer->quiz_option_id,
                            'answer_text' => $answer->answer_text,
                            'score' => $answer->score !== null ? (float) $answer->score : null,
                            'is_correct' => $answer->is_correct,
                            'feedback' => $answer->feedback,
                        ])->values(),
                    ] : null,
                ];
            })
            ->values();

        return Inertia::render('siswa/KuisPage', [
            'dbQuizzes' => $quizzes,
        ]);
    }

    public function submit(Request $request, Quiz $quiz)
    {
        $student = $request->user()->student;

        if (! $student) {
            return redirect()->back()->with('error', 'Profil siswa tidak ditemukan.');
        }

        $class = $student->currentClass();
        $assignment = $quiz->teachingAssignment;

        if (! $quiz->is_published) {
            return redirect()->back()->with('error', 'Kuis ini belum diterbitkan.');
        }

        if (! $class || ! $assignment || (int) $assignment->school_class_id !== (int) $class->id) {
            abort(403, 'Kuis ini bukan untuk kelas Anda.');
        }

        if ($this->availability($quiz) !== 'open') {
            return redirect()->back()->with('error', 'Kuis ini belum dibuka atau sudah ditutup.');
        }

        if (QuizAttempt::where('quiz_id', $quiz->id)->where('student_id', $student->id)->exists()) {
            return redirect()->back()->with('error', 'Anda sudah mengumpulkan jawaban kuis ini.');
        }

        $validated = $request->validate([
            'answers' => ['nullable', 'array'],
            'answers.*.question_id' => ['required', 'integer', 'exists:quiz_questions,id'],
            'answers.*.option_id' => ['nullable', 'integer', 'exists:quiz_options,id'],
            'answers.*.essay_answer' => ['nullable', 'string'],
        ]);

        $quiz->load('questions.options');
        $answers = collect($validated['answers'] ?? []);

        DB::transaction(function () use ($quiz, $student, $answers) {
            $attempt = QuizAttempt::create([
                'quiz_id' => $quiz->id,
                'student_id' => $student->id,
                'started_at' => now(),
                'submitted_at' => now(),
                'score' => null,
                'status' => 'in_progress',
            ]);

            $totalPossible = 0.0;
            $earned = 0.0;
            $hasEssay = false;

            foreach ($quiz->questions as $question) {
                $answer = $answers->firstWhere('question_id', $question->id);
                $totalPossible += (float) $question->score;

                if ($question->question_type === 'essay') {
                    $hasEssay = true;

                    QuizAnswer::create([
                        'quiz_attempt_id' => $attempt->id,
                        'quiz_question_id' => $question->id,
                        'answer_text' => $answer['essay_answer'] ?? null,
                        'score' => null,
                    ]);

                    continue;
                }

                $optionId = isset($answer['option_id']) ? (int) $answer['option_id'] : null;
                $selected = $optionId ? $question->options->firstWhere('id', $optionId) : null;
                $correct = $question->options->firstWhere('is_correct', true);
                $isCorrect = $correct && $selected && $selected->id === $correct->id;
                $score = $isCorrect ? (float) $question->score : 0.0;

                $earned += $score;

                QuizAnswer::create([
                    'quiz_attempt_id' => $attempt->id,
                    'quiz_question_id' => $question->id,
                    'quiz_option_id' => $selected?->id,
                    'score' => $score,
                    'is_correct' => $isCorrect,
                ]);
            }

            $score = $totalPossible > 0
                ? round(($earned / $totalPossible) * 100, 2)
                : 0;

            $attempt->update([
                'score' => $hasEssay ? null : $score,
                'status' => $hasEssay ? 'submitted' : 'graded',
            ]);

            if (! $hasEssay) {
                $this->syncAttemptToGrade($attempt, null);
            }
        });

        return redirect()->back()->with('success', 'Jawaban kuis berhasil dikumpulkan.');
    }

    private function availability(Quiz $quiz): string
    {
        $now = now();

        if ($quiz->start_at && $now->lt($quiz->start_at)) {
            return 'upcoming';
        }

        if ($quiz->end_at && $now->gt($quiz->end_at)) {
            return 'closed';
        }

        return 'open';
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function resolveAssignment(
        Teacher $teacher,
        Semester $semester,
        array $validated
    ): TeachingAssignment {
        $query = TeachingAssignment::query()
            ->where('teacher_id', $teacher->id)
            ->where('semester_id', $semester->id);

        if (! empty($validated['teaching_assignment_id'])) {
            $assignment = (clone $query)
                ->where('id', $validated['teaching_assignment_id'])
                ->first();
        } else {
            $assignment = (clone $query)
                ->where('subject_id', $validated['subject_id'])
                ->where('school_class_id', $validated['school_class_id'])
                ->first();
        }

        if (! $assignment) {
            throw ValidationException::withMessages([
                'subject_id' => 'Anda tidak memiliki penugasan mengajar untuk mata pelajaran dan kelas tersebut.',
            ]);
        }

        return $assignment;
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function syncAssessment(
        ?Assessment $assessment,
        TeachingAssignment $assignment,
        array $validated
    ): Assessment {
        $attributes = [
            'teaching_assignment_id' => $assignment->id,
            'title' => $validated['title'],
            'type' => $validated['assessment_type'],
            'description' => $validated['description'] ?? null,
            'max_score' => 100,
            'weight' => 1,
            'assessment_date' => now()->toDateString(),
            'is_published' => $validated['is_published'] ?? false,
        ];

        if ($assessment) {
            $assessment->update($attributes);

            return $assessment;
        }

        return Assessment::create($attributes);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateQuiz(Request $request): array
    {
        $validated = $request->validate([
            'teaching_assignment_id' => ['nullable', 'integer', 'exists:teaching_assignments,id'],
            'meeting_id' => ['nullable', 'integer', 'exists:meetings,id'],
            'subject_id' => ['required_without:teaching_assignment_id', 'integer', 'exists:subjects,id'],
            'school_class_id' => ['required_without:teaching_assignment_id', 'integer', 'exists:school_classes,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'type_label' => ['required', 'string', 'max:50'],
            'duration_minutes' => ['nullable', 'integer', 'min:1', 'max:600'],
            'passing_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'start_at' => ['nullable', 'date'],
            'end_at' => ['nullable', 'date', 'after_or_equal:start_at'],
            'shuffle_questions' => ['boolean'],
            'show_result_immediately' => ['boolean'],
            'is_published' => ['boolean'],
        ]);

        $key = strtolower(trim($validated['type_label']));
        [$type, $assessmentType] = self::TYPE_MAP[$key] ?? ['quiz', 'assignment'];

        $validated['type'] = $type;
        $validated['assessment_type'] = $assessmentType;

        return $validated;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function validateQuestions(Request $request): array
    {
        $validated = $request->validate([
            'questions' => ['nullable', 'array'],
            'questions.*.question' => ['required', 'string'],
            'questions.*.question_type' => ['required', 'in:multiple_choice,true_false,essay'],
            'questions.*.score' => ['nullable', 'numeric', 'min:0.01', 'max:100'],
            'questions.*.options' => ['nullable', 'array'],
            'questions.*.options.*.option_text' => ['required', 'string'],
            'questions.*.options.*.is_correct' => ['nullable', 'boolean'],
        ]);

        foreach ($validated['questions'] ?? [] as $index => $question) {
            if ($question['question_type'] === 'essay') {
                continue;
            }

            $options = $question['options'] ?? [];
            $correct = collect($options)->where('is_correct', true)->count();

            if (count($options) < 2) {
                throw ValidationException::withMessages([
                    "questions.$index.options" => 'Soal pilihan ganda minimal memiliki 2 opsi jawaban.',
                ]);
            }

            if ($correct !== 1) {
                throw ValidationException::withMessages([
                    "questions.$index.options" => 'Pilih tepat satu jawaban benar pada soal pilihan ganda.',
                ]);
            }
        }

        return $validated['questions'] ?? [];
    }

    /**
     * @param  array<string, mixed>  $question
     */
    private function createQuestion(Quiz $quiz, array $question, int $order): void
    {
        $created = $quiz->questions()->create([
            'question' => $question['question'],
            'question_type' => $question['question_type'],
            'score' => $question['score'] ?? 1,
            'order_number' => $order,
        ]);

        if ($question['question_type'] === 'essay') {
            return;
        }

        foreach ($question['options'] ?? [] as $optionIndex => $option) {
            $created->options()->create([
                'option_text' => $option['option_text'],
                'is_correct' => (bool) ($option['is_correct'] ?? false),
                'order_number' => $optionIndex + 1,
            ]);
        }
    }

    private function syncAttemptToGrade(
        QuizAttempt $attempt,
        ?int $gradedBy,
        bool $force = false
    ): void {
        $quiz = $attempt->quiz;

        if (! $quiz?->assessment_id) {
            return;
        }

        $grade = Grade::firstOrNew([
            'assessment_id' => $quiz->assessment_id,
            'student_id' => $attempt->student_id,
        ]);

        if ($grade->exists && $grade->graded_by !== null && ! $force) {
            return;
        }

        $grade->score = $attempt->score;
        $grade->graded_by = $gradedBy;
        $grade->graded_at = now();
        $grade->save();
    }

    /**
     * @return array<string, mixed>
     */
    private function mapQuizForTeacher(Quiz $quiz): array
    {
        $questions = $quiz->questions->sortBy('order_number')->values();

        return [
            'id' => $quiz->id,
            'teaching_assignment_id' => $quiz->teaching_assignment_id,
            'title' => $quiz->title,
            'description' => $quiz->description,
            'type' => $quiz->type,
            'type_label' => $quiz->type_label ?? ucfirst($quiz->type),
            'duration' => $quiz->duration_minutes,
            'passing_score' => $quiz->passing_score !== null
                ? (float) $quiz->passing_score
                : null,
            'start_time' => $quiz->start_at?->toIso8601String(),
            'end_time' => $quiz->end_at?->toIso8601String(),
            'show_result_immediately' => (bool) $quiz->show_result_immediately,
            'status' => $quiz->is_published ? 'Terbit' : 'Draft',
            'subject' => $quiz->teachingAssignment?->subject
                ? [
                    'id' => $quiz->teachingAssignment->subject->id,
                    'name' => $quiz->teachingAssignment->subject->name,
                ]
                : null,
            'school_class' => $quiz->teachingAssignment?->schoolClass
                ? [
                    'id' => $quiz->teachingAssignment->schoolClass->id,
                    'name' => $quiz->teachingAssignment->schoolClass->name,
                ]
                : null,
            'rombel' => $quiz->teachingAssignment?->schoolClass?->name,
            'questions' => $questions->map(fn ($question) => [
                'id' => $question->id,
                'type' => $question->question_type === 'essay' ? 'essay' : 'mcq',
                'question_text' => $question->question,
                'points' => (float) $question->score,
                'order_number' => $question->order_number,
                'options' => $question->options
                    ->sortBy('order_number')
                    ->values()
                    ->map(fn ($option) => [
                        'id' => $option->id,
                        'option_text' => $option->option_text,
                        'is_correct' => (bool) $option->is_correct,
                    ]),
            ]),
            'submissions' => $quiz->attempts->map(fn (QuizAttempt $attempt) => [
                'id' => $attempt->id,
                'score' => $attempt->score !== null ? (float) $attempt->score : null,
                'status' => $attempt->status,
                'is_graded' => $attempt->status === 'graded',
                'submitted_at' => $attempt->submitted_at?->toIso8601String(),
                'student' => [
                    'id' => $attempt->student?->id,
                    'nisn' => $attempt->student?->nisn,
                    'user' => ['name' => $attempt->student?->user?->name ?? 'Siswa'],
                ],
                'answers' => $attempt->answers->map(fn (QuizAnswer $answer) => [
                    'id' => $answer->id,
                    'quiz_question_id' => $answer->quiz_question_id,
                    'quiz_option_id' => $answer->quiz_option_id,
                    'essay_answer' => $answer->answer_text,
                    'score' => $answer->score !== null ? (float) $answer->score : null,
                    'is_correct' => $answer->is_correct,
                    'feedback' => $answer->feedback,
                ])->values(),
            ])->values(),
            'submissions_count' => $quiz->attempts->count(),
        ];
    }
}

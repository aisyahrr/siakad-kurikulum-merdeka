<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DossierSiswaController extends Controller
{
    public function index(Request $request): Response
    {
        $teacher = $request->user()?->teacher;

        abort_unless($teacher, 403, 'Akun guru tidak ditemukan.');

        $academicYear = AcademicYear::where('is_active', true)->first();

        abort_unless($academicYear, 404, 'Tahun ajaran aktif belum tersedia.');

        $assignment = $teacher->homeroomAssignments()
            ->with('schoolClass')
            ->where('academic_year_id', $academicYear->id)
            ->first();

        abort_unless($assignment, 403, 'Anda belum memiliki kelas binaan.');

        $schoolClass = $assignment->schoolClass;

        $students = Student::query()
            ->with([
                'user:id,name,email',
                'parents' => function ($query) {
                    $query->with('user:id,name,email');
                },
            ])
            ->whereHas('classStudents', function ($query) use ($schoolClass, $academicYear) {
                $query->where('school_class_id', $schoolClass->id)
                    ->where('academic_year_id', $academicYear->id)
                    ->whereNull('ended_at');
            })
            ->get();

        $studentIds = $students->pluck('id');

        // Ambil nilai siswa melalui assessment dan teaching assignment.
        $grades = DB::table('grades')
            ->join('assessments', 'assessments.id', '=', 'grades.assessment_id')
            ->join(
                'teaching_assignments',
                'teaching_assignments.id',
                '=',
                'assessments.teaching_assignment_id'
            )
            ->join('subjects', 'subjects.id', '=', 'teaching_assignments.subject_id')
            ->leftJoin('teachers', 'teachers.id', '=', 'teaching_assignments.teacher_id')
            ->leftJoin('users', 'users.id', '=', 'teachers.user_id')
            ->whereIn('grades.student_id', $studentIds)
            ->where('teaching_assignments.school_class_id', $schoolClass->id)
            ->where('assessments.is_published', true)
            ->select([
                'grades.id',
                'grades.student_id',
                'grades.score',
                'assessments.type',
                'subjects.name as subject_name',
                'users.name as teacher_name',
            ])
            ->get()
            ->groupBy('student_id');

        // Ambil presensi berdasarkan tabel student_attendances.
        $attendanceTable = 'student_attendances';

        $attendanceRows = collect();

        if (DB::getSchemaBuilder()->hasTable($attendanceTable)) {
            $attendanceRows = DB::table($attendanceTable)
                ->join(
                    'attendance_sessions',
                    'attendance_sessions.id',
                    '=',
                    'student_attendances.attendance_session_id'
                )
                ->join(
                    'teaching_assignments',
                    'teaching_assignments.id',
                    '=',
                    'attendance_sessions.teaching_assignment_id'
                )
                ->whereIn('student_attendances.student_id', $studentIds)
                ->where('teaching_assignments.school_class_id', $schoolClass->id)
                ->select([
                    'student_attendances.student_id',
                    'student_attendances.status',
                ])
                ->get()
                ->groupBy('student_id');
        }

        $studentData = $students->map(function ($student) use ($grades, $attendanceRows) {
            $studentGrades = $grades->get($student->id, collect());

            $subjectGrades = $studentGrades
                ->groupBy('subject_name')
                ->map(function ($items, $subjectName) {
                    $formatif = $items->filter(
                        fn($item) => strtolower($item->type) === 'formatif'
                    );

                    $sts = $items->filter(
                        fn($item) => strtolower($item->type) === 'sts'
                    );

                    $sas = $items->filter(
                        fn($item) => strtolower($item->type) === 'sas'
                    );

                    $average = fn($collection) => $collection->isEmpty()
                        ? 0
                        : round($collection->avg('score'), 2);

                    $formatifScore = $average($formatif);
                    $stsScore = $average($sts);
                    $sasScore = $average($sas);

                    $available = collect([
                        $formatifScore,
                        $stsScore,
                        $sasScore,
                    ])->filter(fn($value) => $value > 0);

                    return [
                        'subjectName' => $subjectName,
                        'teacherName' => $items->first()->teacher_name ?? '-',
                        'formatif' => $formatifScore,
                        'sts' => $stsScore,
                        'sas' => $sasScore,
                        'finalScore' => $available->isEmpty()
                            ? 0
                            : round($available->avg(), 2),
                    ];
                })
                ->values();

            $attendance = $attendanceRows->get($student->id, collect());

            $statusCounts = [
                'hadir' => $attendance->filter(fn($row) => in_array(strtolower($row->status), ['present', 'hadir', 'late']))->count(),
                'izin' => $attendance->filter(fn($row) => in_array(strtolower($row->status), ['permission', 'izin']))->count(),
                'sakit' => $attendance->filter(fn($row) => in_array(strtolower($row->status), ['sick', 'sakit']))->count(),
                'alpa' => $attendance->filter(fn($row) => in_array(strtolower($row->status), ['absent', 'alpa']))->count(),
            ];

            $totalAttendance = array_sum($statusCounts);

            $primaryParent = $student->parents->firstWhere('pivot.is_primary', true)
                ?? $student->parents->first();

            return [
                'id' => (string) $student->id,
                'name' => $student->user?->name ?? '-',
                'nisn' => $student->nisn ?? '-',
                'gender' => $student->gender,
                'avatarLetter' => strtoupper(substr($student->user?->name ?? 'S', 0, 1)),
                'attendance' => [
                    ...$statusCounts,
                    'rate' => $totalAttendance > 0
                        ? round(($statusCounts['hadir'] / $totalAttendance) * 100, 1)
                        : 0,
                ],
                'parent' => [
                    'name' => $primaryParent?->user?->name ?? '-',
                    'relation' => $primaryParent?->pivot?->relationship ?? '-',
                    'phone' => $primaryParent?->phone ?? '',
                    'address' => $primaryParent?->address ?? '',
                ],
                'grades' => $subjectGrades,
                'overallAverage' => $subjectGrades->isEmpty()
                    ? 0
                    : round($subjectGrades->avg('finalScore'), 1),
            ];
        });

        // Ranking berdasarkan rata-rata nilai akhir.
        $ranked = $studentData
            ->sortByDesc('overallAverage')
            ->values()
            ->map(function ($student, $index) {
                $student['rank'] = $index + 1;
                $student['status'] = $student['attendance']['rate'] < 80
                    ? 'Perhatian Khusus'
                    : 'Aman';

                foreach ($student['grades'] as &$grade) {
                    $grade['kktpPassed'] = $grade['finalScore'] >= 70;
                }

                return $student;
            });

        return Inertia::render('wali-kelas/DossierSiswaPage', [
            'students' => $ranked,
            'classInfo' => [
                'id' => $schoolClass->id,
                'name' => $schoolClass->name,
            ],
        ]);
    }
}

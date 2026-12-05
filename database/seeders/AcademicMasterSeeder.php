<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\Announcement;
use App\Models\Assessment;
use App\Models\AttendanceSession;
use App\Models\Bimbingan;
use App\Models\ClassStudent;
use App\Models\DigitalLibrary;
use App\Models\Grade;
use App\Models\HomeroomAssignment;
use App\Models\LeaveRequest;
use App\Models\Material;
use App\Models\Meeting;
use App\Models\ParentModel;
use App\Models\Payment;
use App\Models\PaymentType;
use App\Models\Quiz;
use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use App\Models\ReportCard;
use App\Models\ReportCardDetail;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentBill;
use App\Models\StudentParent;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherAttendance;
use App\Models\TeachingAssignment;
use App\Models\User;
use Illuminate\Database\Seeder;

class AcademicMasterSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Tahun ajaran aktif + semester.
        $activeYear = AcademicYear::firstOrCreate(
            ['name' => '2024/2025'],
            [
                'start_date' => '2024-07-01',
                'end_date' => '2025-06-30',
                'is_active' => true,
            ]
        );

        $inactiveYear = AcademicYear::firstOrCreate(
            ['name' => '2025/2026'],
            [
                'start_date' => '2025-07-01',
                'end_date' => '2026-06-30',
                'is_active' => false,
            ]
        );

        $activeSemester = Semester::firstOrCreate(
            ['academic_year_id' => $activeYear->id, 'name' => 'Ganjil'],
            [
                'start_date' => '2024-07-01',
                'end_date' => '2024-12-31',
                'is_active' => true,
            ]
        );

        Semester::firstOrCreate(
            ['academic_year_id' => $activeYear->id, 'name' => 'Genap'],
            [
                'start_date' => '2025-01-01',
                'end_date' => '2025-06-30',
                'is_active' => false,
            ]
        );

        Semester::firstOrCreate(
            ['academic_year_id' => $inactiveYear->id, 'name' => 'Ganjil'],
            [
                'start_date' => '2025-07-01',
                'end_date' => '2025-12-31',
                'is_active' => false,
            ]
        );

        // 2. Mata pelajaran.
        $subjects = [
            ['code' => 'MAT-P', 'name' => 'Matematika Peminatan', 'category' => 'Pilihan MIPA', 'hours_per_week' => 4, 'kktp' => 70],
            ['code' => 'MAT-W', 'name' => 'Matematika Wajib', 'category' => 'Wajib', 'hours_per_week' => 3, 'kktp' => 70],
            ['code' => 'FIS-L', 'name' => 'Fisika Lanjutan', 'category' => 'Pilihan MIPA', 'hours_per_week' => 4, 'kktp' => 70],
            ['code' => 'BIO-S', 'name' => 'Biologi Sel', 'category' => 'Pilihan MIPA', 'hours_per_week' => 4, 'kktp' => 70],
            ['code' => 'KIM-O', 'name' => 'Kimia Organik', 'category' => 'Pilihan MIPA', 'hours_per_week' => 4, 'kktp' => 70],
            ['code' => 'BIND-1', 'name' => 'Bahasa Indonesia', 'category' => 'Wajib', 'hours_per_week' => 3, 'kktp' => 70],
            ['code' => 'BING-1', 'name' => 'Bahasa Inggris', 'category' => 'Wajib', 'hours_per_week' => 3, 'kktp' => 70],
            ['code' => 'INF-1', 'name' => 'Informatika', 'category' => 'Muatan Lokal', 'hours_per_week' => 3, 'kktp' => 70],
        ];

        foreach ($subjects as $subject) {
            Subject::firstOrCreate(
                ['code' => $subject['code']],
                [...$subject, 'is_active' => true]
            );
        }

        $matP = Subject::where('code', 'MAT-P')->first();
        $fisL = Subject::where('code', 'FIS-L')->first();

        // 3. Guru & profil guru.
        $guruUser = User::where('email', 'guru@siakad.test')->first();
        $waliUser = User::where('email', 'walikelas@siakad.test')->first();
        $adminUser = User::where('email', 'admin@siakad.test')->first();
        $siswaUser = User::where('email', 'siswa@siakad.test')->first();
        $ortuUser = User::where('email', 'orangtua@siakad.test')->first();

        $guruTeacher = $guruUser ? Teacher::firstOrCreate(
            ['user_id' => $guruUser->id],
            [
                'nip' => '198507152010011005',
                'nidn' => '0415078501',
                'gender' => 'L',
                'phone' => '081234567890',
                'main_subject' => 'Matematika Peminatan',
                'teaching_hours' => 24,
                'employment_status' => 'PNS',
            ]
        ) : null;

        $waliTeacher = $waliUser ? Teacher::firstOrCreate(
            ['user_id' => $waliUser->id],
            [
                'nip' => '198203202008012004',
                'nidn' => '0420038202',
                'gender' => 'P',
                'phone' => '081298765432',
                'main_subject' => 'Fisika Lanjutan',
                'teaching_hours' => 24,
                'employment_status' => 'PNS',
            ]
        ) : null;

        // 4. Kelas.
        $kelas12 = SchoolClass::firstOrCreate(
            ['name' => 'XII MIPA 1', 'grade_level' => 'XII'],
            [
                'wali_kelas_id' => $waliTeacher?->id,
                'peminatan' => 'Matematika & Sains',
                'capacity' => 36,
                'is_active' => true,
            ]
        );

        $kelas12->update(['wali_kelas_id' => $waliTeacher?->id]);

        SchoolClass::firstOrCreate(
            ['name' => 'XI MIPA 2', 'grade_level' => 'XI'],
            [
                'peminatan' => 'Matematika & Sains',
                'capacity' => 36,
                'is_active' => true,
            ]
        );

        SchoolClass::firstOrCreate(
            ['name' => 'X-A', 'grade_level' => 'X'],
            [
                'peminatan' => 'Umum Terintegrasi',
                'capacity' => 36,
                'is_active' => true,
            ]
        );

        // 5. Orang tua & siswa.
        $parent = $ortuUser ? ParentModel::firstOrCreate(
            ['user_id' => $ortuUser->id],
            [
                'nik' => '3171010101800001',
                'occupation' => 'Karyawan Swasta',
                'phone' => '081298765432',
                'address' => 'Jl. Merdeka No. 45, Jakarta',
            ]
        ) : null;

        $student = $siswaUser ? Student::firstOrCreate(
            ['user_id' => $siswaUser->id],
            [
                'parent_user_id' => $ortuUser?->id,
                'nisn' => '0046928172',
                'nis' => '20240123',
                'gender' => 'P',
                'birth_place' => 'Jakarta',
                'birth_date' => '2007-05-14',
                'phone' => '082111223344',
                'address' => 'Jl. Merdeka No. 45, Jakarta',
                'entry_year' => '2024',
                'admission_date' => '2024-07-15',
                'status' => 'Aktif',
            ]
        ) : null;

        if ($student) {
            $student->update([
                'parent_user_id' => $ortuUser?->id,
                'status' => 'Aktif',
            ]);

            if ($parent) {
                StudentParent::firstOrCreate(
                    ['student_id' => $student->id, 'parent_id' => $parent->id],
                    ['relationship' => 'ibu', 'is_primary' => true]
                );
            }

            ClassStudent::firstOrCreate(
                [
                    'student_id' => $student->id,
                    'academic_year_id' => $activeYear->id,
                ],
                [
                    'school_class_id' => $kelas12->id,
                    'enrolled_at' => '2024-07-15',
                    'ended_at' => null,
                ]
            );
        }

        // 6. Penugasan wali kelas.
        $homeroom = $waliTeacher ? HomeroomAssignment::firstOrCreate(
            [
                'teacher_id' => $waliTeacher->id,
                'academic_year_id' => $activeYear->id,
            ],
            [
                'school_class_id' => $kelas12->id,
                'assigned_at' => '2024-07-01',
                'ended_at' => null,
            ]
        ) : null;

        // 7. Penugasan mengajar + jadwal.
        $guruAssignment = $guruTeacher ? TeachingAssignment::firstOrCreate(
            [
                'teacher_id' => $guruTeacher->id,
                'school_class_id' => $kelas12->id,
                'subject_id' => $matP?->id,
                'semester_id' => $activeSemester->id,
            ],
            [
                'weekly_hours' => 4,
                'description' => 'Matematika Peminatan untuk XII MIPA 1',
            ]
        ) : null;

        $waliAssignment = $waliTeacher ? TeachingAssignment::firstOrCreate(
            [
                'teacher_id' => $waliTeacher->id,
                'school_class_id' => $kelas12->id,
                'subject_id' => $fisL?->id,
                'semester_id' => $activeSemester->id,
            ],
            [
                'weekly_hours' => 4,
                'description' => 'Fisika Lanjutan untuk XII MIPA 1',
            ]
        ) : null;

        if ($guruAssignment) {
            Schedule::firstOrCreate(
                [
                    'teaching_assignment_id' => $guruAssignment->id,
                    'day' => 'Senin',
                ],
                [
                    'start_time' => '07:30:00',
                    'end_time' => '09:00:00',
                    'room' => 'Ruang Lab Komputer 2',
                    'topic' => 'Kalkulus Integral & Diferensial Multivariabel',
                ]
            );
        }

        if ($waliAssignment) {
            Schedule::firstOrCreate(
                [
                    'teaching_assignment_id' => $waliAssignment->id,
                    'day' => 'Selasa',
                ],
                [
                    'start_time' => '09:15:00',
                    'end_time' => '10:45:00',
                    'room' => 'Lab Fisika',
                    'topic' => 'Kinematika & Dinamika Partikel',
                ]
            );
        }

        $meeting = $guruAssignment ? Meeting::firstOrCreate(
            [
                'teaching_assignment_id' => $guruAssignment->id,
                'meeting_number' => 1,
            ],
            [
                'meeting_date' => now()->toDateString(),
                'topic' => 'Pengenalan Kalkulus Lanjutan',
                'title' => 'Pengenalan Kalkulus Lanjutan',
                'description' => 'Konsep dasar turunan fungsi aljabar dan trigonometri.',
                'teacher_notes' => 'Fokus pada aturan rantai.',
                'status' => 'completed',
            ]
        ) : null;

        // 8. Presensi siswa.
        $attendanceSession = $guruAssignment ? AttendanceSession::firstOrCreate(
            [
                'teaching_assignment_id' => $guruAssignment->id,
                'attendance_date' => now()->toDateString(),
            ],
            [
                'start_time' => '07:30:00',
                'topic' => 'Pertemuan 1',
                'status' => 'open',
                'created_by' => $guruUser?->id,
            ]
        ) : null;

        if ($attendanceSession && $student) {
            StudentAttendance::firstOrCreate(
                [
                    'attendance_session_id' => $attendanceSession->id,
                    'student_id' => $student->id,
                ],
                [
                    'status' => 'present',
                    'notes' => 'Hadir tepat waktu',
                    'recorded_by' => $guruUser?->id,
                ]
            );
        }

        // 9. Asesmen & nilai.
        $assessmentScores = [
            ['title' => 'Tugas Formatif 1', 'type' => 'assignment', 'score' => 90, 'weight' => 40],
            ['title' => 'Sumatif Tengah Semester', 'type' => 'midterm', 'score' => 80, 'weight' => 30],
            ['title' => 'Sumatif Akhir Semester', 'type' => 'final', 'score' => 90, 'weight' => 30],
        ];

        $assessments = [];

        if ($guruAssignment) {
            foreach ($assessmentScores as $index => $item) {
                $assessments[$item['type']] = Assessment::firstOrCreate(
                    [
                        'teaching_assignment_id' => $guruAssignment->id,
                        'title' => $item['title'],
                    ],
                    [
                        'type' => $item['type'],
                        'description' => 'Asesmen '.$item['title'],
                        'max_score' => 100,
                        'weight' => $item['weight'],
                        'assessment_date' => now()->subDays(10 * ($index + 1))->toDateString(),
                        'is_published' => true,
                    ]
                );

                if ($student) {
                    Grade::firstOrCreate(
                        [
                            'assessment_id' => $assessments[$item['type']]->id,
                            'student_id' => $student->id,
                        ],
                        [
                            'score' => $item['score'],
                            'graded_by' => $guruUser?->id,
                            'graded_at' => now(),
                        ]
                    );
                }
            }
        }

        // 10. Rapor & rincian nilai.
        if ($student && $activeSemester) {
            $reportCard = ReportCard::firstOrCreate(
                [
                    'student_id' => $student->id,
                    'semester_id' => $activeSemester->id,
                ],
                [
                    'homeroom_assignment_id' => $homeroom?->id,
                    'attendance_present' => 95,
                    'teacher_notes' => 'Pertahankan prestasi akademik yang sangat membanggakan.',
                    'status' => 'published',
                    'published_at' => now(),
                    'academic_year_id' => $activeYear->id,
                    'school_class_id' => $kelas12->id,
                    'homeroom_teacher_id' => $waliTeacher?->id,
                    'gpa' => 90,
                    'rank' => 1,
                    'notes' => 'Pertahankan prestasi akademik yang sangat membanggakan.',
                    'sick_count' => 0,
                    'permission_count' => 1,
                    'absent_count' => 0,
                ]
            );

            if ($guruAssignment) {
                ReportCardDetail::firstOrCreate(
                    [
                        'report_card_id' => $reportCard->id,
                        'teaching_assignment_id' => $guruAssignment->id,
                    ],
                    [
                        'final_score' => 87,
                        'grade' => 'B',
                        'description' => 'Memahami konsep turunan dan integral dengan baik.',
                    ]
                );
            }
        }

        // 11. Bimbingan konseling.
        if ($waliTeacher && $student) {
            Bimbingan::firstOrCreate(
                [
                    'teacher_id' => $waliTeacher->id,
                    'student_id' => $student->id,
                    'school_class_id' => $kelas12->id,
                ],
                [
                    'category' => 'Akademik',
                    'date' => now()->subDays(5)->toDateString(),
                    'issue' => 'Konsultasi persiapan pemilihan program studi perguruan tinggi.',
                    'action_plan' => 'Penyusunan portofolio capaian prestasi dan pemetaan nilai rapor.',
                    'parent_contacted' => true,
                    'status' => 'Dalam Pemantauan',
                ]
            );
        }

        // 12. Keuangan: tagihan & pembayaran.
        if ($student) {
            $paymentType = PaymentType::firstOrCreate(
                ['name' => 'SPP'],
                ['description' => 'Sumbangan Pembinaan Pendidikan', 'is_recurring' => true, 'is_active' => true]
            );

            $octoberBill = StudentBill::firstOrCreate(
                ['bill_number' => 'BILL-SPP-2026-10'],
                [
                    'student_id' => $student->id,
                    'payment_type_id' => $paymentType->id,
                    'description' => 'SPP Bulan Oktober 2026',
                    'amount' => 450000,
                    'paid_amount' => 450000,
                    'billing_date' => now()->subDays(40)->toDateString(),
                    'due_date' => now()->subDays(10)->toDateString(),
                    'status' => 'paid',
                ]
            );

            Payment::firstOrCreate(
                ['transaction_number' => 'PAY-SPP-2026-10'],
                [
                    'student_bill_id' => $octoberBill->id,
                    'paid_by' => $ortuUser?->id,
                    'amount' => 450000,
                    'payment_method' => 'bank_transfer',
                    'status' => 'verified',
                    'paid_at' => now()->subDays(12),
                    'verified_at' => now()->subDays(12),
                    'verified_by' => $adminUser?->id,
                    'student_id' => $student->id,
                    'title' => 'SPP Bulan Oktober 2026',
                    'due_date' => now()->subDays(10)->toDateString(),
                    'paid_date' => now()->subDays(12)->toDateString(),
                ]
            );

            $novemberBill = StudentBill::firstOrCreate(
                ['bill_number' => 'BILL-SPP-2026-11'],
                [
                    'student_id' => $student->id,
                    'payment_type_id' => $paymentType->id,
                    'description' => 'SPP Bulan November 2026',
                    'amount' => 450000,
                    'paid_amount' => 0,
                    'billing_date' => now()->subDays(10)->toDateString(),
                    'due_date' => now()->addDays(15)->toDateString(),
                    'status' => 'unpaid',
                ]
            );

            Payment::firstOrCreate(
                ['transaction_number' => 'PAY-SPP-2026-11'],
                [
                    'student_bill_id' => $novemberBill->id,
                    'amount' => 450000,
                    'payment_method' => 'cash',
                    'status' => 'pending',
                    'student_id' => $student->id,
                    'title' => 'SPP Bulan November 2026',
                    'due_date' => now()->addDays(15)->toDateString(),
                ]
            );
        }

        // 13. Pengumuman.
        if ($adminUser) {
            Announcement::firstOrCreate(
                ['title' => 'Jadwal & Panduan Pelaksanaan Ujian Akhir Semester (SAS)'],
                [
                    'created_by' => $adminUser->id,
                    'author_id' => $adminUser->id,
                    'content' => 'Diberitahukan kepada seluruh peserta didik bahwa Sumatif Akhir Semester akan dilaksanakan mulai 25 November berbasis CBT.',
                    'priority' => 'important',
                    'target_role' => 'all',
                    'category' => 'Ujian & Penilaian',
                    'reference_code' => 'SURAT EDARAN NO. 412/SMAN1/AKAD/2026',
                    'badge_text' => '! PENTING • SAS',
                    'is_pinned' => true,
                    'is_active' => true,
                    'is_published' => true,
                    'published_at' => now()->subDays(2),
                ]
            );
        }

        if ($waliUser) {
            Announcement::firstOrCreate(
                ['title' => 'Undangan Rapat Evaluasi Capaian Belajar Tengah Semester (STS)'],
                [
                    'created_by' => $waliUser->id,
                    'author_id' => $waliUser->id,
                    'school_class_id' => $kelas12->id,
                    'content' => 'Yth. Bapak/Ibu Orang Tua/Wali Murid kelas XII MIPA 1, kami mengundang kehadiran Bapak/Ibu pada rapat koordinasi capaian KKTP.',
                    'priority' => 'important',
                    'target_role' => 'orang-tua',
                    'category' => 'Akademik',
                    'reference_code' => 'RAPAT-ORTU-XII-MIPA1',
                    'badge_text' => 'PERTEMUAN ORTU',
                    'is_pinned' => true,
                    'is_active' => true,
                    'is_published' => true,
                    'published_at' => now()->subDays(1),
                ]
            );

            Announcement::firstOrCreate(
                ['title' => 'Sosialisasi SNBP & Pendampingan PDSS Siswa Eligible'],
                [
                    'created_by' => $waliUser->id,
                    'author_id' => $waliUser->id,
                    'school_class_id' => $kelas12->id,
                    'content' => 'Siswa kelas XII dengan kriteria eligible diwajibkan mengikuti asistensi pendaftaran portal SNBP.',
                    'priority' => 'normal',
                    'target_role' => 'siswa',
                    'category' => 'Kegiatan Siswa',
                    'reference_code' => 'BK-SNBP-2026',
                    'badge_text' => 'PRESTASI & BEASISWA',
                    'is_pinned' => false,
                    'is_active' => true,
                    'is_published' => true,
                    'published_at' => now()->subDays(3),
                ]
            );
        }

        // 14. Materi pembelajaran.
        if ($guruAssignment && $guruUser) {
            Material::firstOrCreate(
                [
                    'teaching_assignment_id' => $guruAssignment->id,
                    'title' => 'Modul Kalkulus Lanjutan',
                ],
                [
                    'meeting_id' => $meeting?->id,
                    'created_by' => $guruUser->id,
                    'subject_id' => $matP?->id,
                    'school_class_id' => $kelas12->id,
                    'description' => 'Ringkasan materi turunan dan integral.',
                    'content' => 'Turunan fungsi aljabar, aturan rantai, dan integral tentu.',
                    'link' => 'https://contoh.siakad.test/modul-kalkulus',
                    'type' => 'Modul',
                    'semester' => 'Ganjil',
                    'status' => 'Terbit',
                    'published_at' => now()->subDays(5),
                ]
            );
        }

        // 15. Kuis online + percobaan siswa.
        if ($guruAssignment && $guruUser) {
            $quiz = Quiz::firstOrCreate(
                [
                    'teaching_assignment_id' => $guruAssignment->id,
                    'title' => 'Kuis Diferensial & Aturan Rantai',
                ],
                [
                    'created_by' => $guruUser->id,
                    'description' => 'Kuis formatif pilihan ganda dan uraian.',
                    'type' => 'quiz',
                    'type_label' => 'Formatif',
                    'duration_minutes' => 45,
                    'passing_score' => 70,
                    'start_at' => now()->subDays(1),
                    'end_at' => now()->addDays(3),
                    'is_published' => true,
                    'assessment_id' => $assessments['assignment']->id ?? null,
                ]
            );

            $question = QuizQuestion::firstOrCreate(
                [
                    'quiz_id' => $quiz->id,
                    'question' => 'Tentukan turunan pertama f(x) = (3x^2 + 5)^4 terhadap x!',
                ],
                [
                    'question_type' => 'multiple_choice',
                    'score' => 10,
                    'order_number' => 1,
                ]
            );

            $correctOption = QuizOption::firstOrCreate(
                [
                    'quiz_question_id' => $question->id,
                    'option_text' => '24x(3x^2 + 5)^3',
                ],
                ['is_correct' => true, 'order_number' => 1]
            );

            QuizOption::firstOrCreate(
                [
                    'quiz_question_id' => $question->id,
                    'option_text' => '12x(3x^2 + 5)^3',
                ],
                ['is_correct' => false, 'order_number' => 2]
            );

            $essay = QuizQuestion::firstOrCreate(
                [
                    'quiz_id' => $quiz->id,
                    'question' => 'Jelaskan langkah penyelesaian integral parsial!',
                ],
                [
                    'question_type' => 'essay',
                    'score' => 20,
                    'order_number' => 2,
                ]
            );

            if ($student) {
                $attempt = QuizAttempt::firstOrCreate(
                    [
                        'quiz_id' => $quiz->id,
                        'student_id' => $student->id,
                    ],
                    [
                        'started_at' => now()->subHours(2),
                        'submitted_at' => now()->subHours(1),
                        'score' => null,
                        'status' => 'submitted',
                    ]
                );

                QuizAnswer::firstOrCreate(
                    [
                        'quiz_attempt_id' => $attempt->id,
                        'quiz_question_id' => $question->id,
                    ],
                    [
                        'quiz_option_id' => $correctOption->id,
                        'answer_text' => null,
                        'score' => 10,
                        'is_correct' => true,
                    ]
                );

                QuizAnswer::firstOrCreate(
                    [
                        'quiz_attempt_id' => $attempt->id,
                        'quiz_question_id' => $essay->id,
                    ],
                    [
                        'quiz_option_id' => null,
                        'answer_text' => 'Gunakan rumus ∫u dv = uv − ∫v du dengan memilih u dan dv yang tepat.',
                        'score' => null,
                        'is_correct' => null,
                    ]
                );
            }
        }

        // 16. Perpustakaan digital.
        DigitalLibrary::firstOrCreate(
            ['title' => 'Buku Matematika Peminatan Kelas XII'],
            [
                'description' => 'Buku pegangan siswa Kurikulum Merdeka.',
                'author' => 'Kemendikbudristek',
                'publisher' => 'Pusat Kurikulum dan Perbukuan',
                'isbn' => '978-602-427-000-1',
                'category' => 'Buku Pelajaran',
                'file_path' => 'library/books/matematika-xii.pdf',
                'file_type' => 'pdf',
                'file_size' => 2048000,
                'is_active' => true,
                'uploaded_by' => $adminUser?->id,
            ]
        );

        // 17. Presensi guru (5 hari terakhir).
        $teacherStatuses = ['present', 'present', 'present', 'permission', 'sick'];

        foreach (Teacher::all() as $teacher) {
            foreach (range(4, 0) as $daysAgo) {
                TeacherAttendance::firstOrCreate(
                    [
                        'teacher_id' => $teacher->id,
                        'date' => now()->subDays($daysAgo)->toDateString(),
                    ],
                    [
                        'status' => $teacherStatuses[array_rand($teacherStatuses)],
                    ]
                );
            }
        }

        // 18. Pengajuan izin contoh.
        if ($student) {
            LeaveRequest::firstOrCreate(
                [
                    'student_id' => $student->id,
                    'start_date' => now()->addDays(2)->toDateString(),
                ],
                [
                    'requested_by' => $siswaUser?->id,
                    'category' => 'Sakit',
                    'end_date' => now()->addDays(2)->toDateString(),
                    'reason' => 'Demam dan memerlukan istirahat sesuai anjuran dokter.',
                    'status' => 'Menunggu',
                ]
            );
        }
    }
}

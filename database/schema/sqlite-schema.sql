CREATE TABLE IF NOT EXISTS "migrations"(
  "id" integer primary key autoincrement not null,
  "migration" varchar not null,
  "batch" integer not null
);
CREATE TABLE IF NOT EXISTS "users"(
  "id" integer primary key autoincrement not null,
  "name" varchar not null,
  "email" varchar not null,
  "email_verified_at" datetime,
  "password" varchar not null,
  "avatar" varchar,
  "is_active" tinyint(1) not null default '1',
  "remember_token" varchar,
  "created_at" datetime,
  "updated_at" datetime,
  "role" varchar
);
CREATE UNIQUE INDEX "users_email_unique" on "users"("email");
CREATE TABLE IF NOT EXISTS "academic_years"(
  "id" integer primary key autoincrement not null,
  "name" varchar not null,
  "start_date" date not null,
  "end_date" date not null,
  "is_active" tinyint(1) not null default '0',
  "created_at" datetime,
  "updated_at" datetime
);
CREATE UNIQUE INDEX "academic_years_name_unique" on "academic_years"("name");
CREATE TABLE IF NOT EXISTS "semesters"(
  "id" integer primary key autoincrement not null,
  "academic_year_id" integer not null,
  "name" varchar check("name" in('Ganjil', 'Genap')) not null,
  "start_date" date not null,
  "end_date" date not null,
  "is_active" tinyint(1) not null default '0',
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("academic_year_id") references "academic_years"("id") on delete cascade
);
CREATE UNIQUE INDEX "semesters_academic_year_id_name_unique" on "semesters"(
  "academic_year_id",
  "name"
);
CREATE TABLE IF NOT EXISTS "subjects"(
  "id" integer primary key autoincrement not null,
  "code" varchar not null,
  "name" varchar not null,
  "category" varchar,
  "description" text,
  "default_sks" integer not null default '2',
  "hours_per_week" integer not null default '2',
  "kktp" numeric not null default '70',
  "is_active" tinyint(1) not null default '1',
  "created_at" datetime,
  "updated_at" datetime
);
CREATE UNIQUE INDEX "subjects_code_unique" on "subjects"("code");
CREATE TABLE IF NOT EXISTS "teachers"(
  "id" integer primary key autoincrement not null,
  "user_id" integer not null,
  "nip" varchar,
  "nidn" varchar,
  "gender" varchar check("gender" in('L', 'P')),
  "phone" varchar,
  "birth_place" varchar,
  "birth_date" date,
  "address" text,
  "education_level" varchar,
  "main_subject" varchar,
  "teaching_hours" integer not null default '0',
  "employment_status" varchar,
  "join_date" date,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("user_id") references "users"("id") on delete cascade
);
CREATE UNIQUE INDEX "teachers_user_id_unique" on "teachers"("user_id");
CREATE UNIQUE INDEX "teachers_nip_unique" on "teachers"("nip");
CREATE UNIQUE INDEX "teachers_nidn_unique" on "teachers"("nidn");
CREATE TABLE IF NOT EXISTS "students"(
  "id" integer primary key autoincrement not null,
  "user_id" integer not null,
  "parent_user_id" integer,
  "nisn" varchar not null,
  "nis" varchar,
  "gender" varchar check("gender" in('L', 'P')),
  "birth_place" varchar,
  "birth_date" date,
  "phone" varchar,
  "address" text,
  "entry_year" varchar,
  "admission_date" date,
  "previous_school" varchar,
  "status" varchar check("status" in('Aktif', 'Lulus', 'Pindah', 'Nonaktif')) not null default 'Aktif',
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("user_id") references "users"("id") on delete cascade,
  foreign key("parent_user_id") references "users"("id") on delete set null
);
CREATE UNIQUE INDEX "students_user_id_unique" on "students"("user_id");
CREATE UNIQUE INDEX "students_nisn_unique" on "students"("nisn");
CREATE UNIQUE INDEX "students_nis_unique" on "students"("nis");
CREATE TABLE IF NOT EXISTS "parents"(
  "id" integer primary key autoincrement not null,
  "user_id" integer not null,
  "nik" varchar,
  "occupation" varchar,
  "phone" varchar,
  "address" text,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("user_id") references "users"("id") on delete cascade
);
CREATE UNIQUE INDEX "parents_user_id_unique" on "parents"("user_id");
CREATE UNIQUE INDEX "parents_nik_unique" on "parents"("nik");
CREATE TABLE IF NOT EXISTS "school_classes"(
  "id" integer primary key autoincrement not null,
  "name" varchar not null,
  "grade_level" varchar not null,
  "wali_kelas_id" integer,
  "peminatan" varchar,
  "room" varchar,
  "capacity" integer not null default '36',
  "is_active" tinyint(1) not null default '1',
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("wali_kelas_id") references "teachers"("id") on delete set null
);
CREATE UNIQUE INDEX "school_classes_name_grade_level_unique" on "school_classes"(
  "name",
  "grade_level"
);
CREATE TABLE IF NOT EXISTS "student_parents"(
  "id" integer primary key autoincrement not null,
  "student_id" integer not null,
  "parent_id" integer not null,
  "relationship" varchar check("relationship" in('ayah', 'ibu', 'wali', 'lainnya')) not null,
  "is_primary" tinyint(1) not null default '0',
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("student_id") references "students"("id") on delete cascade,
  foreign key("parent_id") references "parents"("id") on delete cascade
);
CREATE UNIQUE INDEX "student_parents_student_id_parent_id_unique" on "student_parents"(
  "student_id",
  "parent_id"
);
CREATE TABLE IF NOT EXISTS "class_students"(
  "id" integer primary key autoincrement not null,
  "school_class_id" integer not null,
  "student_id" integer not null,
  "academic_year_id" integer not null,
  "enrolled_at" date,
  "ended_at" date,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("school_class_id") references "school_classes"("id") on delete cascade,
  foreign key("student_id") references "students"("id") on delete cascade,
  foreign key("academic_year_id") references "academic_years"("id") on delete cascade
);
CREATE INDEX "class_students_school_class_id_academic_year_id_index" on "class_students"(
  "school_class_id",
  "academic_year_id"
);
CREATE TABLE IF NOT EXISTS "teaching_assignments"(
  "id" integer primary key autoincrement not null,
  "teacher_id" integer not null,
  "school_class_id" integer not null,
  "subject_id" integer not null,
  "semester_id" integer not null,
  "weekly_hours" integer not null default '2',
  "description" text,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("teacher_id") references "teachers"("id") on delete cascade,
  foreign key("school_class_id") references "school_classes"("id") on delete cascade,
  foreign key("subject_id") references "subjects"("id") on delete restrict,
  foreign key("semester_id") references "semesters"("id") on delete cascade
);
CREATE UNIQUE INDEX "teaching_class_subject_semester_unique" on "teaching_assignments"(
  "school_class_id",
  "subject_id",
  "semester_id"
);
CREATE INDEX "teaching_assignments_teacher_id_semester_id_index" on "teaching_assignments"(
  "teacher_id",
  "semester_id"
);
CREATE TABLE IF NOT EXISTS "homeroom_assignments"(
  "id" integer primary key autoincrement not null,
  "teacher_id" integer not null,
  "school_class_id" integer not null,
  "academic_year_id" integer not null,
  "assigned_at" date,
  "ended_at" date,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("teacher_id") references "teachers"("id") on delete restrict,
  foreign key("school_class_id") references "school_classes"("id") on delete cascade,
  foreign key("academic_year_id") references "academic_years"("id") on delete cascade
);
CREATE UNIQUE INDEX "homeroom_class_year_unique" on "homeroom_assignments"(
  "school_class_id",
  "academic_year_id"
);
CREATE UNIQUE INDEX "homeroom_teacher_year_unique" on "homeroom_assignments"(
  "teacher_id",
  "academic_year_id"
);
CREATE TABLE IF NOT EXISTS "schedules"(
  "id" integer primary key autoincrement not null,
  "teaching_assignment_id" integer not null,
  "day" varchar check("day" in('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu')) not null,
  "start_time" time not null,
  "end_time" time not null,
  "room" varchar,
  "topic" varchar,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("teaching_assignment_id") references "teaching_assignments"("id") on delete cascade
);
CREATE INDEX "schedules_day_start_time_index" on "schedules"(
  "day",
  "start_time"
);
CREATE TABLE IF NOT EXISTS "attendance_sessions"(
  "id" integer primary key autoincrement not null,
  "teaching_assignment_id" integer not null,
  "attendance_date" date not null,
  "start_time" time,
  "topic" varchar,
  "status" varchar check("status" in('open', 'closed')) not null default 'open',
  "created_by" integer,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("teaching_assignment_id") references "teaching_assignments"("id") on delete cascade,
  foreign key("created_by") references "users"("id") on delete set null
);
CREATE UNIQUE INDEX "attendance_assignment_date_unique" on "attendance_sessions"(
  "teaching_assignment_id",
  "attendance_date"
);
CREATE TABLE IF NOT EXISTS "student_attendances"(
  "id" integer primary key autoincrement not null,
  "attendance_session_id" integer not null,
  "student_id" integer not null,
  "status" varchar check("status" in('present', 'sick', 'permission', 'absent', 'late')) not null default 'present',
  "notes" text,
  "attachment" varchar,
  "recorded_by" integer,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("attendance_session_id") references "attendance_sessions"("id") on delete cascade,
  foreign key("student_id") references "students"("id") on delete cascade,
  foreign key("recorded_by") references "users"("id") on delete set null
);
CREATE UNIQUE INDEX "student_attendance_session_unique" on "student_attendances"(
  "attendance_session_id",
  "student_id"
);
CREATE INDEX "student_attendances_student_id_status_index" on "student_attendances"(
  "student_id",
  "status"
);
CREATE TABLE IF NOT EXISTS "assessments"(
  "id" integer primary key autoincrement not null,
  "teaching_assignment_id" integer not null,
  "title" varchar not null,
  "type" varchar check("type" in('assignment', 'quiz', 'midterm', 'final', 'project', 'practical')) not null,
  "description" text,
  "max_score" numeric not null default '100',
  "weight" numeric not null default '1',
  "assessment_date" date,
  "deadline" date,
  "is_published" tinyint(1) not null default '0',
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("teaching_assignment_id") references "teaching_assignments"("id") on delete cascade
);
CREATE INDEX "assessments_teaching_assignment_id_type_index" on "assessments"(
  "teaching_assignment_id",
  "type"
);
CREATE TABLE IF NOT EXISTS "grades"(
  "id" integer primary key autoincrement not null,
  "assessment_id" integer not null,
  "student_id" integer not null,
  "score" numeric,
  "feedback" text,
  "graded_by" integer,
  "graded_at" datetime,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("assessment_id") references "assessments"("id") on delete cascade,
  foreign key("student_id") references "students"("id") on delete cascade,
  foreign key("graded_by") references "users"("id") on delete set null
);
CREATE UNIQUE INDEX "grades_assessment_student_unique" on "grades"(
  "assessment_id",
  "student_id"
);
CREATE TABLE IF NOT EXISTS "report_cards"(
  "id" integer primary key autoincrement not null,
  "student_id" integer not null,
  "semester_id" integer not null,
  "homeroom_assignment_id" integer,
  "attendance_present" numeric,
  "teacher_notes" text,
  "status" varchar check("status" in('draft', 'published')) not null default 'draft',
  "published_at" datetime,
  "created_at" datetime,
  "updated_at" datetime,
  "academic_year_id" integer,
  "school_class_id" integer,
  "homeroom_teacher_id" integer,
  "gpa" numeric,
  "rank" integer,
  "notes" text,
  "sick_count" integer not null default '0',
  "permission_count" integer not null default '0',
  "absent_count" integer not null default '0',
  foreign key("student_id") references "students"("id") on delete cascade,
  foreign key("semester_id") references "semesters"("id") on delete restrict,
  foreign key("homeroom_assignment_id") references "homeroom_assignments"("id") on delete set null
);
CREATE UNIQUE INDEX "report_cards_student_semester_unique" on "report_cards"(
  "student_id",
  "semester_id"
);
CREATE TABLE IF NOT EXISTS "report_card_details"(
  "id" integer primary key autoincrement not null,
  "report_card_id" integer not null,
  "teaching_assignment_id" integer not null,
  "final_score" numeric,
  "grade" varchar,
  "description" text,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("report_card_id") references "report_cards"("id") on delete cascade,
  foreign key("teaching_assignment_id") references "teaching_assignments"("id") on delete restrict
);
CREATE UNIQUE INDEX "report_card_assignment_unique" on "report_card_details"(
  "report_card_id",
  "teaching_assignment_id"
);
CREATE TABLE IF NOT EXISTS "meetings"(
  "id" integer primary key autoincrement not null,
  "teaching_assignment_id" integer not null,
  "meeting_number" integer not null,
  "meeting_date" date not null,
  "topic" varchar not null,
  "description" text,
  "teacher_notes" text,
  "status" varchar check("status" in('planned', 'ongoing', 'completed', 'cancelled')) not null default 'planned',
  "created_at" datetime,
  "updated_at" datetime,
  "title" varchar,
  foreign key("teaching_assignment_id") references "teaching_assignments"("id") on delete cascade
);
CREATE UNIQUE INDEX "meetings_assignment_number_unique" on "meetings"(
  "teaching_assignment_id",
  "meeting_number"
);
CREATE TABLE IF NOT EXISTS "learning_materials"(
  "id" integer primary key autoincrement not null,
  "teaching_assignment_id" integer not null,
  "meeting_id" integer,
  "created_by" integer not null,
  "subject_id" integer,
  "school_class_id" integer,
  "title" varchar not null,
  "description" text,
  "content" text,
  "link" varchar,
  "file_path" varchar,
  "file_type" varchar,
  "file_size" integer,
  "type" varchar check("type" in('Modul', 'Dokumen', 'Video', 'Tautan')) not null default 'Modul',
  "semester" varchar check("semester" in('Ganjil', 'Genap')) not null default 'Ganjil',
  "status" varchar check("status" in('Draft', 'Terbit')) not null default 'Draft',
  "published_at" datetime,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("teaching_assignment_id") references "teaching_assignments"("id") on delete cascade,
  foreign key("meeting_id") references "meetings"("id") on delete set null,
  foreign key("created_by") references "users"("id") on delete cascade,
  foreign key("subject_id") references "subjects"("id") on delete set null,
  foreign key("school_class_id") references "school_classes"("id") on delete set null
);
CREATE TABLE IF NOT EXISTS "quizzes"(
  "id" integer primary key autoincrement not null,
  "teaching_assignment_id" integer not null,
  "created_by" integer not null,
  "title" varchar not null,
  "description" text,
  "type" varchar check("type" in('quiz', 'exam', 'practice')) not null default 'quiz',
  "duration_minutes" integer,
  "passing_score" numeric,
  "start_at" datetime,
  "end_at" datetime,
  "shuffle_questions" tinyint(1) not null default '0',
  "show_result_immediately" tinyint(1) not null default '0',
  "is_published" tinyint(1) not null default '0',
  "created_at" datetime,
  "updated_at" datetime,
  "assessment_id" integer,
  "type_label" varchar,
  foreign key("teaching_assignment_id") references "teaching_assignments"("id") on delete cascade,
  foreign key("created_by") references "users"("id") on delete cascade
);
CREATE TABLE IF NOT EXISTS "quiz_questions"(
  "id" integer primary key autoincrement not null,
  "quiz_id" integer not null,
  "question" text not null,
  "question_type" varchar check("question_type" in('multiple_choice', 'true_false', 'essay')) not null,
  "score" numeric not null default '1',
  "order_number" integer not null default '1',
  "image_path" varchar,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("quiz_id") references "quizzes"("id") on delete cascade
);
CREATE INDEX "quiz_questions_quiz_id_order_number_index" on "quiz_questions"(
  "quiz_id",
  "order_number"
);
CREATE TABLE IF NOT EXISTS "quiz_options"(
  "id" integer primary key autoincrement not null,
  "quiz_question_id" integer not null,
  "option_text" text not null,
  "is_correct" tinyint(1) not null default '0',
  "order_number" integer not null default '1',
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("quiz_question_id") references "quiz_questions"("id") on delete cascade
);
CREATE TABLE IF NOT EXISTS "quiz_attempts"(
  "id" integer primary key autoincrement not null,
  "quiz_id" integer not null,
  "student_id" integer not null,
  "started_at" datetime,
  "submitted_at" datetime,
  "score" numeric,
  "status" varchar check("status" in('in_progress', 'submitted', 'graded', 'expired')) not null default 'in_progress',
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("quiz_id") references "quizzes"("id") on delete cascade,
  foreign key("student_id") references "students"("id") on delete cascade
);
CREATE UNIQUE INDEX "quiz_attempts_quiz_student_unique" on "quiz_attempts"(
  "quiz_id",
  "student_id"
);
CREATE TABLE IF NOT EXISTS "quiz_answers"(
  "id" integer primary key autoincrement not null,
  "quiz_attempt_id" integer not null,
  "quiz_question_id" integer not null,
  "quiz_option_id" integer,
  "answer_text" text,
  "score" numeric,
  "is_correct" tinyint(1),
  "created_at" datetime,
  "updated_at" datetime,
  "feedback" text,
  foreign key("quiz_attempt_id") references "quiz_attempts"("id") on delete cascade,
  foreign key("quiz_question_id") references "quiz_questions"("id") on delete cascade,
  foreign key("quiz_option_id") references "quiz_options"("id") on delete set null
);
CREATE UNIQUE INDEX "quiz_answers_attempt_question_unique" on "quiz_answers"(
  "quiz_attempt_id",
  "quiz_question_id"
);
CREATE TABLE IF NOT EXISTS "announcements"(
  "id" integer primary key autoincrement not null,
  "created_by" integer not null,
  "title" varchar not null,
  "content" text not null,
  "priority" varchar check("priority" in('normal', 'important', 'urgent')) not null default 'normal',
  "published_at" datetime,
  "expires_at" datetime,
  "is_published" tinyint(1) not null default '0',
  "created_at" datetime,
  "updated_at" datetime,
  "author_id" integer,
  "school_class_id" integer,
  "category" varchar,
  "target_role" varchar not null default 'all',
  "badge_text" varchar,
  "reference_code" varchar,
  "is_pinned" tinyint(1) not null default '0',
  "is_active" tinyint(1) not null default '1',
  foreign key("created_by") references "users"("id") on delete cascade
);
CREATE TABLE IF NOT EXISTS "announcement_recipients"(
  "id" integer primary key autoincrement not null,
  "announcement_id" integer not null,
  "recipient_type" varchar check("recipient_type" in('all', 'admin', 'guru', 'wali-kelas', 'siswa', 'orangtua', 'class')) not null,
  "school_class_id" integer,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("announcement_id") references "announcements"("id") on delete cascade,
  foreign key("school_class_id") references "school_classes"("id") on delete cascade
);
CREATE INDEX "announcement_recipients_recipient_type_school_class_id_index" on "announcement_recipients"(
  "recipient_type",
  "school_class_id"
);
CREATE TABLE IF NOT EXISTS "guidance_records"(
  "id" integer primary key autoincrement not null,
  "student_id" integer not null,
  "teacher_id" integer not null,
  "homeroom_assignment_id" integer,
  "guidance_date" date not null,
  "category" varchar check("category" in('academic', 'behavior', 'attendance', 'personal', 'other')) not null default 'other',
  "description" text not null,
  "follow_up" text,
  "status" varchar check("status" in('open', 'in_progress', 'completed')) not null default 'open',
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("student_id") references "students"("id") on delete cascade,
  foreign key("teacher_id") references "teachers"("id") on delete restrict,
  foreign key("homeroom_assignment_id") references "homeroom_assignments"("id") on delete set null
);
CREATE INDEX "guidance_records_student_id_guidance_date_index" on "guidance_records"(
  "student_id",
  "guidance_date"
);
CREATE TABLE IF NOT EXISTS "payment_types"(
  "id" integer primary key autoincrement not null,
  "name" varchar not null,
  "description" text,
  "is_recurring" tinyint(1) not null default '0',
  "is_active" tinyint(1) not null default '1',
  "created_at" datetime,
  "updated_at" datetime
);
CREATE UNIQUE INDEX "payment_types_name_unique" on "payment_types"("name");
CREATE TABLE IF NOT EXISTS "student_bills"(
  "id" integer primary key autoincrement not null,
  "student_id" integer not null,
  "payment_type_id" integer not null,
  "bill_number" varchar not null,
  "description" varchar,
  "amount" numeric not null,
  "paid_amount" numeric not null default '0',
  "billing_date" date not null,
  "due_date" date,
  "status" varchar check("status" in('unpaid', 'partial', 'paid', 'cancelled')) not null default 'unpaid',
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("student_id") references "students"("id") on delete restrict,
  foreign key("payment_type_id") references "payment_types"("id") on delete restrict
);
CREATE INDEX "student_bills_student_id_status_index" on "student_bills"(
  "student_id",
  "status"
);
CREATE UNIQUE INDEX "student_bills_bill_number_unique" on "student_bills"(
  "bill_number"
);
CREATE TABLE IF NOT EXISTS "payments"(
  "id" integer primary key autoincrement not null,
  "student_bill_id" integer not null,
  "paid_by" integer,
  "transaction_number" varchar not null,
  "amount" numeric not null,
  "payment_method" varchar check("payment_method" in('cash', 'bank_transfer', 'virtual_account', 'other')) not null default 'cash',
  "status" varchar check("status" in('pending', 'verified', 'rejected')) not null default 'pending',
  "proof_path" varchar,
  "notes" text,
  "paid_at" datetime,
  "verified_at" datetime,
  "verified_by" integer,
  "created_at" datetime,
  "updated_at" datetime,
  "student_id" integer,
  "title" varchar,
  "due_date" date,
  "paid_date" datetime,
  foreign key("student_bill_id") references "student_bills"("id") on delete restrict,
  foreign key("paid_by") references "users"("id") on delete set null,
  foreign key("verified_by") references "users"("id") on delete set null
);
CREATE INDEX "payments_student_bill_id_status_index" on "payments"(
  "student_bill_id",
  "status"
);
CREATE UNIQUE INDEX "payments_transaction_number_unique" on "payments"(
  "transaction_number"
);
CREATE TABLE IF NOT EXISTS "settings"(
  "id" integer primary key autoincrement not null,
  "key" varchar not null,
  "value" text,
  "created_at" datetime,
  "updated_at" datetime
);
CREATE UNIQUE INDEX "settings_key_unique" on "settings"("key");
CREATE TABLE IF NOT EXISTS "password_otps"(
  "id" integer primary key autoincrement not null,
  "email" varchar not null,
  "otp" varchar not null,
  "expires_at" datetime not null,
  "created_at" datetime,
  "updated_at" datetime
);
CREATE INDEX "password_otps_email_expires_at_index" on "password_otps"(
  "email",
  "expires_at"
);
CREATE INDEX "password_otps_email_index" on "password_otps"("email");
CREATE TABLE IF NOT EXISTS "teacher_attendances"(
  "id" integer primary key autoincrement not null,
  "teacher_id" integer not null,
  "date" date not null,
  "status" varchar check("status" in('present', 'late', 'absent', 'permission', 'sick')) not null default 'present',
  "check_in" time,
  "check_out" time,
  "notes" text,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("teacher_id") references "teachers"("id") on delete cascade
);
CREATE UNIQUE INDEX "teacher_attendances_teacher_id_date_unique" on "teacher_attendances"(
  "teacher_id",
  "date"
);
CREATE INDEX "teacher_attendances_date_status_index" on "teacher_attendances"(
  "date",
  "status"
);
CREATE TABLE IF NOT EXISTS "digital_libraries"(
  "id" integer primary key autoincrement not null,
  "title" varchar not null,
  "description" text,
  "author" varchar,
  "publisher" varchar,
  "isbn" varchar,
  "category" varchar,
  "file_path" varchar not null,
  "cover_path" varchar,
  "file_type" varchar,
  "file_size" integer,
  "is_active" tinyint(1) not null default '1',
  "uploaded_by" integer,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("uploaded_by") references "users"("id") on delete set null
);
CREATE INDEX "digital_libraries_category_is_active_index" on "digital_libraries"(
  "category",
  "is_active"
);
CREATE UNIQUE INDEX "digital_libraries_isbn_unique" on "digital_libraries"(
  "isbn"
);
CREATE TABLE IF NOT EXISTS "cache"(
  "key" varchar not null,
  "value" text not null,
  "expiration" integer not null,
  primary key("key")
);
CREATE TABLE IF NOT EXISTS "cache_locks"(
  "key" varchar not null,
  "owner" varchar not null,
  "expiration" integer not null,
  primary key("key")
);
CREATE TABLE IF NOT EXISTS "permissions"(
  "id" integer primary key autoincrement not null,
  "name" varchar not null,
  "guard_name" varchar not null,
  "created_at" datetime,
  "updated_at" datetime
);
CREATE UNIQUE INDEX "permissions_name_guard_name_unique" on "permissions"(
  "name",
  "guard_name"
);
CREATE TABLE IF NOT EXISTS "roles"(
  "id" integer primary key autoincrement not null,
  "name" varchar not null,
  "guard_name" varchar not null,
  "created_at" datetime,
  "updated_at" datetime
);
CREATE UNIQUE INDEX "roles_name_guard_name_unique" on "roles"(
  "name",
  "guard_name"
);
CREATE TABLE IF NOT EXISTS "model_has_permissions"(
  "permission_id" integer not null,
  "model_type" varchar not null,
  "model_id" integer not null,
  foreign key("permission_id") references "permissions"("id") on delete cascade,
  primary key("permission_id", "model_id", "model_type")
);
CREATE INDEX "model_has_permissions_model_id_model_type_index" on "model_has_permissions"(
  "model_id",
  "model_type"
);
CREATE TABLE IF NOT EXISTS "model_has_roles"(
  "role_id" integer not null,
  "model_type" varchar not null,
  "model_id" integer not null,
  foreign key("role_id") references "roles"("id") on delete cascade,
  primary key("role_id", "model_id", "model_type")
);
CREATE INDEX "model_has_roles_model_id_model_type_index" on "model_has_roles"(
  "model_id",
  "model_type"
);
CREATE TABLE IF NOT EXISTS "role_has_permissions"(
  "permission_id" integer not null,
  "role_id" integer not null,
  foreign key("permission_id") references "permissions"("id") on delete cascade,
  foreign key("role_id") references "roles"("id") on delete cascade,
  primary key("permission_id", "role_id")
);
CREATE TABLE IF NOT EXISTS "password_reset_tokens"(
  "email" varchar not null,
  "token" varchar not null,
  "created_at" datetime,
  primary key("email")
);
CREATE TABLE IF NOT EXISTS "sessions"(
  "id" varchar not null,
  "user_id" integer,
  "ip_address" varchar,
  "user_agent" text,
  "payload" text not null,
  "last_activity" integer not null,
  primary key("id")
);
CREATE INDEX "sessions_user_id_index" on "sessions"("user_id");
CREATE INDEX "sessions_last_activity_index" on "sessions"("last_activity");
CREATE TABLE IF NOT EXISTS "jobs"(
  "id" integer primary key autoincrement not null,
  "queue" varchar not null,
  "payload" text not null,
  "attempts" integer not null,
  "reserved_at" integer,
  "available_at" integer not null,
  "created_at" integer not null
);
CREATE INDEX "jobs_queue_index" on "jobs"("queue");
CREATE TABLE IF NOT EXISTS "job_batches"(
  "id" varchar not null,
  "name" varchar not null,
  "total_jobs" integer not null,
  "pending_jobs" integer not null,
  "failed_jobs" integer not null,
  "failed_job_ids" text not null,
  "options" text,
  "cancelled_at" integer,
  "created_at" integer not null,
  "finished_at" integer,
  primary key("id")
);
CREATE TABLE IF NOT EXISTS "failed_jobs"(
  "id" integer primary key autoincrement not null,
  "uuid" varchar not null,
  "connection" text not null,
  "queue" text not null,
  "payload" text not null,
  "exception" text not null,
  "failed_at" datetime not null default CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "failed_jobs_uuid_unique" on "failed_jobs"("uuid");
CREATE INDEX "class_students_enrollment_history_index" on "class_students"(
  "student_id",
  "academic_year_id",
  "ended_at"
);
CREATE TABLE IF NOT EXISTS "bimbingans"(
  "id" integer primary key autoincrement not null,
  "teacher_id" integer not null,
  "student_id" integer not null,
  "school_class_id" integer not null,
  "category" varchar not null,
  "date" date not null,
  "issue" text not null,
  "action_plan" text not null,
  "parent_contacted" tinyint(1) not null default '0',
  "status" varchar not null default 'Dalam Pemantauan',
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("teacher_id") references "teachers"("id") on delete cascade,
  foreign key("student_id") references "students"("id") on delete cascade,
  foreign key("school_class_id") references "school_classes"("id") on delete cascade
);
CREATE INDEX "quizzes_assessment_id_index" on "quizzes"("assessment_id");
CREATE TABLE IF NOT EXISTS "leave_requests"(
  "id" integer primary key autoincrement not null,
  "student_id" integer not null,
  "requested_by" integer,
  "category" varchar check("category" in('Sakit', 'Izin Dispensasi')) not null,
  "start_date" date not null,
  "end_date" date,
  "reason" text not null,
  "attachment_path" varchar,
  "attachment_name" varchar,
  "status" varchar check("status" in('Menunggu', 'Disetujui', 'Ditolak')) not null default 'Menunggu',
  "verified_by" integer,
  "verified_at" datetime,
  "verification_note" text,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("student_id") references "students"("id") on delete cascade,
  foreign key("requested_by") references "users"("id") on delete set null,
  foreign key("verified_by") references "users"("id") on delete set null
);
CREATE INDEX "leave_requests_student_id_status_index" on "leave_requests"(
  "student_id",
  "status"
);
CREATE INDEX "leave_requests_status_start_date_index" on "leave_requests"(
  "status",
  "start_date"
);
CREATE INDEX "users_role_index" on "users"("role");
CREATE INDEX "announcements_author_id_index" on "announcements"("author_id");
CREATE INDEX "announcements_school_class_id_index" on "announcements"(
  "school_class_id"
);
CREATE INDEX "report_cards_academic_year_id_index" on "report_cards"(
  "academic_year_id"
);
CREATE INDEX "report_cards_school_class_id_index" on "report_cards"(
  "school_class_id"
);
CREATE INDEX "report_cards_homeroom_teacher_id_index" on "report_cards"(
  "homeroom_teacher_id"
);
CREATE INDEX "payments_student_id_index" on "payments"("student_id");

INSERT INTO migrations VALUES(1,'2026_11_26_115809_create_users_table',1);
INSERT INTO migrations VALUES(2,'2026_11_26_115810_create_academic_years_table',1);
INSERT INTO migrations VALUES(3,'2026_11_26_115811_create_semesters_table',1);
INSERT INTO migrations VALUES(4,'2026_11_26_115812_create_subjects_table',1);
INSERT INTO migrations VALUES(5,'2026_11_26_115813_create_teachers_table',1);
INSERT INTO migrations VALUES(6,'2026_11_26_115814_create_students_table',1);
INSERT INTO migrations VALUES(7,'2026_11_26_115815_create_parents_table',1);
INSERT INTO migrations VALUES(8,'2026_11_26_115816_create_school_classes_table',1);
INSERT INTO migrations VALUES(9,'2026_11_26_115822_create_student_parents_table',1);
INSERT INTO migrations VALUES(10,'2026_11_26_115823_create_class_students_table',1);
INSERT INTO migrations VALUES(11,'2026_11_26_115824_create_teaching_assignments_table',1);
INSERT INTO migrations VALUES(12,'2026_11_26_115825_create_homeroom_assignments_table',1);
INSERT INTO migrations VALUES(13,'2026_11_26_115826_create_schedules_table',1);
INSERT INTO migrations VALUES(14,'2026_11_26_115832_create_attendance_sessions_table',1);
INSERT INTO migrations VALUES(15,'2026_11_26_115833_create_student_attendances_table',1);
INSERT INTO migrations VALUES(16,'2026_11_26_115834_create_assessments_table',1);
INSERT INTO migrations VALUES(17,'2026_11_26_115835_create_grades_table',1);
INSERT INTO migrations VALUES(18,'2026_11_26_115836_create_report_cards_table',1);
INSERT INTO migrations VALUES(19,'2026_11_26_115837_create_report_card_details_table',1);
INSERT INTO migrations VALUES(20,'2026_11_26_115838_create_meetings_table',1);
INSERT INTO migrations VALUES(21,'2026_11_26_115839_create_learning_materials_table',1);
INSERT INTO migrations VALUES(22,'2026_11_26_115842_create_quizzes_table',1);
INSERT INTO migrations VALUES(23,'2026_11_26_115843_create_quiz_questions_table',1);
INSERT INTO migrations VALUES(24,'2026_11_26_115845_create_quiz_options_table',1);
INSERT INTO migrations VALUES(25,'2026_11_26_115847_create_quiz_attempts_table',1);
INSERT INTO migrations VALUES(26,'2026_11_26_115848_create_quiz_answers_table',1);
INSERT INTO migrations VALUES(27,'2026_11_26_115849_create_announcements_table',1);
INSERT INTO migrations VALUES(28,'2026_11_26_115850_create_announcement_recipients_table',1);
INSERT INTO migrations VALUES(29,'2026_11_26_115851_create_guidance_records_table',1);
INSERT INTO migrations VALUES(30,'2026_11_26_115852_create_payment_types_table',1);
INSERT INTO migrations VALUES(31,'2026_11_26_115853_create_student_bills_table',1);
INSERT INTO migrations VALUES(32,'2026_11_26_115854_create_payments_table',1);
INSERT INTO migrations VALUES(33,'2026_11_26_125110_create_settings_table',1);
INSERT INTO migrations VALUES(34,'2026_11_26_125111_create_password_otps_table',1);
INSERT INTO migrations VALUES(35,'2026_11_26_125112_create_teacher_attendances_table',1);
INSERT INTO migrations VALUES(36,'2026_11_26_125206_create_digital_libraries_table',1);
INSERT INTO migrations VALUES(37,'2026_11_26_125400_create_cache_table',1);
INSERT INTO migrations VALUES(38,'2026_11_26_125425_create_permission_tables',1);
INSERT INTO migrations VALUES(39,'2026_11_26_125614_create_password_reset_tokens_table',1);
INSERT INTO migrations VALUES(40,'2026_11_26_125634_create_sessions_table',1);
INSERT INTO migrations VALUES(41,'2026_11_26_125753_create_jobs_table',1);
INSERT INTO migrations VALUES(42,'2026_11_26_125754_create_failed_jobs_table',1);
INSERT INTO migrations VALUES(43,'2026_11_26_151152_update_class_students_for_enrollment_history',1);
INSERT INTO migrations VALUES(44,'2026_11_26_201507_create_bimbingans_table',1);
INSERT INTO migrations VALUES(45,'2026_11_27_000001_add_assessment_link_to_quizzes',1);
INSERT INTO migrations VALUES(46,'2026_12_04_000001_create_leave_requests_table',1);
INSERT INTO migrations VALUES(47,'2026_12_04_000002_add_legacy_compatibility_columns',1);

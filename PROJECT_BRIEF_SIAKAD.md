# PROJECT BRIEF — SIAKAD APP
## Panduan Alur Sistem, Database, Controller, dan Frontend

## 1. Gambaran Umum Project

Project ini adalah aplikasi Sistem Informasi Akademik (SIAKAD) berbasis web untuk pengelolaan aktivitas akademik sekolah.

**Tech stack:**
- Backend: Laravel 13
- Frontend: React + TypeScript
- Framework integrasi: Inertia.js
- Authentication: Laravel Fortify + session-based authentication
- Database: SQLite untuk development
- Authorization: Spatie Laravel Permission
- Styling: Tailwind CSS

Aplikasi menggunakan arsitektur Laravel + Inertia. Seluruh proses frontend dan backend harus terintegrasi melalui Inertia, bukan membuat API terpisah tanpa kebutuhan yang jelas.

**Role pengguna:**
1. Admin
2. Guru
3. Wali Kelas
4. Siswa
5. Orang Tua

Role dikelola menggunakan Spatie Permission. Jangan menggunakan kolom `role` pada tabel `users`, karena kolom tersebut memang tidak tersedia.

## 2. Aturan Utama Pengerjaan

Sebelum mengubah kode, pahami aturan berikut:

1. Migration dan model yang sudah dibuat menjadi acuan utama struktur database.
2. Jangan membuat ulang migration atau mengubah struktur tabel hanya untuk menyesuaikan controller lama.
3. Jangan menambahkan kolom yang tidak tersedia di migration.
4. Periksa relasi model sebelum menggunakan eager loading atau query relationship.
5. Pertahankan desain, layout, komponen, warna, dan struktur halaman frontend yang sudah tersedia.
6. Fokus pada integrasi data nyata dari database, bukan mengganti UI.
7. Hilangkan dummy data apabila backend sudah menyediakan data sebenarnya.
8. Gunakan validasi Laravel, authorization, database transaction, dan penanganan error yang sesuai.
9. Gunakan pagination dan filter server-side jika datanya berpotensi banyak.
10. Pastikan setiap prop Inertia memiliki struktur yang sesuai dengan interface TypeScript frontend.
11. Jangan menghapus model, controller, route, atau komponen lama sebelum memeriksa apakah masih digunakan.
12. Jangan menjalankan perintah destruktif seperti `migrate:fresh` atau `db:wipe` tanpa persetujuan.

## 3. Struktur Database dan Relasi Utama

### A. Pengguna dan Profil

Tabel:
- `users`
- `teachers`
- `students`
- `parents`
- `student_parents`

Alur:
- Setiap pengguna memiliki satu akun pada tabel `users`.
- Akun guru memiliki profil pada tabel `teachers`.
- Akun siswa memiliki profil pada tabel `students`.
- Akun orang tua memiliki profil pada tabel `parents`.
- Relasi orang tua dan siswa menggunakan tabel pivot `student_parents`.

Catatan:
- Role akun menggunakan Spatie Permission.
- Jangan mencari role menggunakan `users.role`.
- Informasi identitas siswa seperti NISN disimpan pada tabel `students`, bukan `users`.
- Informasi guru seperti NIP/NIDN disimpan pada tabel `teachers`.

### B. Tahun Ajaran dan Semester

Tabel:
- `academic_years`
- `semesters`

Alur:
1. Admin membuat tahun ajaran.
2. Admin menentukan tanggal mulai dan tanggal selesai.
3. Admin mengaktifkan satu tahun ajaran sebagai tahun ajaran aktif.
4. Admin membuat semester Ganjil atau Genap untuk tahun ajaran tersebut.
5. Semester digunakan dalam penugasan mengajar dan pengelolaan nilai.

Relasi:
- Satu tahun ajaran memiliki banyak semester.
- Satu semester hanya dimiliki satu tahun ajaran.

Catatan:
- Kolom `semester` tidak tersedia di `academic_years`.
- Semester harus diambil dari tabel `semesters`.
- Status tahun ajaran aktif menggunakan `is_active`.

### C. Data Kelas dan Penempatan Siswa

Tabel:
- `school_classes`
- `class_students`
- `homeroom_assignments`

Alur:
1. Admin membuat data kelas.
2. Admin menentukan wali kelas melalui penugasan wali kelas.
3. Admin memasukkan siswa ke kelas berdasarkan tahun ajaran aktif.
4. Sistem menyimpan riwayat penempatan siswa melalui `class_students`.
5. Sistem menampilkan kelas siswa berdasarkan tahun ajaran yang sedang aktif.

Relasi:
- `school_classes` memiliki banyak `class_students`.
- `students` memiliki banyak riwayat `class_students`.
- `class_students` terhubung dengan `academic_years`.
- Penugasan wali kelas disimpan di `homeroom_assignments`.

Catatan penting:
- Jangan menggunakan `school_classes.wali_kelas_id`.
- Kolom `class_id` pada tabel `class_students` tidak tersedia. Gunakan `school_class_id`.
- Jangan menganggap wali kelas sebagai atribut langsung pada tabel kelas.
- Gunakan `HomeroomAssignment` untuk mendapatkan wali kelas.

### D. Mata Pelajaran dan Penugasan Mengajar

Tabel:
- `subjects`
- `teaching_assignments`
- `schedules`

Alur:
1. Admin membuat mata pelajaran.
2. Admin menentukan guru pengampu.
3. Admin menentukan kelas yang diajar.
4. Admin menentukan semester.
5. Sistem menyimpan penugasan pada `teaching_assignments`.
6. Admin atau pihak yang berwenang mengatur jadwal pelajaran.

Relasi:
- `teaching_assignments` menghubungkan guru, mata pelajaran, kelas, dan semester.
- `schedules` menyimpan jadwal dari penugasan mengajar.

Catatan:
- Jangan menggunakan model lama `TeacherSubjectClass` untuk struktur baru.
- Gunakan `TeachingAssignment`.
- Jam mengajar dihitung dari `weekly_hours`, bukan kolom pada tabel `teachers`.
- Mata pelajaran utama guru dapat diperoleh dari relasi `teachingAssignments.subject`.

### E. Presensi Siswa

Tabel:
- `attendance_sessions`
- `student_attendances`

Alur:
1. Guru membuka sesi presensi berdasarkan penugasan mengajar.
2. Sesi presensi memiliki tanggal, jam, topik, dan status.
3. Guru mencatat status kehadiran setiap siswa.
4. Data kehadiran disimpan per siswa dalam `student_attendances`.
5. Sesi presensi dapat ditutup setelah pencatatan selesai.

Status kehadiran:
- present
- sick
- permission
- absent
- late

Relasi:
- Satu `teaching_assignment` memiliki banyak `attendance_sessions`.
- Satu sesi memiliki banyak `student_attendances`.
- Setiap catatan kehadiran terhubung dengan satu siswa.

Catatan:
- Jangan menggunakan model lama `Attendance` jika tidak sesuai dengan struktur baru.
- Gunakan `AttendanceSession` dan `StudentAttendance`.
- `recorded_by` dan `created_by` mengacu pada pengguna yang melakukan pencatatan.

### F. Penilaian dan Rapor

Tabel:
- `assessments`
- `grades`
- `report_cards`
- `report_card_details`

Alur penilaian:
1. Guru membuat komponen penilaian berdasarkan penugasan mengajar.
2. Guru menentukan jenis penilaian, bobot, nilai maksimal, dan tanggal.
3. Guru memasukkan nilai siswa.
4. Sistem menyimpan nilai pada `grades`.
5. Nilai digunakan untuk perhitungan nilai akhir.

Jenis penilaian:
- assignment
- quiz
- midterm
- final
- project
- practical

Alur rapor:
1. Wali kelas membuat rapor siswa berdasarkan semester.
2. Sistem mengumpulkan nilai dari berbagai penugasan mengajar.
3. Nilai akhir mata pelajaran disimpan pada `report_card_details`.
4. Informasi kehadiran dan catatan guru disimpan pada `report_cards`.
5. Rapor dapat dipublikasikan.

Catatan:
- `report_cards` memiliki relasi ke siswa, semester, dan penugasan wali kelas.
- Detail nilai rapor berada di `report_card_details`.
- Jangan menyimpan seluruh nilai mata pelajaran langsung sebagai kolom pada `report_cards`.

### G. Pertemuan dan Materi Pembelajaran

Tabel:
- `meetings`
- `learning_materials`

Alur:
1. Guru membuat pertemuan berdasarkan penugasan mengajar.
2. Guru menentukan nomor pertemuan, tanggal, topik, dan status.
3. Guru mengunggah materi pembelajaran.
4. Materi dapat dikaitkan dengan pertemuan tertentu.
5. Siswa dapat melihat materi yang sudah dipublikasikan.

Catatan:
- Gunakan model `Meeting` dan `Material`.
- Model `Material` menggunakan tabel `learning_materials`.
- File disimpan melalui mekanisme Laravel Storage.
- Jangan menyimpan file biner langsung ke database.

### H. Kuis dan Ujian Online

Tabel:
- `quizzes`
- `quiz_questions`
- `quiz_options`
- `quiz_attempts`
- `quiz_answers`

Alur:
1. Guru membuat kuis berdasarkan penugasan mengajar.
2. Guru menambahkan pertanyaan.
3. Guru menentukan pilihan jawaban jika jenis soal membutuhkan pilihan.
4. Guru mempublikasikan kuis.
5. Siswa mengerjakan kuis.
6. Sistem membuat `quiz_attempts`.
7. Jawaban siswa disimpan dalam `quiz_answers`.
8. Sistem menghitung nilai sesuai jenis soal.
9. Hasil dapat ditampilkan sesuai pengaturan kuis.

Jenis soal:
- multiple_choice
- true_false
- essay

Status pengerjaan:
- in_progress
- submitted
- graded
- expired

Catatan:
- Gunakan `QuizAttempt` dan `QuizAnswer`.
- Jangan menggunakan model lama `QuizSubmission` dan `StudentAnswer` untuk alur baru tanpa memastikan referensinya.
- Database saat ini membatasi satu attempt per siswa untuk satu kuis melalui unique `quiz_id + student_id`.
- Perhatikan pengaturan `show_result_immediately`, `shuffle_questions`, `start_at`, dan `end_at`.

### I. Pengumuman

Tabel:
- `announcements`
- `announcement_recipients`

Alur:
1. Admin atau pengguna yang memiliki izin membuat pengumuman.
2. Pengumuman memiliki judul, isi, prioritas, waktu publikasi, dan masa berlaku.
3. Pembuat menentukan target penerima.
4. Target penerima dapat berupa semua pengguna, role tertentu, atau kelas tertentu.
5. Sistem menampilkan pengumuman sesuai target penerima.

Jenis penerima:
- all
- admin
- guru
- wali-kelas
- siswa
- orangtua
- class

Catatan:
- Target kelas menggunakan `school_class_id`.
- Jangan mengasumsikan tabel memiliki `user_id` untuk penerima individual.
- Gunakan relasi `AnnouncementRecipient`.

### J. Bimbingan Konseling

Tabel:
- `guidance_records`

Alur:
1. Guru atau wali kelas mencatat kegiatan bimbingan siswa.
2. Data mencakup siswa, guru, tanggal, kategori, deskripsi, tindak lanjut, dan status.
3. Data dapat ditampilkan kepada pihak yang berwenang sesuai hak akses.

Catatan:
- Gunakan model `GuidanceRecord`.
- Jangan menggunakan model lama `Bimbingan` untuk struktur baru tanpa pemeriksaan.

### K. Keuangan Sekolah

Tabel:
- `payment_types`
- `student_bills`
- `payments`

Alur:
1. Admin membuat jenis pembayaran.
2. Admin membuat tagihan untuk siswa.
3. Tagihan memiliki nomor, nominal, tanggal tagihan, dan jatuh tempo.
4. Siswa atau orang tua melakukan pembayaran.
5. Sistem mencatat transaksi pembayaran.
6. Admin atau petugas memverifikasi pembayaran.
7. Status tagihan diperbarui berdasarkan pembayaran yang telah diverifikasi.

Status pembayaran:
- pending
- verified
- rejected

Metode pembayaran:
- cash
- bank_transfer
- virtual_account
- other

Catatan:
- `payments` terhubung ke `student_bills`, bukan langsung ke `students`.
- Pembayaran dapat dilakukan oleh pengguna melalui `paid_by`.
- Verifikasi dicatat melalui `verified_by`.
- Perhatikan `amount`, `paid_amount`, dan status tagihan.
- Jangan membuat relasi langsung `Payment -> Student` jika tidak tersedia pada struktur database.

### L. Presensi Guru

Tabel:
- `teacher_attendances`

Alur:
1. Guru melakukan pencatatan kehadiran.
2. Sistem menyimpan tanggal, status, jam masuk, jam pulang, dan catatan.
3. Satu guru hanya memiliki satu data presensi per tanggal.

Status:
- present
- late
- absent
- permission
- sick

### M. Perpustakaan Digital

Tabel:
- `digital_libraries`

Alur:
1. Admin atau pengguna yang memiliki izin menambahkan buku atau materi.
2. Sistem menyimpan informasi judul, penulis, penerbit, ISBN, kategori, file, dan cover.
3. Pengguna dapat melihat koleksi yang aktif.
4. Pengunggah dicatat melalui `uploaded_by`.

### N. Pengaturan dan Keamanan Akun

Tabel:
- `settings`
- `password_otps`
- `password_reset_tokens`
- `sessions`

Alur:
- Pengaturan aplikasi disimpan menggunakan key-value pada `settings`.
- OTP reset password disimpan dalam bentuk hash.
- Masa berlaku OTP harus diperiksa sebelum digunakan.
- Password harus disimpan dalam bentuk hash.
- Authentication menggunakan session Laravel.
- Jangan menyimpan OTP dalam bentuk plaintext.

### O. Infrastruktur Laravel

Tabel:
- `cache`
- `cache_locks`
- `jobs`
- `job_batches`
- `failed_jobs`
- Tabel permission dari Spatie.

Tabel-tabel tersebut merupakan kebutuhan infrastruktur Laravel dan tidak perlu dibuatkan halaman CRUD akademik biasa.

## 4. Alur Penggunaan Berdasarkan Role

### Admin
Admin bertanggung jawab terhadap pengelolaan keseluruhan sistem.

Alur utama:
1. Login.
2. Melihat dashboard admin.
3. Mengelola akun dan role pengguna.
4. Mengelola profil guru, siswa, dan orang tua.
5. Mengelola tahun ajaran dan semester.
6. Mengelola kelas dan penempatan siswa.
7. Mengelola wali kelas.
8. Mengelola mata pelajaran dan penugasan guru.
9. Mengelola jadwal.
10. Mengelola tagihan dan pembayaran.
11. Mengelola pengumuman.
12. Mengelola pengaturan sistem.

### Guru
Guru berfokus pada aktivitas pembelajaran.

Alur utama:
1. Login.
2. Melihat dashboard guru.
3. Melihat kelas dan mata pelajaran yang ditugaskan.
4. Melihat jadwal.
5. Membuat pertemuan pembelajaran.
6. Mengunggah materi.
7. Membuat penilaian dan kuis.
8. Mengisi presensi siswa.
9. Menginput nilai.
10. Melihat data akademik kelas yang diajar.

### Wali Kelas
Wali kelas memiliki fungsi tambahan dalam pengelolaan kelas.

Alur utama:
1. Login.
2. Melihat dashboard wali kelas.
3. Melihat siswa pada kelas yang menjadi tanggung jawabnya.
4. Memantau presensi siswa.
5. Memantau nilai siswa.
6. Mengelola atau membantu penyusunan rapor.
7. Membuat catatan perkembangan siswa.
8. Melakukan pencatatan bimbingan sesuai kewenangan.

### Siswa
Siswa hanya dapat mengakses data miliknya sendiri dan aktivitas pembelajaran yang relevan.

Alur utama:
1. Login.
2. Melihat dashboard siswa.
3. Melihat kelas dan jadwal.
4. Melihat materi pembelajaran.
5. Mengerjakan kuis.
6. Melihat nilai yang sudah dipublikasikan.
7. Melihat presensi.
8. Melihat rapor.
9. Melihat tagihan dan status pembayaran.
10. Melihat pengumuman yang ditujukan kepadanya.

### Orang Tua
Orang tua dapat memantau data akademik anak yang terhubung dengannya.

Alur utama:
1. Login.
2. Melihat dashboard orang tua.
3. Memilih atau melihat anak yang terhubung melalui `student_parents`.
4. Memantau nilai anak.
5. Memantau presensi.
6. Melihat rapor.
7. Melihat tagihan.
8. Memantau status pembayaran.
9. Melihat pengumuman yang relevan.

## 5. Arahan Audit dan Perbaikan Controller

Lakukan audit terhadap seluruh controller yang sudah tersedia. Jangan langsung menulis ulang semuanya.

Daftar controller yang perlu diperiksa:

- `AcademicDataController`
- `AcademicYearController`
- `AdminDashboardController`
- `AdminImportController`
- `AdminSettingsController`
- `AnnouncementController`
- `AttendanceController`
- `BimbinganController`
- `DashboardPortalController`
- `ExtraFeatureController`
- `GradeController`
- `GuruDashboardController`
- `MaterialController`
- `MeetingController`
- `PaymentController`
- `QuizController`
- `ReportCardController`
- `ScheduleController`
- `SchoolClassController`
- `SubjectController`
- `UserController`
- `WaliKelasDashboardController`
- `Auth/AuthenticatedSessionController`
- `Auth/PasswordResetController`
- `Settings/ProfileController`
- `Settings/SecurityController`

Untuk setiap controller:

1. Periksa semua model yang digunakan.
2. Cocokkan nama kolom dengan migration.
3. Cocokkan relasi dengan model.
4. Periksa query dan eager loading.
5. Periksa validasi request.
6. Periksa penyimpanan dan pembaruan data.
7. Periksa penghapusan data dan foreign key.
8. Periksa transaction untuk proses yang melibatkan banyak tabel.
9. Periksa otorisasi berdasarkan role dan kepemilikan data.
10. Periksa nama halaman Inertia dan struktur props.
11. Pastikan tidak ada referensi ke kolom atau relasi lama.
12. Pastikan tidak ada dummy data yang digunakan sebagai pengganti database.

### Referensi perubahan yang wajib diperhatikan

Beberapa struktur lama yang tidak boleh digunakan lagi:

| Struktur lama | Struktur yang benar |
|---|---|
| `users.role` | Spatie Permission |
| `users.identifier` | Identitas sesuai profil masing-masing |
| `students.entry_year` | `students.admission_date` |
| `teachers.main_subject` | `teaching_assignments.subject` |
| `teachers.teaching_hours` | `teaching_assignments.weekly_hours` |
| `school_classes.wali_kelas_id` | `homeroom_assignments` |
| `class_students.class_id` | `class_students.school_class_id` |
| `TeacherSubjectClass` | `TeachingAssignment` |
| `Attendance` | `AttendanceSession` + `StudentAttendance` |
| `AssessmentComponent` | `Assessment` |
| `QuizSubmission` | `QuizAttempt` |
| `StudentAnswer` | `QuizAnswer` |
| `Bimbingan` | `GuidanceRecord` |
| `Payment -> Student` | `Payment -> StudentBill -> Student` |

Jangan hanya mengganti nama kolom. Sesuaikan juga alur bisnis dan relasi query-nya.

## 6. Arahan Integrasi Frontend

Frontend sudah memiliki halaman dan desain yang perlu dipertahankan.

Tugas agent:

1. Audit semua halaman React TypeScript.
2. Cocokkan interface TypeScript dengan data yang dikirim controller.
3. Hubungkan halaman dengan route Laravel yang benar.
4. Hubungkan form menggunakan `useForm` dari Inertia.
5. Gunakan `router` untuk navigasi dan aksi yang sesuai.
6. Tampilkan data berdasarkan role pengguna.
7. Gunakan loading state, empty state, dan error state.
8. Gunakan pagination dan filter yang dikirim backend.
9. Pastikan form memiliki validasi dan menampilkan error dari Laravel.
10. Pastikan proses CRUD benar-benar tersimpan ke database.
11. Hilangkan dummy data yang tidak lagi diperlukan.
12. Jangan mengubah tampilan atau membuat ulang halaman tanpa alasan teknis yang jelas.

Periksa khusus:
- Nama prop Inertia harus sama dengan yang digunakan halaman.
- Tipe ID harus konsisten.
- Format tanggal harus konsisten.
- Nilai enum backend harus disesuaikan dengan label tampilan frontend.
- Relasi nullable harus ditangani agar tidak menyebabkan error.
- Form harus mengirim nama field yang sesuai dengan validasi controller.

## 7. Keamanan dan Pembatasan Akses

Semua data harus dibatasi berdasarkan role dan kepemilikan.

Contoh:
- Siswa tidak boleh melihat nilai siswa lain.
- Orang tua hanya boleh melihat siswa yang terhubung melalui `student_parents`.
- Guru hanya boleh mengelola kelas dan mata pelajaran yang ditugaskan kepadanya.
- Wali kelas hanya boleh mengakses kelas yang tercatat pada `homeroom_assignments`.
- Admin dapat mengelola data sesuai kewenangan administratifnya.

Jangan hanya menyembunyikan menu di frontend. Authorization tetap harus diterapkan pada backend melalui middleware, policy, gate, atau pemeriksaan akses yang sesuai.

## 8. Urutan Pengerjaan yang Disarankan

Kerjakan secara bertahap agar mudah diuji dan tidak menimbulkan banyak error sekaligus.

**Tahap 1 — Audit fondasi**
- Periksa migration.
- Periksa model dan relasi.
- Periksa `routes/web.php`.
- Periksa middleware dan role.
- Pastikan tidak ada penggunaan struktur database lama.

**Tahap 2 — Authentication dan profil**
- Login dan logout.
- Role dan permission.
- Profil pengguna.
- Profil guru, siswa, dan orang tua.

**Tahap 3 — Data master akademik**
- Tahun ajaran.
- Semester.
- Mata pelajaran.
- Kelas.
- Data guru dan siswa.
- Penempatan siswa.
- Penugasan wali kelas.
- Penugasan mengajar.
- Jadwal.

**Tahap 4 — Aktivitas akademik**
- Pertemuan.
- Materi pembelajaran.
- Presensi.
- Penilaian.
- Input nilai.
- Kuis dan ujian.

**Tahap 5 — Monitoring akademik**
- Rapor.
- Bimbingan siswa.
- Pengumuman.
- Dashboard masing-masing role.

**Tahap 6 — Administrasi sekolah**
- Jenis pembayaran.
- Tagihan siswa.
- Pembayaran dan verifikasi.
- Perpustakaan digital.
- Pengaturan sistem.

**Tahap 7 — Pengujian integrasi**
- Uji setiap route.
- Uji CRUD.
- Uji validasi.
- Uji authorization.
- Uji relasi dan foreign key.
- Uji frontend.
- Jalankan pemeriksaan TypeScript dan build.

## 9. Ketentuan Output Agent

Untuk setiap modul yang dikerjakan, agent harus:

1. Menjelaskan masalah yang ditemukan.
2. Menyebutkan file yang perlu diubah.
3. Menjelaskan alasan perubahan.
4. Mempertahankan UI yang sudah tersedia.
5. Memberikan implementasi lengkap dan konsisten.
6. Memastikan controller, route, model, migration, dan frontend saling terhubung.
7. Menjalankan pemeriksaan yang relevan.
8. Melaporkan file yang sudah diperbaiki dan yang masih bermasalah.

**PENTING:**
Jangan memperbaiki seluruh project sekaligus tanpa pemeriksaan bertahap. Kerjakan satu modul sampai konsisten antara database, model, controller, route, dan frontend sebelum melanjutkan modul berikutnya.

Jangan mengarang kolom, relasi, atau fitur yang tidak ada pada struktur database. Jika ada kebutuhan fitur yang belum didukung migration, laporkan terlebih dahulu dan jangan mengubah database tanpa persetujuan.

## 10. Target Akhir

Aplikasi SIAKAD harus menjadi aplikasi yang benar-benar berjalan dengan data database, bukan sekadar tampilan frontend.

Target akhirnya:
- Seluruh role dapat login dan mengakses dashboard masing-masing.
- Seluruh CRUD terhubung dengan database.
- Relasi antar-data berjalan sesuai migration dan model.
- Data akademik mengikuti tahun ajaran dan semester.
- Guru, wali kelas, siswa, dan orang tua mendapatkan data sesuai kewenangannya.
- Presensi, nilai, rapor, kuis, pembayaran, dan pengumuman terintegrasi.
- Tidak ada error karena penggunaan kolom atau relasi lama.
- Desain frontend yang sudah dibuat tetap dipertahankan.

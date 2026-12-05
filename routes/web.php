<?php

use App\Http\Controllers\AcademicDataController;
use App\Http\Controllers\AcademicYearController;
use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\AdminImportController;
use App\Http\Controllers\AdminSettingsController;
use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\BimbinganController;
use App\Http\Controllers\DashboardPortalController;
use App\Http\Controllers\ExtraFeatureController;
use App\Http\Controllers\GradeController;
use App\Http\Controllers\GuruAttendanceController;
use App\Http\Controllers\GuruDashboardController;
use App\Http\Controllers\GuruGradeController;
use App\Http\Controllers\GuruPembelajaranController;
use App\Http\Controllers\LeaveRequestController;
use App\Http\Controllers\MaterialController;
use App\Http\Controllers\MeetingController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\QuizController;
use App\Http\Controllers\ReportCardController;
use App\Http\Controllers\ScheduleController;
use App\Http\Controllers\SchoolClassController;
use App\Http\Controllers\SubjectController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\WaliKelasDashboardController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// =====================================================
// PUBLIC ROUTES
// =====================================================

Route::inertia('/', 'welcome')->name('home');

Route::get('/login', fn () => Inertia::render('auth/LoginPage'))
    ->name('login');

Route::post('/login', [AuthenticatedSessionController::class, 'store'])
    ->name('login.store');

// Password Reset
Route::get('/forgot-password', [PasswordResetController::class, 'create'])
    ->name('password.request');

Route::post('/forgot-password/send-otp', [PasswordResetController::class, 'sendOtp'])
    ->name('password.otp.send');

Route::post('/forgot-password/verify-otp', [PasswordResetController::class, 'verifyOtp'])
    ->name('password.otp.verify');

Route::post('/forgot-password/reset', [PasswordResetController::class, 'resetPassword'])
    ->name('password.update');

// =====================================================
// AUTHENTICATED ROUTES
// =====================================================

Route::middleware(['auth', 'verified'])->group(function () {

    // =================================================
    // DASHBOARD REDIRECT BERDASARKAN SPATIE ROLE
    // =================================================

    Route::get('/dashboard', function (Request $request) {
        $path = $request->user()->homePath();

        abort_if($path === null, 403, 'Role pengguna tidak dikenali.');

        return redirect($path);
    })->name('dashboard');

    // =================================================
    // ADMIN
    // =================================================

    Route::middleware(['role:admin'])->group(function () {

        Route::get('/admin', [AdminDashboardController::class, 'index'])
            ->name('admin.dashboard');

        // Manajemen Pengguna
        Route::get('/admin/pengguna', [UserController::class, 'index'])
            ->name('admin.pengguna');

        Route::post('/admin/pengguna', [UserController::class, 'store'])
            ->name('admin.pengguna.store');

        Route::put('/admin/pengguna/{user}', [UserController::class, 'update'])
            ->name('admin.pengguna.update');

        Route::patch('/admin/pengguna/{user}/toggle-status', [UserController::class, 'toggleStatus'])
            ->name('admin.pengguna.toggle-status');

        Route::put('/admin/pengguna/{user}/reset-password', [UserController::class, 'resetPassword'])
            ->name('admin.pengguna.reset-password');

        Route::delete('/admin/pengguna/{user}', [UserController::class, 'destroy'])
            ->name('admin.pengguna.destroy');

        // Data Akademik
        Route::get('/admin/data-akademik', [AcademicDataController::class, 'index'])
            ->name('admin.data-akademik');

        Route::post('/admin/data-akademik/siswa', [AcademicDataController::class, 'storeStudent'])
            ->name('admin.data-akademik.siswa.store');

        Route::post('/admin/data-akademik/guru/{teacher}/wali-kelas', [AcademicDataController::class, 'assignHomeroom'])
            ->name('admin.data-akademik.wali-kelas');

        Route::post('/admin/data-akademik/guru/{teacher}/mengajar', [AcademicDataController::class, 'assignTeaching'])
            ->name('admin.data-akademik.mengajar');

        Route::post('/admin/data-akademik', [AcademicYearController::class, 'store'])
            ->name('admin.data-akademik.store');

        Route::put('/admin/data-akademik/{academicYear}', [AcademicYearController::class, 'update'])
            ->name('admin.data-akademik.update');

        Route::delete('/admin/data-akademik/{academicYear}', [AcademicYearController::class, 'destroy'])
            ->name('admin.data-akademik.destroy');

        // Tahun Ajaran & Semester
        Route::get('/admin/tahun-ajaran', [AcademicYearController::class, 'index'])
            ->name('admin.tahun-ajaran');

        Route::post('/admin/tahun-ajaran', [AcademicYearController::class, 'store'])
            ->name('admin.tahun-ajaran.store');

        Route::put('/admin/tahun-ajaran/{academicYear}', [AcademicYearController::class, 'update'])
            ->name('admin.tahun-ajaran.update');

        Route::patch('/admin/tahun-ajaran/{academicYear}/aktifkan', [AcademicYearController::class, 'activate'])
            ->name('admin.tahun-ajaran.activate');

        Route::delete('/admin/tahun-ajaran/{academicYear}', [AcademicYearController::class, 'destroy'])
            ->name('admin.tahun-ajaran.destroy');

        Route::post('/admin/tahun-ajaran/{academicYear}/semester', [AcademicYearController::class, 'storeSemester'])
            ->name('admin.tahun-ajaran.semester.store');

        Route::put('/admin/semester/{semester}', [AcademicYearController::class, 'updateSemester'])
            ->name('admin.semester.update');

        Route::patch('/admin/semester/{semester}/aktifkan', [AcademicYearController::class, 'activateSemester'])
            ->name('admin.semester.activate');

        Route::delete('/admin/semester/{semester}', [AcademicYearController::class, 'destroySemester'])
            ->name('admin.semester.destroy');

        // Jadwal Pelajaran
        Route::get('/admin/jadwal-pelajaran', [ScheduleController::class, 'index'])
            ->name('admin.jadwal-pelajaran');

        Route::post('/admin/jadwal-pelajaran', [ScheduleController::class, 'store'])
            ->name('admin.jadwal-pelajaran.store');

        Route::put('/admin/jadwal-pelajaran/{schedule}', [ScheduleController::class, 'update'])
            ->name('admin.jadwal-pelajaran.update');

        Route::delete('/admin/jadwal-pelajaran/{schedule}', [ScheduleController::class, 'destroy'])
            ->name('admin.jadwal-pelajaran.destroy');

        // Master Data: Kelas & Mata Pelajaran
        Route::get('/admin/master-data', [SchoolClassController::class, 'index'])
            ->name('admin.master-data');

        Route::post('/admin/master-data/kelas', [SchoolClassController::class, 'store'])
            ->name('admin.master-data.kelas.store');

        Route::put('/admin/master-data/kelas/{schoolClass}', [SchoolClassController::class, 'update'])
            ->name('admin.master-data.kelas.update');

        Route::delete('/admin/master-data/kelas/{schoolClass}', [SchoolClassController::class, 'destroy'])
            ->name('admin.master-data.kelas.destroy');

        Route::post('/admin/master-data/mapel', [SubjectController::class, 'store'])
            ->name('admin.master-data.mapel.store');

        Route::put('/admin/master-data/mapel/{subject}', [SubjectController::class, 'update'])
            ->name('admin.master-data.mapel.update');

        Route::delete('/admin/master-data/mapel/{subject}', [SubjectController::class, 'destroy'])
            ->name('admin.master-data.mapel.destroy');

        // Keuangan
        Route::get('/admin/keuangan', [PaymentController::class, 'index'])
            ->name('admin.keuangan');

        Route::post('/admin/keuangan', [PaymentController::class, 'store'])
            ->name('admin.keuangan.store');

        Route::put('/admin/keuangan/{payment}', [PaymentController::class, 'update'])
            ->name('admin.keuangan.update');

        Route::delete('/admin/keuangan/{payment}', [PaymentController::class, 'destroy'])
            ->name('admin.keuangan.destroy');

        // Presensi Guru
        Route::get('/admin/presensi-guru', [ExtraFeatureController::class, 'teacherAttendance'])
            ->name('admin.presensi-guru');

        // Import Data
        Route::get('/admin/import', fn () => Inertia::render('admin/ImportDataPage'))
            ->name('admin.import');

        Route::post('/admin/import', [AdminImportController::class, 'store'])
            ->name('admin.import.store');

        // Pengaturan Admin
        Route::get('/admin/pengaturan', [AdminSettingsController::class, 'edit'])
            ->name('admin.pengaturan');

        Route::put('/admin/pengaturan', [AdminSettingsController::class, 'update'])
            ->name('admin.pengaturan.update');
    });

    // =================================================
    // GURU & WALI KELAS
    // =================================================

    Route::middleware(['role:guru,wali-kelas'])->group(function () {

        Route::get('/guru', [GuruDashboardController::class, 'index'])
            ->name('guru.dashboard');

        Route::get('/guru/mata-pelajaran', [GuruPembelajaranController::class, 'index'])
            ->name('guru.mata-pelajaran');

        // Jadwal Mengajar
        Route::get('/guru/jadwal', [ScheduleController::class, 'teacherSchedule'])
            ->name('guru.jadwal');

        // Nilai Guru
        Route::get('/guru/nilai', [GuruGradeController::class, 'index'])
            ->name('guru.nilai');

        Route::get('/guru/nilai/{teachingAssignment}/data', [GuruGradeController::class, 'show'])
            ->name('guru.nilai.data');

        Route::post('/guru/nilai/{teachingAssignment}', [GuruGradeController::class, 'store'])
            ->name('guru.nilai.store');

        Route::post('/guru/nilai/{teachingAssignment}/asesmen', [GuruGradeController::class, 'storeAssessment'])
            ->name('guru.nilai.asesmen.store');

        Route::put('/guru/nilai/asesmen/{assessment}', [GuruGradeController::class, 'updateAssessment'])
            ->name('guru.nilai.asesmen.update');

        Route::delete('/guru/nilai/asesmen/{assessment}', [GuruGradeController::class, 'destroyAssessment'])
            ->name('guru.nilai.asesmen.destroy');

        // Presensi Guru
        Route::get('/guru/presensi', [GuruAttendanceController::class, 'index'])
            ->name('guru.presensi');

        Route::get('/guru/presensi/{teachingAssignment}/data', [GuruAttendanceController::class, 'show'])
            ->name('guru.presensi.data');

        Route::post('/guru/presensi/{teachingAssignment}', [GuruAttendanceController::class, 'store'])
            ->name('guru.presensi.store');

        // Pertemuan
        Route::get('/guru/pertemuan', [MeetingController::class, 'index'])
            ->name('guru.pertemuan');

        Route::post('/guru/pertemuan', [MeetingController::class, 'store'])
            ->name('guru.pertemuan.store');

        Route::put('/guru/pertemuan/{meeting}', [MeetingController::class, 'update'])
            ->name('guru.pertemuan.update');

        Route::delete('/guru/pertemuan/{meeting}', [MeetingController::class, 'destroy'])
            ->name('guru.pertemuan.destroy');

        // Materi Pembelajaran
        Route::get('/guru/materi', [MaterialController::class, 'index'])
            ->name('guru.materi');

        Route::post('/guru/materi', [MaterialController::class, 'store'])
            ->name('guru.materi.store');

        Route::put('/guru/materi/{material}', [MaterialController::class, 'update'])
            ->name('guru.materi.update');

        Route::delete('/guru/materi/{material}', [MaterialController::class, 'destroy'])
            ->name('guru.materi.destroy');

        // Kuis Online
        Route::get('/guru/kuis', [QuizController::class, 'index'])
            ->name('guru.kuis');

        Route::post('/guru/kuis', [QuizController::class, 'store'])
            ->name('guru.kuis.store');

        Route::put('/guru/kuis/{quiz}', [QuizController::class, 'update'])
            ->name('guru.kuis.update');

        Route::delete('/guru/kuis/{quiz}', [QuizController::class, 'destroy'])
            ->name('guru.kuis.destroy');

        Route::post('/guru/kuis/grade/{attempt}', [QuizController::class, 'gradeEssay'])
            ->name('guru.kuis.grade');

        Route::inertia('/guru/pengumuman', 'guru/PengumumanPage')
            ->name('guru.pengumuman');
    });

    // =================================================
    // WALI KELAS
    // =================================================

    Route::middleware(['role:wali-kelas'])->group(function () {

        Route::get('/wali-kelas', [WaliKelasDashboardController::class, 'index'])
            ->name('wali.dashboard');

        // Presensi Kelas
        Route::get('/wali-kelas/presensi', [WaliKelasDashboardController::class, 'presensi'])
            ->name('wali.presensi');

        // Verifikasi pengajuan izin / sakit siswa
        Route::patch('/wali-kelas/leave-requests/{leaveRequest}/approve', [LeaveRequestController::class, 'approve'])
            ->name('wali.leave.approve');

        Route::patch('/wali-kelas/leave-requests/{leaveRequest}/reject', [LeaveRequestController::class, 'reject'])
            ->name('wali.leave.reject');

        // Rekap Nilai & Rapor
        Route::get('/wali-kelas/rekap-nilai', [WaliKelasDashboardController::class, 'rekapNilai'])
            ->name('wali.rekap-nilai');

        Route::post('/wali-kelas/rapor/publish', [ReportCardController::class, 'publish'])
            ->name('wali.rapor.publish');

        // Dossier Siswa
        Route::get('/wali-kelas/dossier', [WaliKelasDashboardController::class, 'dossier'])
            ->name('wali.dossier');

        // Bimbingan Konseling
        Route::get('/wali-kelas/bimbingan', [WaliKelasDashboardController::class, 'bimbingan'])
            ->name('wali.bimbingan');

        Route::post('/wali-kelas/bimbingan', [BimbinganController::class, 'store'])
            ->name('wali.bimbingan.store');

        Route::put('/wali-kelas/bimbingan/{bimbingan}', [BimbinganController::class, 'update'])
            ->name('wali.bimbingan.update');

        Route::delete('/wali-kelas/bimbingan/{bimbingan}', [BimbinganController::class, 'destroy'])
            ->name('wali.bimbingan.destroy');

        // Pengumuman
        Route::get('/wali-kelas/pengumuman', [WaliKelasDashboardController::class, 'pengumuman'])
            ->name('wali.pengumuman');
    });

    // =================================================
    // SISWA
    // =================================================

    Route::middleware(['role:siswa'])->group(function () {

        Route::get('/siswa', [DashboardPortalController::class, 'studentDashboard'])
            ->name('siswa.dashboard');

        Route::get('/siswa/library', [ExtraFeatureController::class, 'library'])
            ->name('siswa.library');

        Route::get('/siswa/schedule', [ScheduleController::class, 'studentSchedule'])
            ->name('siswa.schedule');

        Route::get('/siswa/rapor', [ReportCardController::class, 'studentReport'])
            ->name('siswa.rapor');

        Route::get('/siswa/profil', [DashboardPortalController::class, 'studentProfile'])
            ->name('siswa.profil');

        Route::get('/siswa/presensi', [AttendanceController::class, 'studentAttendance'])
            ->name('siswa.presensi');

        // Pengajuan izin / sakit siswa
        Route::post('/siswa/izin', [LeaveRequestController::class, 'store'])
            ->name('siswa.izin.store');

        Route::get('/siswa/pengumuman', [AnnouncementController::class, 'siswaIndex'])
            ->name('siswa.pengumuman');

        Route::get('/siswa/nilai', [GradeController::class, 'studentGrades'])
            ->name('siswa.nilai');

        Route::get('/siswa/materi', [MaterialController::class, 'studentIndex'])
            ->name('siswa.materi');

        // Kuis Online
        Route::get('/siswa/kuis', [QuizController::class, 'studentIndex'])
            ->name('siswa.kuis');

        Route::post('/siswa/kuis/{quiz}/submit', [QuizController::class, 'submit'])
            ->name('siswa.kuis.submit');
    });

    // =================================================
    // ORANG TUA
    // =================================================

    Route::middleware(['role:orangtua'])->group(function () {

        Route::get('/orang-tua', [DashboardPortalController::class, 'parentDashboard'])
            ->name('orangtua.dashboard');

        Route::get('/orang-tua/nilai', [GradeController::class, 'childGrades'])
            ->name('orangtua.nilai');

        Route::get('/orang-tua/presensi', [AttendanceController::class, 'parentAttendance'])
            ->name('orangtua.presensi');

        // Pengajuan izin / sakit anak
        Route::post('/orang-tua/izin', [LeaveRequestController::class, 'store'])
            ->name('orangtua.izin.store');

        Route::get('/orang-tua/keuangan', [PaymentController::class, 'index'])
            ->name('orangtua.keuangan');

        Route::get('/orang-tua/pengumuman', [AnnouncementController::class, 'orangTuaIndex'])
            ->name('orangtua.pengumuman');
    });

    // =================================================
    // PENGUMUMAN CRUD
    // =================================================

    Route::post('/pengumuman', [AnnouncementController::class, 'store'])
        ->name('pengumuman.store');

    Route::put('/pengumuman/{announcement}', [AnnouncementController::class, 'update'])
        ->name('pengumuman.update');

    Route::delete('/pengumuman/{announcement}', [AnnouncementController::class, 'destroy'])
        ->name('pengumuman.destroy');
});

// =====================================================
// LOGOUT
// =====================================================

Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

require __DIR__.'/settings.php';

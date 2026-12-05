# SIAKAD-App (Sistem Informasi Akademik)

Sistem Informasi Akademik berbasis web modern yang dirancang untuk mendukung Kurikulum Merdeka. Dibangun menggunakan **Laravel 13**, **Inertia.js**, **React 19**, **TailwindCSS**, dan **SQLite**.

---

## 👥 Peran Pengguna (Multi-Role)

Sistem ini mendukung 5 peran pengguna utama dengan hak akses dan dashboard masing-masing:

1. **Administrator (`admin@siakad.test`)**
   - Mengelola manajemen pengguna (Admin, Guru, Wali Kelas, Siswa, Orang Tua).
   - Mengelola data master akademik (Tahun Ajaran, Semester, Kelas, Mata Pelajaran).
   - Penempatan siswa & penugasan mengajar/wali kelas.
   - Mengelola keuangan / tagihan SPP sekolah dan presensi guru.

2. **Guru / Pengampu (`guru@siakad.test`)**
   - Melihat jadwal mengajar.
   - Mengelola pertemuan kelas (Online / Tatap Muka).
   - Mengunggah materi pembelajaran per pertemuan.
   - Membuat kuis/tugas online (Pilihan Ganda & Essay) dan penilaian manual.
   - Merekam presensi harian siswa.

3. **Wali Kelas (`walikelas@siakad.test`)**
   - Semua hak akses Guru.
   - Verifikasi pengajuan izin / sakit siswa.
   - Manajemen bimbingan konseling.
   - Rekap nilai dan publikasi rapor siswa.

4. **Siswa (`siswa@siakad.test`)**
   - Melihat dashboard akademik pribadi (GPA, statistik kehadiran, tagihan).
   - Akses materi pembelajaran dan perpustakaan digital.
   - Mengerjakan kuis/ujian online.
   - Mengajukan izin / surat sakit.
   - Melihat nilai dan rapor digital.

5. **Orang Tua (`orangtua@siakad.test`)**
   - Memantau perkembangan belajar anak (presensi, nilai, rapor).
   - Mengajukan izin atas nama anak.
   - Memantau status pembayaran SPP dan tagihan sekolah.

---

## 🔄 Alur Utama Sistem (Workflow)

### 1. Inisialisasi Akademik (Admin)
- Admin membuat **Tahun Ajaran** dan mengaktifkannya.
- Admin membuat **Semester** (Ganjil / Genap).
- Admin membuat **Kelas** dan menentukan **Wali Kelas**.
- Admin mendaftarkan akun siswa & guru, lalu memasukkan siswa ke rombel (kelas).
- Admin membuat **Penugasan Mengajar** (`TeachingAssignment`) yang menghubungkan Guru, Mata Pelajaran, Kelas, dan Semester.

### 2. Aktivitas Pembelajaran (Guru)
- Guru membuka menu **Pertemuan** untuk membuat sesi pembelajaran (misal: Pertemuan 1 - Aljabar).
- Guru mengunggah **Materi Pembelajaran** (PDF/Video) yang terikat pada pertemuan tersebut.
- Guru memberikan **Kuis / Tugas** atau melakukan penilaian langsung.
- Guru merekam **Presensi Siswa** per sesi pertemuan.

### 3. Monitoring & Administrasi (Wali Kelas & Admin)
- Wali Kelas memverifikasi **Izin / Sakit** yang diajukan siswa (yang otomatis memperbarui rekap presensi).
- Wali Kelas merekap nilai dan mempublikasikan **Rapor**.
- Bagian Keuangan / Admin mencatat **Tagihan SPP** yang otomatis dapat dilihat oleh Orang Tua dan Siswa.

---

## 🛠️ Tech Stack

- **Backend:** PHP 8.3+, Laravel 13, Spatie Laravel Permission, Laravel Fortify.
- **Frontend:** React 19, Inertia.js, TailwindCSS, Lucide Icons, Sonner (Toast).
- **Database:** SQLite.
- **Tooling:** Vite, Pest (Testing), Laravel Pint (Code Style).

---

## 🚀 Panduan Instalasi & Menjalankan

1. **Clone repository & Install dependencies PHP:**
   ```bash
   composer install
   ```
2. **Install dependencies Node.js:**
   ```bash
   npm install
   ```
3. **Konfigurasi Environment:**
   Salin `.env.example` menjadi `.env` dan sesuaikan koneksi database.
4. **Generate App Key:**
   ```bash
   php artisan key:generate
   ```
5. **Migrasi & Seed Database (Membuat data master & akun demo):**
   ```bash
   php artisan migrate:fresh --seed
   ```
6. **Compile Frontend Assets (Vite):**
   ```bash
   npm run build
   # atau untuk mode development:
   npm run dev
   ```
7. **Jalankan Server Lokal:**
   ```bash
   php artisan serve
   ```

---

## 🔑 Akun Demo (Password: `password`)

- **Admin:** `admin@siakad.test`
- **Guru:** `guru@siakad.test`
- **Wali Kelas:** `walikelas@siakad.test`
- **Siswa:** `siswa@siakad.test`
- **Orang Tua:** `orangtua@siakad.test`

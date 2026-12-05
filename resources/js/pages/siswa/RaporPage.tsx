import {
    Landmark,
    TrendingUp,
    Trophy,
    ShieldCheck,
    UserCheck,
    QrCode,
    Download,
    ScanQrCode,
    Printer,
    ChevronDown,
    Eye,
    FileText,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { useStudentReport } from "@/hooks/siswa/useRaport";

export default function ReportPage() {
    const {
        student,
        activeTab,
        setActiveTab,
        sortOrder,
        toggleSortOrder,
        reportHistory,
        isQrModalOpen,
        setIsQrModalOpen,
        previewReport,
        setPreviewReport,
        handlePrint,
    } = useStudentReport();

    return (
        <div className="space-y-7">
            {/* =========================================================
          HEADER PAGE & TAB TOGGLE
      ========================================================= */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        <span className="h-2 w-2 rounded-full bg-[#2563eb]" />
                        <span>Tahun Ajaran 2024/2025 • Semester Genap</span>
                    </div>

                    <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-4xl">
                        Rapor Digital
                    </h1>

                    <p className="mt-1 text-xs text-[#64748b]">
                        Buku Laporan Hasil Capaian Kompetensi Peserta Didik
                    </p>
                </div>

                {/* TAB TOGGLE: SEMESTER TERAKHIR / ARSIP */}
                <div className="flex w-fit items-center gap-1 rounded-full bg-[#e8ecf2] p-1.5 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                    <button
                        type="button"
                        onClick={() => setActiveTab("current")}
                        className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                            activeTab === "current"
                                ? "bg-[#e8ecf2] text-[#0f172a] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff]"
                                : "text-[#475569] hover:text-[#0f172a]"
                        }`}
                    >
                        Semester Terakhir (Aktif)
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab("archive")}
                        className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                            activeTab === "archive"
                                ? "bg-[#e8ecf2] text-[#0f172a] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff]"
                                : "text-[#475569] hover:text-[#0f172a]"
                        }`}
                    >
                        Arsip Kumulatif
                    </button>
                </div>
            </div>

            {/* =========================================================
          MAIN RAPOR CARD (NEUMORPHISM WITH ORNAMENT)
      ========================================================= */}
            <div className="relative overflow-hidden rounded-[34px] bg-[#e8ecf2] p-6 shadow-[9px_9px_22px_#c8cfd8,-9px_-9px_22px_#fff] sm:p-9">
                {/* WATERMARK EMBOSS ORNAMENT */}
                <div className="pointer-events-none absolute -bottom-16 -right-16 h-72 w-72 rounded-full border-[32px] border-white/40" />

                {/* 1. INSTITUTION & ACCREDITATION ROW */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e8ecf2] text-[#0f172a] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff]">
                            <Landmark size={22} />
                        </span>
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#0f172a]">
                                Kementerian Pendidikan & Kebudayaan
                            </span>
                            <h2 className="text-lg font-extrabold text-[#0f172a]">
                                Jeguk High School
                            </h2>
                        </div>
                    </div>

                    <span className="inline-flex items-center gap-2 rounded-full bg-[#e8ecf2] px-4 py-2 text-[11px] font-bold text-[#0f172a] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#fff]">
                        <span className="h-2 w-2 rounded-full bg-[#2563eb]" />
                        Tervalidasi Kemendikbudristek
                    </span>
                </div>

                {/* 2. FOUR SUMMARY METRICS GRID */}
                <div className="relative z-10 mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-[1.25fr_1fr_1fr_1.1fr]">
                    {/* PROFILE SUMMARY */}
                    <div className="flex items-center gap-4 rounded-3xl bg-[#e8ecf2] p-4 shadow-[4px_4px_9px_#c8cfd8,-4px_-4px_9px_#fff]">
                        <div className="relative shrink-0">
                            <img
                                src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80"
                                alt={student.name}
                                className="h-16 w-16 rounded-2xl object-cover shadow-[2px_2px_6px_#c8cfd8]"
                            />
                            <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                                <UserCheck size={11} />
                            </span>
                        </div>
                        <div className="min-w-0">
                            <span className="block text-[10px] font-bold tracking-wider text-[#475569]">
                                SISWA TERDAFTAR
                            </span>
                            <h3 className="truncate text-base font-extrabold text-[#0f172a]">
                                {student.name}
                            </h3>
                            <p className="mt-0.5 text-[11px] text-[#475569]">
                                NISN:{" "}
                                <span className="font-semibold text-[#0f172a]">
                                    {student.nisn}
                                </span>{" "}
                                • {student.className}
                            </p>
                        </div>
                    </div>

                    {/* RATA-RATA KUMULATIF */}
                    <div className="flex flex-col justify-between rounded-3xl bg-[#e8ecf2] p-4 shadow-[4px_4px_9px_#c8cfd8,-4px_-4px_9px_#fff]">
                        <div className="flex items-center justify-between text-[#475569]">
                            <span className="text-[10px] font-bold uppercase tracking-wider">
                                Rata-rata Kumulatif
                            </span>
                            <TrendingUp size={15} className="text-[#0f172a]" />
                        </div>
                        <div className="mt-2">
                            <strong className="text-3xl font-extrabold text-[#0f172a]">
                                {student.gpa}
                                <small className="text-xs font-normal text-[#475569]">
                                    {" "}
                                    /100
                                </small>
                            </strong>
                            <span className="mt-0.5 block text-[11px] font-semibold text-[#0f172a]">
                                ↑ +1.2 vs Smstr 5
                            </span>
                        </div>
                    </div>

                    {/* PERINGKAT KELAS */}
                    <div className="flex flex-col justify-between rounded-3xl bg-[#e8ecf2] p-4 shadow-[4px_4px_9px_#c8cfd8,-4px_-4px_9px_#fff]">
                        <div className="flex items-center justify-between text-[#475569]">
                            <span className="text-[10px] font-bold uppercase tracking-wider">
                                Peringkat Kelas
                            </span>
                            <Trophy size={15} className="text-[#0f172a]" />
                        </div>
                        <div className="mt-2">
                            <strong className="text-3xl font-extrabold text-[#0f172a]">
                                #{student.rank}
                                <small className="text-xs font-medium text-[#475569]">
                                    {" "}
                                    dari 36 Siswa
                                </small>
                            </strong>
                            <span className="mt-0.5 block text-[11px] text-[#64748b]">
                                Persentil Teratas 5%
                            </span>
                        </div>
                    </div>

                    {/* STATUS KELULUSAN */}
                    <div className="flex flex-col justify-between rounded-3xl bg-[#e8ecf2] p-4 shadow-[4px_4px_9px_#c8cfd8,-4px_-4px_9px_#fff]">
                        <div className="flex items-center justify-between text-[#475569]">
                            <span className="text-[10px] font-bold uppercase tracking-wider">
                                Status Kelulusan
                            </span>
                            <ShieldCheck size={15} className="text-[#0f172a]" />
                        </div>
                        <div className="mt-2">
                            <strong className="text-sm font-extrabold text-[#0f172a]">
                                Memenuhi Syarat
                            </strong>
                            <span className="mt-0.5 block text-[11px] font-medium text-[#64748b]">
                                Siap SNBP / UTBK
                            </span>
                            <span className="text-[10px] text-[#475569]">
                                Kredit: 100% Tuntas
                            </span>
                        </div>
                    </div>
                </div>

                {/* 3. WALI KELAS & DIGITAL SIGNATURE VERIFICATION BAR */}
                <div className="relative z-10 mt-5 flex flex-col gap-4 rounded-3xl bg-[#e8ecf2] p-4 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff] sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#e8ecf2] text-[#0f172a] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]">
                            <UserCheck size={18} />
                        </span>
                        <div>
                            <span className="text-[10px] font-bold text-[#475569]">
                                Wali Kelas Pengampu
                            </span>
                            <strong className="block text-xs font-extrabold text-[#0f172a]">
                                {student.homeroomTeacher}
                            </strong>
                            <small className="text-[10px] text-[#64748b]">
                                -
                            </small>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 sm:text-right">
                        <div>
                            <span className="block text-[10px] font-bold text-[#475569]">
                                Sertifikasi Dokumen
                            </span>
                            <span className="flex items-center gap-1 text-[11px] font-extrabold text-[#0f172a] sm:justify-end">
                                BSrE • BSSN Certified <ShieldCheck size={12} />
                            </span>
                            <span className="block font-mono text-[9px] text-[#64748b]">
                                SHA-256: 8f4a...92b0
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsQrModalOpen(true)}
                            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#e8ecf2] text-[#0f172a] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:text-[#2563eb]"
                        >
                            <QrCode size={20} />
                        </button>
                    </div>
                </div>

                {/* 4. ACTIONS ROW */}
                <div className="relative z-10 mt-6 flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() =>
                            toast.info(
                                "Mengunduh Rapor Digital Lengkap (PDF)...",
                            )
                        }
                        className="inline-flex items-center gap-2 rounded-full bg-[#2563eb] px-6 py-3 text-xs font-bold text-white shadow-[4px_4px_10px_#c8cfd8,-4px_-4px_10px_#fff] transition hover:bg-[#1d4ed8] hover:-translate-y-0.5 active:translate-y-0"
                    >
                        <Download size={14} />
                        Unduh Dokumen Rapor Lengkap (PDF)
                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px]">
                            2.4 MB
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setIsQrModalOpen(true)}
                        className="inline-flex items-center gap-2 rounded-full bg-[#e8ecf2] px-6 py-3 text-xs font-bold text-[#0f172a] shadow-[4px_4px_10px_#c8cfd8,-4px_-4px_10px_#fff] transition hover:-translate-y-0.5 active:translate-y-0"
                    >
                        <ScanQrCode size={15} />
                        Verifikasi Tanda Tangan Digital (QR)
                    </button>

                    <button
                        type="button"
                        onClick={handlePrint}
                        aria-label="Cetak Rapor"
                        className="ml-auto grid h-11 w-11 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[4px_4px_9px_#c8cfd8,-4px_-4px_9px_#fff] transition hover:-translate-y-0.5 active:translate-y-0"
                    >
                        <Printer size={16} />
                    </button>
                </div>
            </div>

            {/* =========================================================
          RIWAYAT RAPOR SEMESTER SEBELUMNYA SECTION
      ========================================================= */}
            <div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-[#0f172a]">
                            Riwayat Rapor Semester Sebelumnya
                        </h2>
                        <p className="text-xs text-[#475569]">
                            Arsip digital transkrip nilai per semester yang
                            telah disahkan
                        </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-[#475569]">
                        <span>Urutkan:</span>
                        <button
                            type="button"
                            onClick={toggleSortOrder}
                            className="inline-flex items-center gap-1 font-bold text-[#0f172a]"
                        >
                            {sortOrder === "desc" ? "Terbaru" : "Terlama"}{" "}
                            <ChevronDown
                                size={14}
                                className={`transition-transform ${sortOrder === "asc" ? "rotate-180" : ""}`}
                            />
                        </button>
                    </div>
                </div>

                {/* LIST OF HISTORICAL REPORT CARDS */}
                <div className="mt-4 space-y-3.5">
                    {reportHistory.map((r) => (
                        <div
                            key={r.code}
                            className="flex flex-col gap-4 rounded-full bg-[#e8ecf2] px-5 py-3.5 shadow-[5px_5px_13px_#c8cfd8,-5px_-5px_13px_#fff] transition hover:-translate-y-0.5 lg:flex-row lg:items-center lg:justify-between"
                        >
                            {/* LEFT: SMT BADGE & SEMESTER INFO */}
                            <div className="flex items-center gap-4">
                                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e8ecf2] text-center shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#fff]">
                                    <div>
                                        <span className="block text-[8px] font-bold text-[#475569]">
                                            SMT
                                        </span>
                                        <strong className="block text-sm font-extrabold text-[#0f172a]">
                                            {r.code}
                                        </strong>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-sm font-bold text-[#0f172a]">
                                            {r.semester}
                                        </h3>
                                        <span className="rounded-full bg-[#e8ecf2] px-2 py-0.5 text-[9px] font-extrabold uppercase text-[#0f172a]">
                                            {r.badge}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-[11px] text-[#64748b]">
                                        {r.detail}
                                    </p>
                                </div>
                            </div>

                            {/* RIGHT: METRICS & ACTION BUTTONS */}
                            <div className="flex flex-wrap items-center gap-5 sm:gap-7">
                                <div className="text-left sm:text-right">
                                    <span className="block text-[9px] font-semibold uppercase text-[#475569]">
                                        Rata-rata
                                    </span>
                                    <strong className="text-sm font-extrabold text-[#0f172a]">
                                        {r.average}
                                    </strong>
                                </div>

                                <div className="text-left sm:text-right">
                                    <span className="block text-[9px] font-semibold uppercase text-[#475569]">
                                        Peringkat
                                    </span>
                                    <strong className="text-sm font-extrabold text-[#0f172a]">
                                        {r.rank}
                                        <small className="text-[10px] font-normal text-[#475569]">
                                            {" "}
                                            {r.rankTotal}
                                        </small>
                                    </strong>
                                </div>

                                <div className="text-left sm:text-right">
                                    <span className="block text-[9px] font-semibold uppercase text-[#475569]">
                                        Kehadiran
                                    </span>
                                    <strong className="text-sm font-extrabold text-[#0f172a]">
                                        {r.attendance}
                                    </strong>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setPreviewReport(r)}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#0f172a] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] transition hover:-translate-y-0.5 active:translate-y-0"
                                >
                                    <Eye size={13} />
                                    Lihat Rapor
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        toast.info(
                                            `Mengunduh berkas transkrip ${r.semester}...`,
                                        )
                                    }
                                    aria-label="Unduh Berkas"
                                    className="grid h-9 w-9 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] transition hover:-translate-y-0.5 active:translate-y-0"
                                >
                                    <FileText size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* =========================================================
          MODAL 1: VERIFIKASI QR CODE / TANDA TANGAN ELEKTRONIK
      ========================================================= */}
            {isQrModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 text-center shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <span className="text-[11px] font-bold text-[#475569]">
                                Verifikasi Tanda Tangan BSrE
                            </span>
                            <button
                                type="button"
                                onClick={() => setIsQrModalOpen(false)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#64748b] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                            >
                                <X size={15} />
                            </button>
                        </div>

                        <div className="my-5 flex justify-center">
                            <div className="grid h-44 w-44 place-items-center rounded-3xl bg-[#e8ecf2] p-4 shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#fff]">
                                <QrCode size={120} className="text-[#0f172a]" />
                            </div>
                        </div>

                        <h3 className="text-sm font-extrabold text-[#0f172a]">
                            Dokumen Resmi Terotentikasi
                        </h3>
                        <p className="mt-1 text-xs text-[#475569]">
                            Disahkan secara elektronik oleh Kepala Sekolah &
                            Balai Sertifikasi Elektronik (BSSN).
                        </p>

                        <button
                            type="button"
                            onClick={() => setIsQrModalOpen(false)}
                            className="mt-6 w-full rounded-full bg-[#2563eb] py-2.5 text-xs font-bold text-white shadow"
                        >
                            Tutup Verifikasi
                        </button>
                    </div>
                </div>
            )}

            {/* =========================================================
          MODAL 2: PRATINJAU DOKUMEN RAPOR ARSIP
      ========================================================= */}
            {previewReport && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
                    <div className="flex h-[88vh] w-full max-w-3xl flex-col rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase text-[#64748b]">
                                    Pratinjau Lembar Rapor Digital
                                </span>
                                <h3 className="text-sm font-bold text-[#0f172a]">
                                    {previewReport.semester}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPreviewReport(null)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] hover:text-black"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="mt-4 flex-1 overflow-y-auto bg-[#e8ecf2] p-6 rounded-2xl border border-[#d5dce6] text-xs">
                            <div className="border-b-2 border-[#c8cfd8] pb-3 text-center">
                                <h2 className="text-sm font-bold uppercase text-[#0f172a]">
                                    SMA LENTERA NUSANTARA SURABAYA
                                </h2>
                                <p className="text-[10px] text-[#64748b]">
                                    Laporan Capaian Hasil Belajar Siswa •{" "}
                                    {previewReport.semester}
                                </p>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
                                <div>
                                    Nama: <b>{student.name}</b>
                                </div>
                                <div>NISN: {student.nisn}</div>
                                <div>
                                    Status Rapor:{" "}
                                    <b className="text-[#2563eb]">
                                        {previewReport.badge}
                                    </b>
                                </div>
                                <div>
                                    Peringkat: <b>{previewReport.rank}</b>
                                </div>
                            </div>

                            <div className="mt-5 rounded-xl bg-[#e8ecf2] p-4 border border-[#d5dce6]">
                                <p className="font-semibold text-[#334155]">
                                    Rangkuman Hasil Capaian:
                                </p>
                                <p className="mt-1 text-[#475569]">
                                    Siswa menunjukkan pemahaman yang sangat
                                    konsisten dengan rata-rata kumulatif{" "}
                                    <b>{previewReport.average}</b> serta rekor
                                    kehadiran mencapai{" "}
                                    <b>{previewReport.attendance}</b>.
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 flex justify-end gap-2 border-t border-[#d5dce6] pt-3">
                            <button
                                type="button"
                                onClick={() => setPreviewReport(null)}
                                className="rounded-full bg-[#e8ecf2] px-5 py-2 text-xs font-bold text-[#334155]"
                            >
                                Tutup
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    toast.info(
                                        `Mengunduh berkas ${previewReport.semester}...`,
                                    )
                                }
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow"
                            >
                                <Download size={13} /> Unduh PDF
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { usePage, router } from "@inertiajs/react";
import {
    Search,
    CheckCircle2,
    FileText,
    Download,
    Eye,
    Check,
    X,
    Filter,
} from "lucide-react";

interface LeaveRequest {
    id: string;
    studentName: string;
    nisn: string;
    category: "Sakit" | "Izin Dispensasi";
    dateRange: string;
    reason: string;
    documentFile: string;
    status: "Menunggu" | "Disetujui" | "Ditolak";
}

interface StudentAttendanceSummary {
    id: string;
    name: string;
    nisn: string;
    hadir: number;
    izin: number;
    sakit: number;
    alpa: number;
    totalSessions: number;
}

interface MyClassInfo {
    id: number;
    name: string;
}

interface ActiveYearInfo {
    id: number;
    name: string;
}

interface PresensiKelasPageProps extends Record<string, unknown> {
    myClass: MyClassInfo | null;
    activeYear: ActiveYearInfo | null;
    leaveRequests: LeaveRequest[];
    attendanceSummary: StudentAttendanceSummary[];
    classSummary: {
        totalHadir: number;
        totalIzin: number;
        totalSakit: number;
        totalAlpa: number;
        rate: number;
    };
}

export default function PresensiKelasPage() {
    const {
        myClass,
        activeYear,
        leaveRequests = [],
        attendanceSummary = [],
        classSummary,
    } = usePage<PresensiKelasPageProps>().props;

    const [selectedMonth, setSelectedMonth] = useState("Semua");
    const [searchQuery, setSearchQuery] = useState("");
    const [feedback, setFeedback] = useState("");
    const [selectedDoc, setSelectedDoc] = useState<LeaveRequest | null>(null);

    const months = ["Semua", "Oktober", "September", "Agustus"];

    const handleApprove = (id: string) => {
        router.patch(
            `/wali-kelas/leave-requests/${id}/approve`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setFeedback(
                        "Pengajuan surat izin telah diverifikasi & disetujui.",
                    );
                    setTimeout(() => setFeedback(""), 3500);
                },
                onError: () => {
                    setFeedback(
                        "Gagal menyetujui pengajuan. Pastikan Anda wali kelas siswa ini.",
                    );
                    setTimeout(() => setFeedback(""), 3500);
                },
            },
        );
    };

    const handleReject = (id: string) => {
        router.patch(
            `/wali-kelas/leave-requests/${id}/reject`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setFeedback("Pengajuan surat izin ditolak.");
                    setTimeout(() => setFeedback(""), 3500);
                },
                onError: () => {
                    setFeedback("Gagal menolak pengajuan izin.");
                    setTimeout(() => setFeedback(""), 3500);
                },
            },
        );
    };

    const filteredAttendance = useMemo(() => {
        return attendanceSummary.filter(
            (s) =>
                s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.nisn.includes(searchQuery),
        );
    }, [attendanceSummary, searchQuery]);

    return (
        <section className="space-y-6">
            {/* HEADER SECTION */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        {myClass ? `Rombel Binaan • ${myClass.name}` : "Rombel Binaan: Belum ditugaskan"}
                    </span>
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
                        Rekap Presensi & Verifikasi Izin Kelas
                    </h1>
                    <p className="mt-0.5 text-xs text-[#475569]">
                        Pantau akumulasi kehadiran seluruh siswa dan verifikasi dokumen
                        permohonan izin/sakit.
                    </p>
                </div>

                {/* EXPORT CSV BUTTON */}
                <button
                    type="button"
                    onClick={() => toast.info("Mengunduh Rekap Presensi (.CSV)...")}
                    className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#0f172a] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] transition hover:text-[#0f172a] sm:self-auto"
                >
                    <Download size={14} />
                    Ekspor Presensi CSV
                </button>
            </div>

            {/* TOP SUMMARY ARRAY METRICS */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {[
                    {
                        label: "Rata-rata Kehadiran",
                        value: `${classSummary.rate}%`,
                        sub: "Akumulasi Rombel",
                        colorText: "text-[#2563eb]",
                        isAlert: false,
                    },
                    {
                        label: "Total Hadir",
                        value: classSummary.totalHadir,
                        sub: "Sesi Tatap Muka",
                        colorText: "text-[#0f172a]",
                        isAlert: false,
                    },
                    {
                        label: "Total Izin",
                        value: classSummary.totalIzin,
                        sub: "Dispensasi Resmi",
                        colorText: "text-[#475569]",
                        isAlert: false,
                    },
                    {
                        label: "Total Sakit",
                        value: classSummary.totalSakit,
                        sub: "Surat Dokter",
                        colorText: "text-[#d97706]",
                        isAlert: false,
                    },
                    {
                        label: "Total Alpa",
                        value: classSummary.totalAlpa,
                        sub: "Tanpa Keterangan",
                        colorText: "text-[#ef4444]",
                        isAlert: true,
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className={`rounded-2xl bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] ${
                            item.isAlert ? "border-l-4 border-[#ef4444]" : ""
                        }`}
                    >
                        <span className={`block text-[11px] font-bold ${item.colorText}`}>
                            {item.label}
                        </span>
                        <strong className={`mt-1 block text-2xl font-black ${item.colorText}`}>
                            {item.value}
                        </strong>
                        <span className={`text-[10px] ${item.isAlert ? "text-[#ef4444]" : "text-[#475569]"}`}>
                            {item.sub}
                        </span>
                    </div>
                ))}
            </div>

            {/* FEEDBACK ALERT */}
            {feedback && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#dbeafe] px-4 py-3 text-xs font-semibold text-[#2563eb] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                    <CheckCircle2 size={16} />
                    <span>{feedback}</span>
                </div>
            )}

            {/* VERIFIKASI PENGAJUAN SURAT IZIN / SAKIT SISWA */}
            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-6">
                <div className="flex flex-col gap-2 border-b border-[#d5dce6] pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                        <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#dbe8f5] text-[#0f172a]">
                            <FileText size={17} />
                        </span>
                        <div>
                            <h2 className="text-sm font-extrabold text-[#0f172a]">
                                Antrean Pengajuan Surat Izin & Dispensasi
                            </h2>
                            <span className="text-[11px] text-[#475569]">
                                Verifikasi dokumen pendukung agar status presensi siswa
                                diperbarui otomatis.
                            </span>
                        </div>
                    </div>
                    <span className="self-start whitespace-nowrap rounded-full bg-[#e0f2fe] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0284c7] sm:self-auto">
                        {leaveRequests.filter((r) => r.status === "Menunggu").length} Menunggu
                    </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {leaveRequests.length > 0 ? (
                        leaveRequests.map((req) => (
                            <div
                                key={req.id}
                                className="flex flex-col justify-between rounded-2xl bg-[#e8ecf2] p-4 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]"
                            >
                                <div>
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <strong className="block text-xs font-bold text-[#0f172a]">
                                                {req.studentName}
                                            </strong>
                                            <span className="text-[10px] text-[#64748b]">
                                                NISN: {req.nisn} • {req.dateRange}
                                            </span>
                                        </div>
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase ${
                                                req.status === "Disetujui"
                                                    ? "bg-[#dbeafe] text-[#2563eb]"
                                                    : req.status === "Ditolak"
                                                        ? "bg-[#fadbd8] text-[#e11d48]"
                                                        : "bg-[#fef3c7] text-[#b45309]"
                                            }`}
                                        >
                                            {req.status}
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                                        "{req.reason}"
                                    </p>

                                    {/* ATTACHMENT CHIP */}
                                    <button
                                        type="button"
                                        onClick={() => setSelectedDoc(req)}
                                        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3 py-1 text-[11px] font-bold text-[#0f172a] shadow-[2px_2px_4px_#c8cfd8,-2px_-2px_4px_#fff] hover:text-[#2563eb]"
                                    >
                                        <Eye size={12} />
                                        <span>{req.documentFile}</span>
                                    </button>
                                </div>

                                {/* ACTION APPROVE / REJECT */}
                                {req.status === "Menunggu" && (
                                    <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#d5dce6] pt-3">
                                        <button
                                            type="button"
                                            onClick={() => handleReject(req.id)}
                                            className="inline-flex items-center gap-1 rounded-full bg-[#fadbd8] px-3 py-1 text-[11px] font-bold text-[#e11d48] transition hover:bg-[#f8b4b4]"
                                        >
                                            <X size={12} /> Tolak
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleApprove(req.id)}
                                            className="inline-flex items-center gap-1 rounded-full bg-[#2563eb] px-3.5 py-1 text-[11px] font-bold text-white transition hover:bg-[#1d4ed8]"
                                        >
                                            <Check size={12} /> Setujui
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="sm:col-span-2 rounded-2xl bg-[#e8ecf2] p-8 text-center shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                            <FileText size={28} className="mx-auto text-[#94a3b8]" />
                            <p className="mt-2 text-xs font-bold text-[#0f172a]">Belum ada pengajuan izin</p>
                            <p className="mt-1 text-[11px] text-[#94a3b8]">Surat izin/sakit dari siswa akan muncul di sini.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* MASTER TABEL REKAPITULASI PRESENSI KELAS */}
            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-7">
                {/* SUBHEADER: SEARCH & MONTH FILTER */}
                <div className="flex flex-col gap-3 pb-5 sm:flex-row sm:items-center sm:justify-between border-b border-[#d5dce6]">
                    <div className="flex items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2 text-xs shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] w-full sm:w-80">
                        <Search size={15} className="text-[#475569]" />
                        <input
                            type="text"
                            placeholder="Cari siswa dalam rekap..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-transparent outline-none text-xs text-[#0f172a]"
                        />
                    </div>

                    <div className="flex items-center gap-1.5 rounded-full bg-[#e8ecf2] p-1 shadow-[inset_1px_1px_2px_#c8cfd8,inset_-1px_-1px_2px_#fff]">
                        {months.map((m) => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => setSelectedMonth(m)}
                                className={`rounded-full px-3.5 py-1 text-[11px] font-bold transition ${
                                    selectedMonth === m
                                        ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                        : "text-[#475569] hover:text-[#0f172a]"
                                }`}
                            >
                                {m}
                            </button>
                        ))}
                    </div>
                </div>

                {/* TABEL PRESENSI */}
                <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left">
                        <thead>
                            <tr className="border-b border-[#d5dce6] text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">
                                <th className="py-3 px-3">Nama Siswa</th>
                                <th className="py-3 px-2 text-center">Hadir</th>
                                <th className="py-3 px-2 text-center">Izin</th>
                                <th className="py-3 px-2 text-center">Sakit</th>
                                <th className="py-3 px-2 text-center">Alpa</th>
                                <th className="py-3 px-2 text-center">Tingkat Kehadiran</th>
                                <th className="py-3 px-3 text-center">Status Kelayakan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#d5dce6] text-xs">
                            {filteredAttendance.map((row) => {
                                const percentage =
                                    row.totalSessions > 0
                                        ? Math.round((row.hadir / row.totalSessions) * 1000) / 10
                                        : 0;
                                const isWarning = percentage < 75;

                                return (
                                    <tr key={row.id} className="transition hover:bg-white/30">
                                        <td className="py-3.5 px-3">
                                            <strong className="block font-bold text-[#0f172a]">
                                                {row.name}
                                            </strong>
                                            <span className="text-[10px] text-[#64748b]">
                                                NISN: {row.nisn}
                                            </span>
                                        </td>

                                        <td className="py-3.5 px-2 text-center font-bold text-[#2563eb]">
                                            {row.hadir}
                                        </td>
                                        <td className="py-3.5 px-2 text-center font-semibold text-[#0f172a]">
                                            {row.izin}
                                        </td>
                                        <td className="py-3.5 px-2 text-center font-semibold text-[#475569]">
                                            {row.sakit}
                                        </td>
                                        <td className="py-3.5 px-2 text-center font-extrabold text-[#ef4444]">
                                            {row.alpa}
                                        </td>

                                        <td className="py-3.5 px-2 text-center">
                                            <strong
                                                className={`text-sm font-extrabold ${
                                                    isWarning ? "text-[#e11d48]" : "text-[#0f172a]"
                                                }`}
                                            >
                                                {percentage}%
                                            </strong>
                                        </td>

                                        <td className="py-3.5 px-3 text-center">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold ${
                                                    isWarning
                                                        ? "bg-[#fadbd8] text-[#e11d48]"
                                                        : "bg-[#dbeafe] text-[#2563eb]"
                                                }`}
                                            >
                                                {isWarning ? "Risiko (<75%)" : "Memenuhi Syarat"}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL PREVIEW SURAT BUKTI */}
            {selectedDoc && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase text-[#475569]">
                                    Pratinjau Dokumen
                                </span>
                                <h3 className="text-sm font-extrabold text-[#0f172a]">
                                    {selectedDoc.documentFile}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedDoc(null)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="mt-4 flex flex-col items-center justify-center rounded-2xl bg-[#e8ecf2] p-8 text-center shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                            <FileText size={48} className="text-[#0f172a]" />
                            <p className="mt-3 text-xs font-bold text-[#0f172a]">
                                {selectedDoc.studentName}
                            </p>
                            <span className="text-[11px] text-[#475569]">
                                {selectedDoc.reason}
                            </span>
                        </div>

                        <div className="mt-5 flex justify-end gap-2 border-t border-[#d5dce6] pt-3">
                            <button
                                type="button"
                                onClick={() =>
                                    toast.info(`Mengunduh berkas ${selectedDoc.documentFile}...`)
                                }
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-2 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8]"
                            >
                                <Download size={13} /> Unduh Berkas
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
import {
    CheckCircle2,
    FileCheck2,
    Stethoscope,
    CircleAlert,
    Info,
    Send,
    DoorOpen,
    X,
    Upload,
} from "lucide-react";
import { Card } from "@/Components/ui/Card";
import { useAttendance } from "@/hooks/siswa/useAttendance";

export default function AttendancePage() {
    const {
        selectedMonth,
        setSelectedMonth,
        monthFilters,
        summaryCounts,
        metrics,
        records,
        leaveRequests,
        isModalOpen,
        setIsModalOpen,
        feedback,
        processing,
        submitLeaveRequest,
    } = useAttendance();

    const attendanceSummary = [
        {
            id: 1,
            label: "Hadir Fisik",
            value: String(summaryCounts.present),
            unit: "Sesi",
            description: `${metrics.rate}% Partisipasi Kelas`,
            icon: CheckCircle2,
            color: "navy",
        },
        {
            id: 2,
            label: "Izin / Dispensasi",
            value: String(summaryCounts.permission),
            unit: "Sesi",
            description: "Disetujui Wali Kelas",
            icon: FileCheck2,
            color: "gray",
        },
        {
            id: 3,
            label: "Sakit (Dokter)",
            value: String(summaryCounts.sick),
            unit: "Sesi",
            description: "Terverifikasi Surat Dokter",
            icon: Stethoscope,
            color: "gray",
        },
        {
            id: 4,
            label: "Alpa (Tanpa Keterangan)",
            value: String(summaryCounts.absent),
            unit: "Sesi",
            description: "Catatan Presensi Guru",
            icon: CircleAlert,
            color: "navy",
        },
    ];

    const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const category = String(form.get("category"));
        const date = String(form.get("date"));
        const reason = String(form.get("reason"));
        const attachment = form.get("attachment");

        submitLeaveRequest({
            category,
            date,
            reason,
            attachment:
                attachment instanceof File && attachment.size > 0
                    ? attachment
                    : null,
        });
    };

    return (
        <div className="space-y-6">
            {/* HEADER */}
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                            Tahun Ajaran 2024/2025 • Semester Ganjil
                        </span>
                    </div>

                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#0f172a] md:text-[34px]">
                        Presensi & Kehadiran
                    </h1>

                    <p className="mt-1 max-w-md text-xs leading-relaxed text-[#64748b]">
                        Monitoring catatan kehadiran kelas dan riwayat izin
                        semester aktif siswa.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-[#e8ecf2] px-4 py-2.5 text-[11px] font-medium text-[#475569] shadow-[4px_4px_9px_#c8cfd8,-4px_-4px_9px_#fff]">
                        <span className="mr-1 text-[#0f172a]">◉</span>
                        NISN: 0064928172
                    </span>

                    <button
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        className="inline-flex items-center gap-2 rounded-full bg-[#2563eb] px-4 py-2.5 text-[11px] font-semibold text-white shadow-[4px_4px_9px_#c8cfd8] transition hover:bg-[#1d4ed8]"
                    >
                        <Send size={13} />
                        Ajukan Surat Izin / Sakit
                    </button>
                </div>
            </div>

            {/* FEEDBACK ALERT */}
            {feedback && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#dbeafe] px-4 py-3 text-xs font-semibold text-[#2563eb] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                    <CheckCircle2 size={16} />
                    <span>{feedback}</span>
                </div>
            )}

            {/* TOP SECTION: KIRI (DONUT AKUMULATIF) & KANAN (SUMMARY STATS) */}
            <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.45fr]">
                {/* STATISTIK AKUMULATIF */}
                <Card className="h-fit">
                    <div className="p-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-medium uppercase tracking-wider text-[#475569]">
                                Statistik Akumulatif
                            </span>
                            <span className="whitespace-nowrap rounded-full bg-[#dbeafe] px-3 py-1 text-[10px] font-semibold text-[#0f172a]">
                                <span className="mr-1">●</span>
                                Status:{" "}
                                {metrics.rate >= 90
                                    ? "Sangat Disiplin"
                                    : "Perlu Ditingkatkan"}
                            </span>
                        </div>

                        <div className="my-6 flex justify-center">
                            <div className="relative grid h-36 w-36 place-items-center rounded-full bg-[#e8ecf2] shadow-[inset_7px_7px_14px_#c8cfd8,inset_-7px_-7px_14px_#fff]">
                                <div className="absolute inset-[-2px] rounded-full border-[8px] border-[#e8ecf2]" />
                                <div className="text-center">
                                    <div className="flex items-baseline justify-center">
                                        <strong className="text-3xl font-bold tracking-tight text-[#0f172a]">
                                            {metrics.rate}
                                        </strong>
                                        <span className="text-base font-bold text-[#0f172a]">
                                            %
                                        </span>
                                    </div>
                                    <p className="text-[11px] uppercase tracking-wide text-[#64748b]">
                                        Tingkat Kehadiran
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="pb-2 text-center">
                            <h3 className="text-base font-bold text-[#0f172a]">
                                Kehadiran Semester Ganjil
                            </h3>
                            <p className="mx-auto mt-1 max-w-xs text-[11px] leading-relaxed text-[#64748b]">
                                {summaryCounts.present} dari total{" "}
                                {metrics.total} sesi tatap muka kalender
                                akademik telah terpenuhi.
                            </p>
                        </div>
                    </div>
                </Card>

                {/* RIGHT STATISTICS GRID */}
                <div className="grid grid-cols-2 gap-4">
                    {attendanceSummary.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Card key={item.id}>
                                <div className="flex h-full min-h-[100px] flex-col justify-between">
                                    <div className="flex items-start justify-between">
                                        <span className="text-[11px] text-[#475569]">
                                            {item.label}
                                        </span>
                                        <span className="grid h-7 w-7 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]">
                                            <Icon size={13} />
                                        </span>
                                    </div>

                                    <div className="mt-2 flex items-baseline gap-1">
                                        <strong className="text-3xl font-bold text-[#0f172a]">
                                            {item.value}
                                        </strong>
                                        <span className="text-[10px] text-[#475569]">
                                            {item.unit}
                                        </span>
                                    </div>

                                    <p
                                        className={`mt-1 text-[11px] ${
                                            item.color === "navy"
                                                ? "text-[#0f172a] font-semibold"
                                                : "text-[#475569]"
                                        }`}
                                    >
                                        <span className="mr-1">●</span>
                                        {item.description}
                                    </p>
                                </div>
                            </Card>
                        );
                    })}

                    {/* ABSENCE LIMIT */}
                    <div className="col-span-2">
                        <Card>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]">
                                        <Info size={14} />
                                    </span>
                                    <div>
                                        <p className="text-[11px] font-semibold text-[#475569]">
                                            Batas Maksimal Ketidakhadiran
                                        </p>
                                        <p className="mt-0.5 max-w-lg text-[11px] leading-relaxed text-[#64748b]">
                                            Maksimum dispensasi & sakit per
                                            semester adalah{" "}
                                            {metrics.maxAllowance} hari efektif
                                            (SK Dirjen No. 44).
                                        </p>
                                    </div>
                                </div>

                                <span className="flex w-fit items-center gap-2 rounded-full bg-[#e8ecf2] px-3.5 py-2 text-[10px] text-[#475569] shadow-[inset_1px_1px_3px_#c8cfd8,inset_-1px_-1px_3px_#fff]">
                                    Tersisa{" "}
                                    <strong className="text-[#0f172a]">
                                        {metrics.remainingDays}
                                    </strong>{" "}
                                    Hari
                                </span>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>

            {/* CATATAN KEHADIRAN TERBARU */}
            <Card>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-base font-bold text-[#0f172a]">
                            Catatan Kehadiran Terbaru
                        </h2>
                        <p className="mt-0.5 text-[11px] text-[#64748b]">
                            Log autentikasi presensi tatap muka dan verifikasi
                            gerbang sekolah.
                        </p>
                    </div>

                    {/* MONTH FILTER */}
                    <div className="flex w-fit flex-wrap rounded-full bg-[#e8ecf2] p-1 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                        {monthFilters.map((month) => (
                            <button
                                key={month}
                                type="button"
                                onClick={() => setSelectedMonth(month)}
                                className={`rounded-full px-4 py-1.5 text-[10px] font-semibold transition ${
                                    selectedMonth === month
                                        ? "bg-[#e8ecf2] text-[#0f172a] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                                        : "text-[#64748b] hover:text-[#0f172a]"
                                }`}
                            >
                                {month}
                            </button>
                        ))}
                    </div>
                </div>

                {/* LOG RECORDS LIST */}
                <div className="mt-5 space-y-3">
                    {records.map((record) => (
                        <div
                            key={record.id}
                            className="flex flex-col gap-3 rounded-[20px] bg-[#e8ecf2] px-4 py-3 shadow-[4px_4px_9px_#c8cfd8,-4px_-4px_9px_#fff] transition hover:-translate-y-[1px] sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8ecf2] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]">
                                    {record.type === "permission" ? (
                                        <FileCheck2
                                            size={16}
                                            className="text-[#475569]"
                                        />
                                    ) : (
                                        <DoorOpen
                                            size={16}
                                            className="text-[#2563eb]"
                                        />
                                    )}
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[12px] font-bold text-[#0f172a]">
                                        {record.date}
                                    </p>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                                <div className="text-right">
                                    <p className="text-[12px] text-[#64748b]">
                                        {record.activity}
                                    </p>
                                </div>

                                <span
                                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-semibold ${
                                        record.type === "permission"
                                            ? "bg-[#e8ecf2] text-[#475569]"
                                            : "bg-[#dbeafe] text-[#2563eb]"
                                    }`}
                                >
                                    <span>●</span>
                                    {record.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            {/* RIWAYAT PENGAJUAN IZIN / SAKIT */}
            <Card>
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-bold text-[#0f172a]">
                            Riwayat Pengajuan Izin / Sakit
                        </h2>
                        <p className="mt-0.5 text-[11px] text-[#64748b]">
                            Status verifikasi wali kelas atas pengajuan Anda.
                        </p>
                    </div>
                    <span className="rounded-full bg-[#dbeafe] px-3 py-1 text-[10px] font-semibold text-[#2563eb]">
                        {leaveRequests.length} Pengajuan
                    </span>
                </div>

                <div className="mt-4 space-y-3">
                    {leaveRequests.length === 0 ? (
                        <div className="rounded-[20px] bg-[#e8ecf2] px-4 py-8 text-center shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                            <FileCheck2
                                size={26}
                                className="mx-auto text-[#94a3b8]"
                            />
                            <p className="mt-2 text-xs font-bold text-[#0f172a]">
                                Belum ada pengajuan izin
                            </p>
                        </div>
                    ) : (
                        leaveRequests.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-col gap-3 rounded-[20px] bg-[#e8ecf2] px-4 py-3 shadow-[4px_4px_9px_#c8cfd8,-4px_-4px_9px_#fff] sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <strong className="text-[12px] font-bold text-[#0f172a]">
                                            {item.category}
                                        </strong>
                                        <span className="text-[10px] text-[#64748b]">
                                            • {item.dateRange ?? item.date}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-[11px] leading-relaxed text-[#475569]">
                                        {item.reason}
                                    </p>
                                </div>
                                <span
                                    className={`w-fit rounded-full px-3 py-1 text-[11px] font-semibold ${
                                        item.status === "Disetujui"
                                            ? "bg-[#dbeafe] text-[#2563eb]"
                                            : item.status === "Ditolak"
                                              ? "bg-[#fadbd8] text-[#e11d48]"
                                              : "bg-[#fef3c7] text-[#b45309]"
                                    }`}
                                >
                                    {item.status}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </Card>

            {/* MODAL PENGAJUAN SURAT IZIN / SAKIT */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#e8ecf2] p-6 shadow-2xl">
                        <div className="flex items-start justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0f172a]">
                                    Layanan Siswa
                                </span>
                                <h3 className="mt-1 text-base font-bold text-[#0f172a]">
                                    Pengajuan Surat Izin / Sakit
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#64748b] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleFormSubmit}
                            className="mt-4 space-y-3"
                        >
                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Jenis Permohonan
                                </label>
                                <select
                                    name="category"
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                >
                                    <option value="Sakit">
                                        Sakit (Melampirkan Surat Dokter)
                                    </option>
                                    <option value="Izin Dispensasi">
                                        Izin Dispensasi / Urusan Keluarga
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Tanggal Ketidakhadiran
                                </label>
                                <input
                                    type="date"
                                    name="date"
                                    defaultValue={
                                        new Date().toISOString().slice(0, 10)
                                    }
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Uraian Alasan
                                </label>
                                <textarea
                                    name="reason"
                                    placeholder="Tuliskan keterangan sakit atau izin..."
                                    rows={2}
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Unggah Berkas Pendukung (Surat Dokter /
                                    Bukti)
                                </label>
                                <div className="mt-1 flex items-center gap-2 rounded-2xl bg-[#e8ecf2] p-2.5 text-xs text-[#475569] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                    <Upload
                                        size={14}
                                        className="text-[#0f172a]"
                                    />
                                    <input
                                        type="file"
                                        name="attachment"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        className="text-xs file:hidden"
                                    />
                                </div>
                            </div>

                            <div className="mt-5 flex justify-end gap-2 border-t border-[#d5dce6] pt-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="rounded-full px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-white/60"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Send size={13} />
                                    {processing ? "Mengirim..." : "Kirim Pengajuan"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

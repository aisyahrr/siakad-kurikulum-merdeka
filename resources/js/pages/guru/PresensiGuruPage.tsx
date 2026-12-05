import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
    CheckCircle2,
    Save,
    Search,
    CheckCheck,
    AlertCircle,
    Users,
} from "lucide-react";
import { usePage } from "@inertiajs/react";
import { Header } from "./shared";

type AttendanceStatus = "Hadir" | "Izin" | "Sakit" | "Alpa" | "Terlambat";

interface Assignment {
    id: string;
    subjectId: string;
    subjectName: string;
    rombelId: string;
    rombelName: string;
}

interface StudentAttendance {
    studentId: string;
    studentName: string;
    nisn: string;
    status: AttendanceStatus;
    note: string;
}

interface PageProps {
    assignments?: Assignment[];
}

interface AttendanceResponse {
    session: {
        id: number | null;
        status: "open" | "closed";
        topic: string | null;
        start_time: string | null;
    };
    students: StudentAttendance[];
}

const getToday = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const statusOptions: {
    value: AttendanceStatus;
    label: string;
    color: string;
}[] = [
    {
        value: "Hadir",
        label: "H",
        color: "bg-[#2563eb] text-white",
    },
    {
        value: "Izin",
        label: "I",
        color: "bg-[#2563eb] text-white",
    },
    {
        value: "Sakit",
        label: "S",
        color: "bg-[#475569] text-white",
    },
    {
        value: "Alpa",
        label: "A",
        color: "bg-[#ef4444] text-white",
    },
    {
        value: "Terlambat",
        label: "T",
        color: "bg-[#d97706] text-white",
    },
];

export default function PresensiGuruPage() {
    const page = usePage();
    const { assignments = [] } = page.props as unknown as PageProps;

    const [assignmentId, setAssignmentId] = useState(assignments[0]?.id ?? "");

    const [date, setDate] = useState(getToday());
    const [searchQuery, setSearchQuery] = useState("");
    const [records, setRecords] = useState<StudentAttendance[]>([]);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [sessionStatus, setSessionStatus] = useState<"open" | "closed">(
        "open",
    );

    const selected = assignments.find((item) => item.id === assignmentId);

    // Ambil data siswa dan presensi berdasarkan penugasan serta tanggal.
    useEffect(() => {
        if (!assignmentId || !date) {
            setRecords([]);
            return;
        }

        let cancelled = false;

        const loadAttendance = async () => {
            setLoading(true);
            setError("");
            setMessage("");
            setRecords([]);
            setSessionStatus("open");

            try {
                const response = await axios.get<AttendanceResponse>(
                    `/guru/presensi/${assignmentId}/data`,
                    {
                        params: { date },
                    },
                );

                if (cancelled) return;

                setRecords(response.data.students);
                setSessionStatus(response.data.session.status);
            } catch (err) {
                if (cancelled) return;

                setError(
                    axios.isAxiosError(err)
                        ? (err.response?.data?.message ??
                              "Gagal mengambil data presensi dari server.")
                        : "Terjadi kesalahan saat mengambil data presensi.",
                );
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        loadAttendance();

        return () => {
            cancelled = true;
        };
    }, [assignmentId, date]);

    // Ubah status kehadiran.
    const handleStatusChange = (
        studentId: string,
        status: AttendanceStatus,
    ) => {
        setRecords((prev) =>
            prev.map((row) =>
                row.studentId === studentId ? { ...row, status } : row,
            ),
        );
    };

    // Ubah catatan siswa.
    const handleNoteChange = (studentId: string, note: string) => {
        setRecords((prev) =>
            prev.map((row) =>
                row.studentId === studentId ? { ...row, note } : row,
            ),
        );
    };

    // Setel semua siswa menjadi hadir.
    const handleSetAllPresent = () => {
        setRecords((prev) =>
            prev.map((row) => ({
                ...row,
                status: "Hadir",
            })),
        );
    };

    // Statistik presensi realtime.
    const stats = useMemo(() => {
        const total = records.length;
        const hadir = records.filter((r) => r.status === "Hadir").length;
        const izin = records.filter((r) => r.status === "Izin").length;
        const sakit = records.filter((r) => r.status === "Sakit").length;
        const alpa = records.filter((r) => r.status === "Alpa").length;
        const terlambat = records.filter(
            (r) => r.status === "Terlambat",
        ).length;

        const rate = total > 0 ? Math.round((hadir / total) * 1000) / 10 : 0;

        return {
            total,
            hadir,
            izin,
            sakit,
            alpa,
            terlambat,
            rate,
        };
    }, [records]);

    // Simpan seluruh presensi ke database.
    const handleSubmit = async () => {
        if (!selected || records.length === 0) return;

        if (sessionStatus === "closed") {
            setError("Sesi presensi sudah ditutup.");
            return;
        }

        setSaving(true);
        setError("");
        setMessage("");

        try {
            const response = await axios.post(
                `/guru/presensi/${assignmentId}`,
                {
                    attendance_date: date,
                    start_time: null,
                    topic: null,
                    records: records.map((row) => ({
                        student_id: Number(row.studentId),
                        status: row.status,
                        note: row.note.trim() || null,
                    })),
                },
            );

            setMessage(response.data.message);
        } catch (err) {
            setError(
                axios.isAxiosError(err)
                    ? (err.response?.data?.message ??
                          "Gagal menyimpan presensi. Periksa kembali data yang dikirim.")
                    : "Terjadi kesalahan saat menyimpan presensi.",
            );
        } finally {
            setSaving(false);
        }
    };

    const filteredRecords = records.filter((row) =>
        row.studentName.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    return (
        <section className="space-y-6">
            <Header
                title="Presensi Siswa per Pertemuan"
                description="Pencatatan kehadiran sesi kelas terhubung otomatis dengan laporan presensi akumulatif wali kelas."
            />

            {/* TOP FILTER & STATISTICS */}
            <div className="grid items-start gap-4 lg:grid-cols-[1.2fr_1fr]">
                <div className="flex flex-col gap-3 rounded-2xl bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1 pr-2">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                            Mata Pelajaran & Rombel
                        </span>

                        <select
                            className="mt-1 w-full cursor-pointer bg-transparent text-xs font-bold text-[#0f172a] outline-none disabled:opacity-50"
                            value={assignmentId}
                            onChange={(e) => setAssignmentId(e.target.value)}
                            disabled={
                                loading || saving || assignments.length === 0
                            }
                        >
                            {assignments.length === 0 && (
                                <option value="">Belum ada penugasan</option>
                            )}

                            {assignments.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.subjectName} — {item.rombelName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="shrink-0 border-t border-[#d5dce6] pt-2 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                            Tanggal Sesi
                        </span>

                        <input
                            type="date"
                            className="mt-1 cursor-pointer bg-transparent text-xs font-bold text-[#0f172a] outline-none"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            disabled={loading || saving}
                        />
                    </div>
                </div>

                {/* STATISTICS */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                        {
                            label: "Hadir",
                            value: stats.hadir,
                            color: "text-[#2563eb]",
                        },
                        {
                            label: "Izin",
                            value: stats.izin,
                            color: "text-[#0f172a]",
                        },
                        {
                            label: "Sakit",
                            value: stats.sakit,
                            color: "text-[#475569]",
                        },
                        {
                            label: "Alpa",
                            value: stats.alpa,
                            color: "text-[#ef4444]",
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="rounded-2xl bg-[#e8ecf2] p-3 text-center shadow-[4px_4px_9px_#c8cfd8,-4px_-4px_9px_#fff]"
                        >
                            <span
                                className={`block text-[10px] font-bold ${item.color}`}
                            >
                                {item.label}
                            </span>
                            <b
                                className={`mt-0.5 block text-lg font-extrabold ${item.color}`}
                            >
                                {item.value}
                            </b>
                        </div>
                    ))}
                </div>
            </div>

            {/* FEEDBACK */}
            {message && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#dbeafe] px-4 py-3 text-xs font-semibold text-[#2563eb] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                    <CheckCircle2 size={16} />
                    <span>{message}</span>
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#fadbd8] px-4 py-3 text-xs font-semibold text-[#e11d48] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                    <AlertCircle size={16} />
                    <span>{error}</span>
                </div>
            )}

            {/* ATTENDANCE TABLE */}
            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-7">
                <div className="flex flex-col gap-3 border-b border-[#d5dce6] pb-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex w-full items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2 text-xs shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] sm:w-72">
                        <Search size={15} className="text-[#475569]" />

                        <input
                            type="text"
                            placeholder="Cari siswa di rombel ini..."
                            className="w-full bg-transparent text-xs text-[#0f172a] outline-none"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            disabled={!assignmentId}
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={handleSetAllPresent}
                            disabled={
                                loading ||
                                saving ||
                                records.length === 0 ||
                                sessionStatus === "closed"
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-2 text-xs font-bold text-[#2563eb] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <CheckCheck size={14} />
                            Setel Semua Hadir
                        </button>

                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={
                                loading ||
                                saving ||
                                records.length === 0 ||
                                sessionStatus === "closed"
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_6px_#c8cfd8] transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Save size={14} />
                            {saving ? "Menyimpan..." : "Simpan Presensi Sesi"}
                        </button>
                    </div>
                </div>

                {/* SESSION STATUS */}
                {sessionStatus === "closed" && (
                    <div className="mt-4 rounded-xl bg-[#fadbd8] px-4 py-3 text-xs font-semibold text-[#e11d48]">
                        Sesi presensi tanggal ini sudah ditutup dan tidak dapat
                        diubah.
                    </div>
                )}

                {/* SUMMARY */}
                {!loading && records.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-[#475569]">
                        <span className="inline-flex items-center gap-1">
                            <Users size={13} />
                            {stats.total} siswa
                        </span>
                        <span>
                            Terlambat: <b>{stats.terlambat}</b>
                        </span>
                        <span>
                            Persentase hadir: <b>{stats.rate}%</b>
                        </span>
                    </div>
                )}

                {/* LOADING */}
                {loading && (
                    <div className="flex flex-col items-center justify-center gap-3 py-12 text-xs text-[#475569]">
                        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#c8cfd8] border-t-[#0f172a]" />
                        Memuat data presensi...
                    </div>
                )}

                {/* TABLE */}
                {!loading && (
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[680px] text-left">
                            <thead>
                                <tr className="border-b border-[#d5dce6] text-[11px] font-extrabold uppercase tracking-wider text-[#475569]">
                                    <th className="px-3 py-3">No</th>
                                    <th className="px-3 py-3">Nama Siswa</th>
                                    <th className="px-3 py-3 text-center">
                                        Status Kehadiran
                                    </th>
                                    <th className="px-3 py-3">
                                        Catatan Khusus Guru
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#d5dce6] text-xs">
                                {filteredRecords.map((row, index) => (
                                    <tr
                                        key={row.studentId}
                                        className="transition hover:bg-white/30"
                                    >
                                        <td className="px-3 py-3.5 font-semibold text-[#475569]">
                                            {index + 1}
                                        </td>

                                        <td className="px-3 py-3.5">
                                            <strong className="block font-bold text-[#0f172a]">
                                                {row.studentName}
                                            </strong>
                                            <span className="text-[11px] text-[#64748b]">
                                                NISN: {row.nisn}
                                            </span>
                                        </td>

                                        <td className="px-3 py-3.5 text-center">
                                            <div className="inline-flex items-center gap-1 rounded-full bg-[#e8ecf2] p-1 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                                {statusOptions.map((option) => (
                                                    <button
                                                        key={option.value}
                                                        type="button"
                                                        title={option.value}
                                                        onClick={() =>
                                                            handleStatusChange(
                                                                row.studentId,
                                                                option.value,
                                                            )
                                                        }
                                                        disabled={
                                                            saving ||
                                                            sessionStatus ===
                                                                "closed"
                                                        }
                                                        className={`h-7 w-7 rounded-full text-xs font-extrabold transition disabled:cursor-not-allowed ${
                                                            row.status ===
                                                            option.value
                                                                ? `${option.color} shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]`
                                                                : "text-[#475569] hover:bg-white/60"
                                                        }`}
                                                    >
                                                        {option.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </td>

                                        <td className="px-3 py-3.5">
                                            <input
                                                type="text"
                                                placeholder="Catatan guru..."
                                                value={row.note}
                                                onChange={(e) =>
                                                    handleNoteChange(
                                                        row.studentId,
                                                        e.target.value,
                                                    )
                                                }
                                                disabled={
                                                    saving ||
                                                    sessionStatus === "closed"
                                                }
                                                className="w-full rounded-xl bg-[#e8ecf2] px-3 py-1.5 text-xs text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none placeholder:text-[#94a3b8] disabled:opacity-60"
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* EMPTY STATE */}
                {!loading && filteredRecords.length === 0 && (
                    <div className="py-10 text-center text-xs text-[#64748b]">
                        <AlertCircle
                            size={24}
                            className="mx-auto mb-2 text-[#94a3b8]"
                        />

                        {!selected
                            ? "Belum ada penugasan mengajar."
                            : records.length === 0
                              ? "Belum ada siswa aktif pada rombel ini."
                              : `Tidak ada siswa yang cocok dengan pencarian "${searchQuery}".`}
                    </div>
                )}
            </div>
        </section>
    );
}

import { useMemo, useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import {
    Users,
    BarChart3,
    AlertTriangle,
    Clock,
    Phone,
    MessageSquare,
    ExternalLink,
} from "lucide-react";

type RiskFilter = "Semua" | "Presensi" | "Akademik";

interface AtRiskStudent {
    id: string;
    name: string;
    nisn: string;
    avatarLetter: string;
    riskFactor: string;
    attendanceRate: number;
    averageScore: number;
    parentPhone: string;
}

interface MyClassInfo {
    id: number;
    name: string;
}

interface ActiveYearInfo {
    id: number;
    name: string;
    semester: string | null;
}

interface DashboardWaliPageProps extends Record<string, unknown> {
    myClass: MyClassInfo | null;
    activeYear: ActiveYearInfo | null;
    metrics: {
        total_students: number;
        average_score: number;
        attendance_rate: number;
        at_risk_count: number;
    };
    atRiskStudents: AtRiskStudent[];
}

export default function DashboardWaliPage() {
    const {
        myClass,
        activeYear,
        metrics,
        atRiskStudents = [],
    } = usePage<DashboardWaliPageProps>().props;

    const [selectedRiskFilter, setSelectedRiskFilter] =
        useState<RiskFilter>("Semua");

    const filteredRisks = useMemo(() => {
        return atRiskStudents.filter((student) => {
            if (selectedRiskFilter === "Presensi") {
                return student.attendanceRate < 75;
            }
            if (selectedRiskFilter === "Akademik") {
                return student.averageScore < 70;
            }
            return true;
        });
    }, [atRiskStudents, selectedRiskFilter]);

    const handleOpenWhatsApp = (
        phone: string,
        studentName: string,
        reason: string,
    ) => {
        if (!phone) return;

        const message = [
            `Yth. Orang Tua/Wali dari ${studentName},`,
            "",
            "Kami dari pihak sekolah ingin menginformasikan perkembangan ananda terkait:",
            reason,
            "",
            "Mohon kesediaan waktu untuk berdiskusi lebih lanjut.",
            "Terima kasih.",
        ].join("\n");

        const normalizedPhone = phone.replace(/\D/g, "");

        if (!normalizedPhone) return;

        const url = `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
        window.open(url, "_blank", "noopener,noreferrer");
    };

    const metricCards = [
        {
            label: "Total Siswa Rombel",
            value: metrics?.total_students?.toLocaleString("id-ID") ?? "—",
            icon: Users,
            sub: "Data dari kelas binaan aktif",
        },
        {
            label: "Rata-rata Nilai Kelas",
            value: metrics?.average_score != null ? metrics.average_score.toFixed(1) : "—",
            icon: BarChart3,
            sub: "Target KKTP mengikuti pengaturan sekolah",
        },
        {
            label: "Tingkat Kehadiran",
            value: metrics?.attendance_rate != null ? `${metrics.attendance_rate.toFixed(1)}%` : "—",
            icon: Clock,
            sub: "Akumulasi periode berjalan",
        },
        {
            label: "Perlu Perhatian Khusus",
            value: metrics ? `${metrics.at_risk_count} Siswa` : "—",
            icon: AlertTriangle,
            sub: "Terdeteksi berisiko",
            alert: true,
        },
    ];

    return (
        <section className="space-y-6">
            <Head title="Dashboard Wali Kelas | SMK Jeguk Korea" />
            {/* HEADER */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        {myClass
                            ? `Rombel Binaan: ${myClass.name} • ${activeYear?.name ?? "Tahun Ajaran Aktif"}`
                            : "Rombel Binaan: Belum ditugaskan"}
                    </span>

                    <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
                        Dashboard Monitoring Kelas
                    </h1>

                    <p className="mt-0.5 text-xs text-[#475569]">
                        Pantau kondisi akademik, kedisiplinan, dan mitigasi dini
                        risiko siswa binaan.
                    </p>
                </div>

                <Link
                    href="/guru"
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#e8ecf2] px-4 py-2.5 text-xs font-bold text-[#0f172a] shadow-[4px_4px_10px_#c8cfd8,-4px_-4px_10px_#fff] transition hover:text-[#0f172a]"
                >
                    <span>Pindah ke Ruang Guru</span>
                    <ExternalLink size={14} />
                </Link>
            </div>

            {/* EMPTY CLASS STATE */}
            {!myClass && (
                <div className="rounded-2xl border border-dashed border-[#94a3b8] bg-[#e8ecf2] p-6 text-center">
                    <Users size={30} className="mx-auto text-[#475569]" />
                    <h2 className="mt-3 text-sm font-bold text-[#0f172a]">
                        Belum ada kelas binaan
                    </h2>
                    <p className="mt-1 text-xs text-[#475569]">
                        Akun ini belum memiliki penugasan sebagai wali kelas.
                        Silakan hubungi administrator sekolah.
                    </p>
                </div>
            )}

            {/* CLASS STATISTICS */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {metricCards.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className={`flex items-center gap-3.5 rounded-2xl bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] ${
                                item.alert ? "border-l-4 border-[#ef4444]" : ""
                            }`}
                        >
                            <span
                                className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] ${
                                    item.alert
                                        ? "bg-[#fadbd8] text-[#e11d48]"
                                        : "bg-[#e8ecf2] text-[#0f172a]"
                                }`}
                            >
                                <Icon size={20} strokeWidth={2} />
                            </span>

                            <div>
                                <span className="block text-[11px] font-semibold text-[#475569]">
                                    {item.label}
                                </span>

                                <strong
                                    className={`block text-xl font-bold ${
                                        item.alert
                                            ? "text-[#e11d48]"
                                            : "text-[#0f172a]"
                                    }`}
                                >
                                    {item.value}
                                </strong>

                                <span className="text-[11px] text-[#94a3b8]">
                                    {item.sub}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* EARLY WARNING SYSTEM */}
            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-6">
                <div className="flex flex-col gap-3 border-b border-[#d5dce6] pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                        <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#fadbd8] text-[#e11d48] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                            <AlertTriangle size={17} />
                        </span>

                        <div>
                            <h2 className="text-sm font-extrabold text-[#0f172a]">
                                Early Warning System — Siswa Butuh Pendampingan
                            </h2>

                            <span className="text-[11px] text-[#475569]">
                                Kriteria deteksi mengikuti konfigurasi KKTP dan
                                batas presensi sekolah.
                            </span>
                        </div>
                    </div>

                    {/* FILTER */}
                    <div className="flex items-center gap-1.5 rounded-full bg-[#e8ecf2] p-1 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                        {(["Semua", "Presensi", "Akademik"] as const).map(
                            (filter) => (
                                <button
                                    key={filter}
                                    type="button"
                                    onClick={() =>
                                        setSelectedRiskFilter(filter)
                                    }
                                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                        selectedRiskFilter === filter
                                            ? "bg-[#e11d48] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                            : "text-[#475569] hover:text-[#0f172a]"
                                    }`}
                                >
                                    {filter}
                                </button>
                            ),
                        )}
                    </div>
                </div>

                {/* RISK LIST */}
                <div className="mt-4 space-y-3">
                    {filteredRisks.length > 0 ? (
                        filteredRisks.map((student) => (
                            <div
                                key={student.id}
                                className="flex flex-col justify-between gap-3 rounded-2xl bg-[#e8ecf2] p-4 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] sm:flex-row sm:items-center"
                            >
                                <div className="flex items-center gap-3.5">
                                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#2563eb] text-sm font-bold text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                                        {student.avatarLetter}
                                    </div>

                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <strong className="text-xs font-bold text-[#0f172a]">
                                                {student.name}
                                            </strong>

                                            <span className="text-[11px] text-[#64748b]">
                                                NISN: {student.nisn || "—"}
                                            </span>
                                        </div>

                                        <div className="mt-1 flex flex-wrap items-center gap-2">
                                            <span className="rounded-full bg-[#fadbd8] px-2.5 py-0.5 text-[10px] font-bold text-[#e11d48]">
                                                {student.riskFactor}
                                            </span>

                                            <span className="text-[11px] text-[#475569]">
                                                Presensi: <b>{student.attendanceRate}%</b> · Rata-rata: <b>{student.averageScore.toFixed(1)}</b>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* ACTIONS */}
                                <div className="flex items-center gap-2 self-end sm:self-auto">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleOpenWhatsApp(
                                                student.parentPhone,
                                                student.name,
                                                student.riskFactor,
                                            )
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] transition hover:bg-[#1d4ed8]"
                                    >
                                        <Phone size={12} />
                                        Hubungi Ortu
                                    </button>

                                    <Link
                                        href="/wali-kelas/bimbingan"
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] transition hover:bg-[#1d4ed8]"
                                    >
                                        <MessageSquare size={12} />
                                        Buat Log Bimbingan
                                    </Link>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="rounded-2xl bg-[#e8ecf2] px-4 py-10 text-center shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                            <Users size={28} className="mx-auto text-[#94a3b8]" />

                            <p className="mt-2 text-xs font-bold text-[#0f172a]">
                                {atRiskStudents.length === 0
                                    ? "Belum ada siswa yang terdeteksi berisiko"
                                    : "Tidak ada siswa dalam kategori ini"}
                            </p>

                            <p className="mt-1 text-[11px] text-[#94a3b8]">
                                Data akan ditampilkan berdasarkan hasil
                                monitoring akademik dan presensi.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
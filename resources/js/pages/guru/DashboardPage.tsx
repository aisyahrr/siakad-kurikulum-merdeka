import { useState } from "react";
import { Head, Link } from "@inertiajs/react";
import {
    BookOpen,
    CalendarDays,
    ClipboardCheck,
    BarChart3,
    Clock,
    ArrowRight,
    FileEdit,
} from "lucide-react";
import { Header } from "./shared";

interface SubjectItem {
    id: number;
    subject: string;
    rombel: string;
    totalMaterials: number;
    publishedMaterials: number;
    isDark?: boolean;
}

interface GradingItem {
    id: number;
    task: string;
    rombel: string;
    subject: string;
    pendingCount: number;
}

interface ScheduleItem {
    id: number;
    time: string;
    subject: string;
    rombel: string;
    room: string;
    topic: string | null;
}

interface DashboardProps {
    stats: {
        totalSubjects: number;
        totalMeetings: number;
        pendingGrading: number;
        averageScore: number | null;
    };
    subjects: SubjectItem[];
    urgentGradingQueue: GradingItem[];
    todaySchedule: ScheduleItem[];
    todayDay: string;
    activeSemester: {
        name: string;
        academic_year?: {
            name: string;
        };
    } | null;
}

export default function DashboardPage({
    stats,
    subjects,
    urgentGradingQueue,
    todaySchedule,
    todayDay,
    activeSemester,
}: DashboardProps) {
    const [selectedClassFilter, setSelectedClassFilter] = useState("Semua");

    const classFilters = [
        "Semua",
        ...Array.from(new Set(subjects.map((item) => item.rombel))),
    ];

    const filteredSubjects = subjects.filter(
        (item) =>
            selectedClassFilter === "Semua" ||
            item.rombel === selectedClassFilter,
    );

    const summaryCards = [
        {
            label: "Mata Pelajaran",
            value: stats.totalSubjects,
            icon: BookOpen,
        },
        {
            label: "Total Pertemuan",
            value: stats.totalMeetings,
            icon: CalendarDays,
        },
        {
            label: "Kuis Menunggu",
            value: stats.pendingGrading,
            icon: ClipboardCheck,
        },
        {
            label: "Rata-rata Kelas",
            value:
                stats.averageScore !== null
                    ? stats.averageScore.toFixed(1)
                    : "—",
            icon: BarChart3,
        },
    ];

    return (
        <section className="space-y-6">
            <Head title="Dashboard Guru | SMK Jeguk Korea" />
            <Header
                title="Ruang Kerja Pembelajaran"
                description="Kelola pembelajaran, evaluasi, dan perkembangan siswa pada mata pelajaran yang diampu."
            />

            {activeSemester && (
                <p className="text-xs font-semibold text-[#475569]">
                    Semester {activeSemester.name}
                    {activeSemester.academic_year?.name
                        ? ` • Tahun Ajaran ${activeSemester.academic_year.name}`
                        : ""}
                </p>
            )}

            {/* SUMMARY */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {summaryCards.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="flex items-center gap-3.5 rounded-2xl bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]"
                        >
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#e8ecf2] text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                <Icon size={20} strokeWidth={2} />
                            </span>

                            <div>
                                <span className="block text-[11px] font-semibold text-[#475569]">
                                    {item.label}
                                </span>
                                <strong className="block text-2xl font-extrabold text-[#0f172a]">
                                    {item.value}
                                </strong>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* MAIN CONTENT */}
            <div className="grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
                {/* SUBJECTS */}
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base font-bold text-[#0f172a]">
                            Mata Pelajaran Diampu
                        </h2>

                        <div className="flex flex-wrap gap-1.5 rounded-full bg-[#e8ecf2] p-1 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                            {classFilters.map((cls) => (
                                <button
                                    key={cls}
                                    type="button"
                                    onClick={() => setSelectedClassFilter(cls)}
                                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                        selectedClassFilter === cls
                                            ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                            : "text-[#475569] hover:text-[#0f172a]"
                                    }`}
                                >
                                    {cls}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {filteredSubjects.length > 0 ? (
                            filteredSubjects.map((card) => {
                                const progress =
                                    card.totalMaterials > 0
                                        ? Math.round(
                                              (card.publishedMaterials /
                                                  card.totalMaterials) *
                                                  100,
                                          )
                                        : 0;

                                return (
                                    <div
                                        key={card.id}
                                        className={`flex flex-col justify-between rounded-3xl p-5 ${
                                            card.isDark
                                                ? "bg-[#2563eb] text-white shadow-[5px_5px_14px_#c8cfd8]"
                                                : "bg-[#e8ecf2] shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]"
                                        }`}
                                    >
                                        <div>
                                            <h3
                                                className={`text-sm font-extrabold leading-snug tracking-tight ${
                                                    card.isDark
                                                        ? "text-white"
                                                        : "text-[#0f172a]"
                                                }`}
                                            >
                                                {card.subject}
                                            </h3>

                                            <span
                                                className={`mt-0.5 inline-block text-xs font-semibold ${
                                                    card.isDark
                                                        ? "text-[#a9c4e2]"
                                                        : "text-[#475569]"
                                                }`}
                                            >
                                                {card.rombel}
                                            </span>

                                            <div className="mt-5 space-y-1.5">
                                                <div
                                                    className={`flex justify-between text-[11px] font-medium ${
                                                        card.isDark
                                                            ? "text-[#c0d6ee]"
                                                            : "text-[#475569]"
                                                    }`}
                                                >
                                                    <span>
                                                        Materi Dipublikasikan
                                                    </span>
                                                    <span>{progress}%</span>
                                                </div>

                                                <div
                                                    className={`h-2 w-full overflow-hidden rounded-full ${
                                                        card.isDark
                                                            ? "bg-white/20"
                                                            : "bg-[#e8ecf2] shadow-inner"
                                                    }`}
                                                >
                                                    <div
                                                        className={`h-full rounded-full transition-all duration-300 ${
                                                            card.isDark
                                                                ? "bg-[#2563eb]"
                                                                : "bg-[#2563eb]"
                                                        }`}
                                                        style={{
                                                            width: `${progress}%`,
                                                        }}
                                                    />
                                                </div>

                                                <p
                                                    className={`text-[10px] ${
                                                        card.isDark
                                                            ? "text-[#c0d6ee]"
                                                            : "text-[#475569]"
                                                    }`}
                                                >
                                                    {card.publishedMaterials}{" "}
                                                    dari {card.totalMaterials}{" "}
                                                    materi dipublikasikan
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between pt-1">
                                            <span
                                                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                                                    card.isDark
                                                        ? "bg-white/15 text-white"
                                                        : "bg-[#e8ecf2] text-[#475569] shadow-[inset_1px_1px_2px_#c8cfd8,inset_-1px_-1px_2px_#fff]"
                                                }`}
                                            >
                                                {card.totalMaterials} Materi
                                            </span>

                                            <Link
                                                href="/guru/pertemuan"
                                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold text-white transition ${
                                                    card.isDark
                                                        ? "bg-[#2563eb] hover:bg-[#1d4ed8]"
                                                        : "bg-[#2563eb] hover:bg-[#1d4ed8]"
                                                }`}
                                            >
                                                Buka Modul{" "}
                                                <ArrowRight size={12} />
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="col-span-full rounded-3xl bg-[#e8ecf2] p-8 text-center shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                                <BookOpen
                                    size={30}
                                    className="mx-auto text-[#9aa9b4]"
                                />
                                <p className="mt-3 text-sm font-bold text-[#0f172a]">
                                    Belum Ada Mata Pelajaran
                                </p>
                                <p className="mt-1 text-xs text-[#475569]">
                                    Penugasan mengajar belum tersedia pada
                                    semester aktif.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT COLUMN */}
                <div className="space-y-5">
                    {/* GRADING QUEUE */}
                    <div className="rounded-3xl bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div className="flex items-center gap-2">
                                <FileEdit
                                    size={16}
                                    className="text-[#0f172a]"
                                />
                                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0f172a]">
                                    Urgent Grading Queue
                                </h3>
                            </div>

                            <span className="rounded-full bg-[#ef4444]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#ef4444]">
                                {stats.pendingGrading} Pending
                            </span>
                        </div>

                        <div className="mt-3.5 space-y-2.5">
                            {urgentGradingQueue.length > 0 ? (
                                urgentGradingQueue.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between rounded-2xl bg-[#e8ecf2] p-3 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]"
                                    >
                                        <div className="min-w-0 pr-2">
                                            <p className="truncate text-xs font-bold text-[#0f172a]">
                                                {item.task}
                                            </p>
                                            <span className="text-[11px] text-[#475569]">
                                                {item.rombel} •{" "}
                                                <strong className="text-[#0f172a]">
                                                    {item.pendingCount}{" "}
                                                    Percobaan
                                                </strong>
                                            </span>
                                        </div>

                                        <Link
                                            href="/guru/kuis"
                                            className="shrink-0 rounded-full bg-[#2563eb] px-3 py-1 text-[11px] font-bold text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] transition hover:bg-[#1d4ed8]"
                                        >
                                            Periksa
                                        </Link>
                                    </div>
                                ))
                            ) : (
                                <p className="py-6 text-center text-xs text-[#475569]">
                                    Belum ada kuis yang menunggu penilaian.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* TODAY SCHEDULE */}
                    <div className="rounded-3xl bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div className="flex items-center gap-2">
                                <Clock size={16} className="text-[#2563eb]" />
                                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0f172a]">
                                    Jadwal Mengajar Hari Ini
                                </h3>
                            </div>

                            <span className="text-[11px] font-semibold text-[#475569]">
                                {todayDay}
                            </span>
                        </div>

                        <div className="mt-3.5 space-y-3">
                            {todaySchedule.length > 0 ? (
                                todaySchedule.map((sched) => (
                                    <div
                                        key={sched.id}
                                        className="relative flex items-start gap-3 pl-1"
                                    >
                                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#2563eb]" />

                                        <div>
                                            <span className="block text-[11px] font-bold text-[#2563eb]">
                                                {sched.time}
                                            </span>

                                            <strong className="block text-xs font-extrabold text-[#0f172a]">
                                                {sched.subject}
                                            </strong>

                                            <p className="text-[11px] text-[#475569]">
                                                {sched.rombel} — {sched.room}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="py-6 text-center text-xs text-[#475569]">
                                    Tidak ada jadwal mengajar hari ini.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

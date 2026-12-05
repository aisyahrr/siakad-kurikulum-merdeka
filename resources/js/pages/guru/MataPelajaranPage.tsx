import { useMemo, useState } from "react";
import { Link } from "@inertiajs/react";
import {
    BookOpen,
    Search,
    ArrowRight,
    ClipboardCheck,
    CalendarDays,
    Clock,
    MapPin,
    Sparkles,
    SlidersHorizontal,
    CheckCircle2,
} from "lucide-react";
import { Header } from "./shared";

interface TeachingAssignment {
    id: number;
    subject: {
        id: number;
        name: string;
    };
    school_class: {
        id: number;
        name: string;
    };
    weekly_hours: number;
    meetings_count: number;
    students_count: number;
    average_score: number | null;
    schedules: {
        id: number;
        day: string;
        start_time: string;
        end_time: string;
        room: string | null;
        topic: string | null;
    }[];
}

interface ScheduleItem {
    id: number;
    day: string;
    start_time: string;
    end_time: string;
    room: string | null;
    topic: string | null;
    teaching_assignment: {
        id: number;
        subject: {
            name: string;
        };
        school_class: {
            name: string;
        };
    };
}

interface MataPelajaranPageProps {
    teachingAssignments?: TeachingAssignment[];
    dbSchedules?: ScheduleItem[];
}

const days = ["Semua", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const formatTime = (time: string) => time?.slice(0, 5) ?? "-";

export default function MataPelajaranPage({
    teachingAssignments = [],
    dbSchedules = [],
}: MataPelajaranPageProps) {
    const [query, setQuery] = useState("");
    const [selectedRombel, setSelectedRombel] = useState("Semua");
    const [selectedDay, setSelectedDay] = useState("Semua");

    const rombelOptions = useMemo(
        () => [
            "Semua",
            ...Array.from(
                new Set(
                    teachingAssignments.map((item) => item.school_class?.name),
                ),
            ).filter(Boolean),
        ],
        [teachingAssignments],
    );

    const filteredAssignments = useMemo(() => {
        return teachingAssignments.filter((item) => {
            const subjectName = item.subject?.name ?? "";
            const className = item.school_class?.name ?? "";

            const matchesSearch = `${subjectName} ${className}`
                .toLowerCase()
                .includes(query.toLowerCase());

            const matchesRombel =
                selectedRombel === "Semua" || className === selectedRombel;

            return matchesSearch && matchesRombel;
        });
    }, [teachingAssignments, query, selectedRombel]);

    const filteredSchedules = useMemo(() => {
        return dbSchedules.filter(
            (item) => selectedDay === "Semua" || item.day === selectedDay,
        );
    }, [dbSchedules, selectedDay]);

    return (
        <section className="space-y-7">
            <Header
                title="Pembelajaran Saya"
                description="Kelola informasi mata pelajaran, kelas, dan jadwal mengajar Anda."
            />

            {/* MATA PELAJARAN */}
            <div className="space-y-5">
                <div className="flex flex-col gap-1">
                    <h2 className="text-base font-extrabold text-[#0f172a]">
                        Mata Pelajaran Diampu
                    </h2>
                    <p className="text-xs text-[#64748b]">
                        Daftar mata pelajaran dan kelas yang ditugaskan kepada
                        Anda.
                    </p>
                </div>

                {/* SEARCH & FILTER ROMBEL */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-1 items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2.5 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                        <Search size={16} className="text-[#475569]" />
                        <input
                            className="w-full bg-transparent text-xs text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
                            placeholder="Cari mata pelajaran atau rombel..."
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                        />
                        <SlidersHorizontal
                            size={14}
                            className="text-[#475569]"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        {rombelOptions.map((rombel) => (
                            <button
                                key={rombel}
                                type="button"
                                onClick={() => setSelectedRombel(rombel)}
                                className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold transition shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] ${
                                    selectedRombel === rombel
                                        ? "bg-[#2563eb] text-white"
                                        : "bg-[#e8ecf2] text-[#475569] hover:text-[#0f172a]"
                                }`}
                            >
                                {rombel}
                            </button>
                        ))}
                    </div>
                </div>

                {/* SUBJECT CARDS */}
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredAssignments.map((item) => (
                        <div
                            key={item.id}
                            className="flex flex-col justify-between rounded-[28px] bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] transition-all duration-200 hover:-translate-y-0.5"
                        >
                            <div>
                                <div className="flex items-start justify-between">
                                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#e8ecf2] text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                        <BookOpen size={18} />
                                    </span>

                                    <span className="rounded-full bg-[#dbe8f5] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#0f172a]">
                                        {item.school_class?.name ?? "Kelas"}
                                    </span>
                                </div>

                                <div className="mt-3.5">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                                        Mata Pelajaran
                                    </span>
                                    <h3 className="text-base font-extrabold leading-snug tracking-tight text-[#0f172a]">
                                        {item.subject?.name ?? "Mata Pelajaran"}
                                    </h3>
                                    <p className="mt-1 text-[11px] text-[#475569]">
                                        {item.weekly_hours} jam pelajaran per
                                        minggu
                                    </p>
                                </div>

                                {/* MEETING PROGRESS */}
                                <div className="mt-4 space-y-1.5">
                                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#475569]">
                                        <span>Total Pertemuan</span>
                                        <span className="text-[#0f172a]">
                                            {item.meetings_count ?? 0} sesi
                                        </span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e8ecf2] shadow-inner">
                                        <div
                                            className="h-full rounded-full bg-[#2563eb]"
                                            style={{
                                                width: `${Math.min(
                                                    100,
                                                    ((item.meetings_count ??
                                                        0) /
                                                        16) *
                                                        100,
                                                )}%`,
                                            }}
                                        />
                                    </div>
                                    <p className="text-[10px] text-[#94a3b8]">
                                        Jumlah pertemuan tercatat, bukan progres
                                        silabus.
                                    </p>
                                </div>

                                {/* STATISTICS */}
                                <div className="mt-5 grid grid-cols-3 gap-2 text-center text-[11px] text-[#475569]">
                                    <div className="rounded-2xl bg-[#e8ecf2] p-2.5 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                        <span className="block text-[10px] font-semibold">
                                            Pertemuan
                                        </span>
                                        <b className="mt-0.5 block text-sm font-extrabold text-[#0f172a]">
                                            {item.meetings_count ?? 0}
                                        </b>
                                    </div>

                                    <div className="rounded-2xl bg-[#e8ecf2] p-2.5 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                        <span className="block text-[10px] font-semibold">
                                            Siswa
                                        </span>
                                        <b className="mt-0.5 block text-sm font-extrabold text-[#0f172a]">
                                            {item.students_count ?? 0}
                                        </b>
                                    </div>

                                    <div className="rounded-2xl bg-[#e8ecf2] p-2.5 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                        <span className="block text-[10px] font-semibold">
                                            Rata-rata
                                        </span>
                                        <b className="mt-0.5 block text-sm font-extrabold text-[#2563eb]">
                                            {item.average_score != null
                                                ? Number(
                                                      item.average_score,
                                                  ).toFixed(1)
                                                : "-"}
                                        </b>
                                    </div>
                                </div>

                                {/* ASSIGNMENT SCHEDULES */}
                                <div className="mt-4 space-y-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                                        Jadwal Mengajar
                                    </span>

                                    {item.schedules?.length ? (
                                        item.schedules.map((schedule) => (
                                            <div
                                                key={schedule.id}
                                                className="rounded-xl bg-[#e8ecf2] p-3 shadow-[inset_1px_1px_3px_#c8cfd8,inset_-1px_-1px_3px_#fff]"
                                            >
                                                <div className="flex items-center gap-2 text-[11px] font-bold text-[#0f172a]">
                                                    <CalendarDays size={13} />
                                                    {schedule.day}
                                                </div>
                                                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#475569]">
                                                    <span className="inline-flex items-center gap-1">
                                                        <Clock size={11} />
                                                        {formatTime(
                                                            schedule.start_time,
                                                        )}{" "}
                                                        -{" "}
                                                        {formatTime(
                                                            schedule.end_time,
                                                        )}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <MapPin size={11} />
                                                        {schedule.room ||
                                                            "Ruangan belum ditentukan"}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="rounded-xl bg-[#e8ecf2] p-3 text-[11px] text-[#94a3b8]">
                                            Belum ada jadwal untuk mata
                                            pelajaran ini.
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#d5dce6] pt-3.5">
                                <Link
                                    href="/guru/presensi"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-1.5 text-[11px] font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:text-[#0f172a]"
                                >
                                    <ClipboardCheck size={13} />
                                    Presensi
                                </Link>

                                <Link
                                    href="/guru/pertemuan"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-[2px_2px_5px_#c8cfd8] transition hover:bg-[#1d4ed8]"
                                >
                                    Buka Modul
                                    <ArrowRight size={12} />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredAssignments.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-[28px] bg-[#e8ecf2] py-14 text-center shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                        <BookOpen size={36} className="text-[#94a3b8]" />
                        <h3 className="mt-3 text-sm font-bold text-[#0f172a]">
                            Tidak ada mata pelajaran ditemukan
                        </h3>
                        <p className="mt-0.5 text-xs text-[#64748b]">
                            Coba gunakan kata kunci lain atau ubah filter
                            rombel.
                        </p>
                    </div>
                )}
            </div>

            {/* JADWAL MENGAJAR */}
            <div className="space-y-5 border-t border-[#d5dce6] pt-7">
                <div className="flex flex-col gap-1">
                    <h2 className="text-base font-extrabold text-[#0f172a]">
                        Jadwal Mengajar Mingguan
                    </h2>
                    <p className="text-xs text-[#64748b]">
                        Seluruh agenda mengajar berdasarkan penugasan semester
                        aktif.
                    </p>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-1.5">
                        {days.map((day) => (
                            <button
                                key={day}
                                type="button"
                                onClick={() => setSelectedDay(day)}
                                className={`rounded-full px-4 py-1.5 text-[11px] font-bold transition shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] ${
                                    selectedDay === day
                                        ? "bg-[#2563eb] text-white"
                                        : "bg-[#e8ecf2] text-[#475569] hover:text-[#0f172a]"
                                }`}
                            >
                                {day}
                            </button>
                        ))}
                    </div>

                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#e8ecf2] px-4 py-1.5 text-xs font-semibold text-[#475569] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                        <Sparkles size={14} className="text-[#0f172a]" />
                        Total{" "}
                        <strong className="text-[#0f172a]">
                            {dbSchedules.length} Sesi
                        </strong>{" "}
                        Terjadwal
                    </span>
                </div>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredSchedules.map((item) => (
                        <div
                            key={item.id}
                            className="flex flex-col justify-between rounded-[28px] bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] transition-all duration-200 hover:-translate-y-0.5"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3 py-1 text-[11px] font-bold text-[#2563eb] shadow-[inset_1px_1px_2px_#c8cfd8,inset_-1px_-1px_2px_#fff]">
                                        <Clock size={12} />
                                        {item.day} •{" "}
                                        {formatTime(item.start_time)} -{" "}
                                        {formatTime(item.end_time)}
                                    </div>

                                    <span className="rounded-full bg-[#dbe8f5] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#0f172a]">
                                        {item.teaching_assignment?.school_class
                                            ?.name ?? "Kelas"}
                                    </span>
                                </div>

                                <div className="mt-3.5">
                                    <h3 className="text-base font-extrabold leading-snug tracking-tight text-[#0f172a]">
                                        {item.teaching_assignment?.subject
                                            ?.name ?? "Mata Pelajaran"}
                                    </h3>
                                    <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#475569]">
                                        <MapPin
                                            size={12}
                                            className="text-[#0f172a]"
                                        />
                                        {item.room ||
                                            "Ruangan belum ditentukan"}
                                    </div>
                                </div>

                                <div className="mt-4 rounded-2xl bg-[#e8ecf2] p-3 text-xs leading-relaxed text-[#475569] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                                        Topik Bahasan Sesi
                                    </span>
                                    <p className="mt-0.5 font-semibold text-[#0f172a]">
                                        {item.topic ||
                                            "Topik belum ditentukan."}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#d5dce6] pt-3.5">
                                <Link
                                    href="/guru/presensi"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-1.5 text-[11px] font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:text-[#0f172a]"
                                >
                                    <ClipboardCheck size={13} />
                                    Presensi Sesi
                                </Link>

                                <Link
                                    href="/guru/pertemuan"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-[2px_2px_5px_#c8cfd8] transition hover:bg-[#1d4ed8]"
                                >
                                    Buka Modul
                                    <ArrowRight size={12} />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredSchedules.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-[28px] bg-[#e8ecf2] py-14 text-center shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                        <CalendarDays size={36} className="text-[#94a3b8]" />
                        <h3 className="mt-3 text-sm font-bold text-[#0f172a]">
                            Tidak ada jadwal mengajar pada hari {selectedDay}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#64748b]">
                            Pilih hari lain atau klik tab Semua untuk melihat
                            seluruh agenda mingguan.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}

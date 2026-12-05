import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { usePage } from "@inertiajs/react";
import {
    CalendarDays,
    Check,
    Download,
    FlaskConical,
    MapPin,
    RefreshCw,
    UserRound,
    X,
    Clock3,
    BookOpen,
    Calculator,
} from "lucide-react";
import { Card } from "@/Components/ui/Card";

// ======================================================
// TYPES
// ======================================================

const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;

type DayType = (typeof DAYS)[number];

interface RawSchedule {
    id: number | string;
    day: string;

    start_time?: string;
    end_time?: string;
    time?: string;

    topic?: string | null;
    room?: string | null;

    type?: string | null;
    category?: string | null;
    sks?: number | null;

    subjectName?: string;
    subject?: {
        name?: string;
        subject_name?: string;
        sks?: number;
        type?: string;
    } | null;

    teacher?: {
        name?: string;
        user?: {
            name?: string;
        } | null;
    } | null;

    teaching_assignment?: {
        subject?: {
            name?: string;
            subject_name?: string;
            sks?: number;
            type?: string;
        } | null;
        teacher?: {
            name?: string;
            user?: {
                name?: string;
            } | null;
        } | null;
    } | null;

    teachingAssignment?: {
        subject?: {
            name?: string;
            subject_name?: string;
            sks?: number;
            type?: string;
        } | null;
        teacher?: {
            name?: string;
            user?: {
                name?: string;
            } | null;
        } | null;
    } | null;
}

interface ScheduleMeta {
    academicYear?: string;
    semester?: string;
    className?: string;
}

interface SchedulePageProps {
    dbSchedules?: RawSchedule[];
    scheduleMeta?: ScheduleMeta;
}

interface ScheduleItem {
    id: number | string;
    day: DayType;
    startTime: string;
    endTime: string;
    time: string;
    duration: string;
    durationMinutes: number;
    session: string;
    subject: string;
    topic: string;
    teacher: string;
    room: string;
    sks: number | null;
    type: string;
    icon: string;
}

// ======================================================
// HELPERS
// ======================================================

const dayOrder: Record<string, number> = {
    senin: 1,
    selasa: 2,
    rabu: 3,
    kamis: 4,
    jumat: 5,
    sabtu: 6,
};

const weekdayCode: Record<string, string> = {
    Senin: "MO",
    Selasa: "TU",
    Rabu: "WE",
    Kamis: "TH",
    Jumat: "FR",
    Sabtu: "SA",
};

function normalizeDay(value?: string): DayType | null {
    const normalized = value?.trim().toLowerCase();

    return DAYS.find((day) => day.toLowerCase() === normalized) ?? null;
}

function normalizeTime(value?: string): string {
    if (!value) return "";

    const match = value.match(/(\d{1,2}):(\d{2})/);

    if (!match) return "";

    return `${match[1].padStart(2, "0")}:${match[2]}`;
}

function calculateMinutes(start: string, end: string): number {
    if (!start || !end) return 0;

    const [startHour, startMinute] = start.split(":").map(Number);
    const [endHour, endMinute] = end.split(":").map(Number);

    const startValue = startHour * 60 + startMinute;
    const endValue = endHour * 60 + endMinute;

    return endValue > startValue ? endValue - startValue : 0;
}

function formatDuration(minutes: number): string {
    if (!minutes) return "-";

    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;

    if (hours === 0) return `${remaining} Menit`;
    if (remaining === 0) return `${hours} Jam`;

    return `${hours} Jam ${remaining} Menit`;
}

function getSubjectIcon(subject: string): string {
    const value = subject.toLowerCase();

    if (value.includes("matematika")) return "calculator";
    if (value.includes("kimia")) return "chemistry";
    if (value.includes("fisika")) return "physics";

    return "book";
}

function getNextDate(day: DayType): Date {
    const targetDay = dayOrder[day.toLowerCase()];
    const date = new Date();

    let difference = (targetDay - date.getDay() + 7) % 7;

    if (difference === 0) {
        difference = 7;
    }

    date.setDate(date.getDate() + difference);

    return date;
}

function escapeIcs(value: string): string {
    return value
        .replace(/\\/g, "\\\\")
        .replace(/;/g, "\\;")
        .replace(/,/g, "\\,")
        .replace(/\n/g, "\\n");
}

function formatIcsDate(date: Date, time: string): string {
    const [hours, minutes] = time.split(":");

    return (
        [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0"),
        ].join("") + `T${hours}${minutes}00`
    );
}

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function SchedulePage() {
    const { props } = usePage();

    const pageProps = props as unknown as SchedulePageProps;
    const dbSchedules = pageProps.dbSchedules ?? [];
    const scheduleMeta = pageProps.scheduleMeta ?? {};

    const today = normalizeDay(
        new Intl.DateTimeFormat("id-ID", {
            weekday: "long",
        }).format(new Date()),
    );
    const getToday = (): DayType => {
        const days: DayType[] = [
            "Senin",
            "Selasa",
            "Rabu",
            "Kamis",
            "Jumat",
            "Sabtu",
        ];

        const today = days[new Date().getDay()];

        return DAYS.includes(today as DayType) ? (today as DayType) : "Senin";
    };
    const [selectedDay, setSelectedDay] = useState<DayType>(getToday);

    const [showCalendar, setShowCalendar] = useState(false);
    const [isExported, setIsExported] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    // ==================================================
    // MAP DATABASE DATA
    // ==================================================

    const allSchedules = useMemo<ScheduleItem[]>(() => {
        const mapped = dbSchedules
            .map((item): ScheduleItem | null => {
                const day = normalizeDay(item.day);

                if (!day) return null;

                const assignment =
                    item.teaching_assignment ?? item.teachingAssignment;

                const subjectData = assignment?.subject ?? item.subject;

                const teacherData = assignment?.teacher ?? item.teacher;

                const subject =
                    item.subjectName ??
                    subjectData?.name ??
                    subjectData?.subject_name ??
                    "Mata Pelajaran";

                const teacher =
                    teacherData?.user?.name ??
                    teacherData?.name ??
                    "Belum ditentukan";

                const startTime = normalizeTime(item.start_time);
                const endTime = normalizeTime(item.end_time);

                // Mendukung data lama yang mengirim field time.
                const legacyTime = item.time ?? "";

                const legacyMatch = legacyTime.match(
                    /(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/,
                );

                const finalStart = startTime || normalizeTime(legacyMatch?.[1]);

                const finalEnd = endTime || normalizeTime(legacyMatch?.[2]);

                const durationMinutes = calculateMinutes(finalStart, finalEnd);

                const type =
                    item.type ??
                    item.category ??
                    subjectData?.type ??
                    "Pembelajaran";

                const sksValue = item.sks ?? subjectData?.sks ?? null;

                return {
                    id: item.id,
                    day,
                    startTime: finalStart,
                    endTime: finalEnd,
                    time:
                        finalStart && finalEnd
                            ? `${finalStart} - ${finalEnd}`
                            : "-",
                    duration: formatDuration(durationMinutes),
                    durationMinutes,
                    session: "",
                    subject,
                    topic: item.topic || "Belum ada topik",
                    teacher,
                    room: item.room || "Belum ditentukan",
                    sks:
                        sksValue !== null && Number.isFinite(Number(sksValue))
                            ? Number(sksValue)
                            : null,
                    type,
                    icon: getSubjectIcon(subject),
                };
            })
            .filter((item): item is ScheduleItem => item !== null)
            .sort((a, b) => {
                const dayDifference =
                    dayOrder[a.day.toLowerCase()] -
                    dayOrder[b.day.toLowerCase()];

                if (dayDifference !== 0) return dayDifference;

                return a.startTime.localeCompare(b.startTime);
            });

        // Nomor sesi dihitung ulang untuk setiap hari.
        const sessionCounters: Record<string, number> = {};

        return mapped.map((item) => {
            sessionCounters[item.day] = (sessionCounters[item.day] ?? 0) + 1;

            return {
                ...item,
                session: `Sesi ${String(sessionCounters[item.day]).padStart(
                    2,
                    "0",
                )}`,
            };
        });
    }, [dbSchedules]);

    // ==================================================
    // FILTER SELECTED DAY
    // ==================================================

    const daySchedules = useMemo(() => {
        return allSchedules.filter((item) => item.day === selectedDay);
    }, [allSchedules, selectedDay]);

    // ==================================================
    // SUMMARY CALCULATIONS
    // ==================================================

    const totalStudyMinutes = useMemo(() => {
        return daySchedules.reduce(
            (total, item) => total + item.durationMinutes,
            0,
        );
    }, [daySchedules]);

    const totalStudyTime = formatDuration(totalStudyMinutes);

    const hasSksData =
        daySchedules.length > 0 &&
        daySchedules.every((item) => item.sks !== null);

    const totalSks = hasSksData
        ? daySchedules.reduce((total, item) => total + (item.sks ?? 0), 0)
        : null;

    const hasPracticalData = daySchedules.some(
        (item) =>
            item.type.toLowerCase().includes("praktikum") ||
            item.type.toLowerCase().includes("praktik"),
    );

    const practicalSessions = hasPracticalData
        ? daySchedules.filter((item) =>
              item.type.toLowerCase().includes("praktik"),
          ).length
        : null;

    // ==================================================
    // CALENDAR EXPORT (.ICS)
    // ==================================================

    const handleSyncCalendar = useCallback(() => {
        if (allSchedules.length === 0) return;

        setIsExporting(true);

        try {
            const events = allSchedules
                .filter((item) => item.startTime && item.endTime)
                .map((item) => {
                    const date = getNextDate(item.day);

                    const start = formatIcsDate(date, item.startTime);

                    const end = formatIcsDate(date, item.endTime);

                    const uid = `${item.id}-${item.day}@jeguk-school`;

                    return [
                        "BEGIN:VEVENT",
                        `UID:${uid}`,
                        `DTSTART;TZID=Asia/Jakarta:${start}`,
                        `DTEND;TZID=Asia/Jakarta:${end}`,
                        `SUMMARY:${escapeIcs(item.subject)}`,
                        `DESCRIPTION:${escapeIcs(
                            `${item.topic} | Pengajar: ${item.teacher}`,
                        )}`,
                        `LOCATION:${escapeIcs(item.room)}`,
                        `RRULE:FREQ=WEEKLY;BYDAY=${weekdayCode[item.day]}`,
                        "END:VEVENT",
                    ].join("\r\n");
                });

            if (events.length === 0) return;

            const calendarContent = [
                "BEGIN:VCALENDAR",
                "VERSION:2.0",
                "PRODID:-//Jeguk High School//Jadwal Siswa//ID",
                "CALSCALE:GREGORIAN",
                "METHOD:PUBLISH",
                "X-WR-TIMEZONE:Asia/Jakarta",
                ...events,
                "END:VCALENDAR",
            ].join("\r\n");

            const blob = new Blob([calendarContent], {
                type: "text/calendar;charset=utf-8",
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "jadwal-pelajaran-jeguk.ics";

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);

            setIsExported(true);
        } finally {
            setIsExporting(false);
        }
    }, [allSchedules]);

    // ==================================================
    // PDF PRINT
    // ==================================================

    const handleDownloadPDF = useCallback(() => {
        window.print();
    }, []);

    // ==================================================
    // RENDER
    // ==================================================

    const academicDescription = [
        scheduleMeta.academicYear,
        scheduleMeta.semester,
        scheduleMeta.className,
    ]
        .filter(Boolean)
        .join(" • ");

    return (
        <>
            <PageTitle
                eyebrow="KALENDER AKADEMIK AKTIF"
                title="Jadwal Pelajaran"
                description={
                    academicDescription ||
                    "Informasi tahun ajaran, semester, dan kelas belum tersedia."
                }
                action={
                    <>
                        <button
                            type="button"
                            onClick={() => setShowCalendar(true)}
                            disabled={allSchedules.length === 0}
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#e8ecf2] px-5 py-3 text-sm font-semibold text-[#475569] shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] transition hover:-translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <RefreshCw size={16} />
                            {isExported
                                ? "Kalender Diekspor"
                                : "Ekspor Kalender"}
                        </button>

                        <button
                            type="button"
                            onClick={handleDownloadPDF}
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2563eb] px-5 py-3 text-sm font-semibold text-white shadow-[4px_4px_10px_#c8cfd8] transition hover:-translate-y-[1px]"
                        >
                            <Download size={16} />
                            Unduh Jadwal (PDF)
                        </button>
                    </>
                }
            />

            {/* DAY SELECTOR */}

            <div className="mb-10 flex max-w-[600px] flex-wrap gap-1 rounded-full bg-[#e8ecf2] p-2 shadow-[inset_3px_3px_8px_#c8cfd8,inset_-3px_-3px_8px_#fff]">
                {DAYS.map((day) => {
                    const active = day === selectedDay;

                    return (
                        <button
                            key={day}
                            type="button"
                            onClick={() => setSelectedDay(day)}
                            className={`flex-1 rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-200 ${
                                active
                                    ? "bg-[#e8ecf2] font-bold text-[#0f172a] shadow-[3px_3px_8px_#c8cfd8,-3px_-3px_8px_#fff]"
                                    : "text-[#475569] hover:bg-white/60"
                            }`}
                        >
                            {active && <span className="mr-1">•</span>}
                            {day}
                        </button>
                    );
                })}
            </div>

            {/* MAIN CONTENT */}

            <div className="grid gap-5 xl:grid-cols-[1.7fr_0.8fr]">
                <div className="space-y-5">
                    {daySchedules.length === 0 ? (
                        <Card>
                            <div className="py-16 text-center">
                                <CalendarDays
                                    size={40}
                                    className="mx-auto mb-4 text-[#94a3b8]"
                                />
                                <p className="font-semibold text-[#334155]">
                                    Tidak ada jadwal
                                </p>
                                <p className="mt-1 text-sm text-[#64748b]">
                                    Tidak ada jadwal pada hari {selectedDay}.
                                </p>
                            </div>
                        </Card>
                    ) : (
                        daySchedules.map((item) => (
                            <Card key={item.id}>
                                <div className="p-2">
                                    {/* TIME HEADER */}

                                    <div className="flex flex-col gap-3 rounded-full bg-[#e8ecf2] px-5 py-4 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff] sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff]">
                                                <Clock3 size={17} />
                                            </div>

                                            <div>
                                                <p className="text-sm font-bold text-[#0f172a]">
                                                    {item.time}
                                                </p>
                                                <p className="text-[10px] text-[#64748b]">
                                                    {item.duration} •{" "}
                                                    {item.session}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="w-fit rounded-full bg-[#e8ecf2] px-3 py-1.5 text-[10px] font-semibold text-[#0f172a] shadow-[inset_1px_1px_3px_#c8cfd8,inset_-1px_-1px_3px_#fff]">
                                            {item.type}
                                        </span>
                                    </div>

                                    {/* COURSE DETAIL */}

                                    <div className="mt-6 flex gap-4">
                                        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#e8ecf2] text-[#0f172a] shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#fff]">
                                            {item.icon === "calculator" && (
                                                <Calculator size={21} />
                                            )}

                                            {item.icon === "physics" && (
                                                <span className="text-xl font-bold">
                                                    ∞
                                                </span>
                                            )}

                                            {item.icon === "chemistry" && (
                                                <FlaskConical size={21} />
                                            )}

                                            {item.icon === "book" && (
                                                <BookOpen size={21} />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                                <h2 className="text-lg font-bold text-[#0f172a] md:text-xl">
                                                    {item.subject}
                                                </h2>

                                                <span className="w-fit rounded-full bg-[#e8ecf2] px-3 py-1 text-[10px] font-medium text-[#64748b]">
                                                    {item.sks !== null
                                                        ? `${item.sks} SKS`
                                                        : "SKS tidak tersedia"}
                                                </span>
                                            </div>

                                            <p className="mt-1 text-sm text-[#475569]">
                                                Topik: {item.topic}
                                            </p>

                                            <div className="mt-6 grid gap-3 md:grid-cols-2">
                                                <InfoItem
                                                    icon={
                                                        <UserRound size={14} />
                                                    }
                                                    label="Tenaga Pengajar"
                                                    value={item.teacher}
                                                />

                                                <InfoItem
                                                    icon={<MapPin size={14} />}
                                                    label="Lokasi Pembelajaran"
                                                    value={item.room}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))
                    )}
                </div>

                {/* SUMMARY */}

                <div className="space-y-5">
                    <Card>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="font-bold text-[#0f172a]">
                                Ringkasan Hari Ini
                            </h2>

                            <span className="rounded-full bg-[#dbeafe] px-3 py-1 text-[10px] font-semibold text-[#0f172a]">
                                {daySchedules.length} Sesi Aktif
                            </span>
                        </div>

                        <div className="mt-5 space-y-3">
                            <SummaryItem
                                label="Total Waktu Belajar"
                                value={
                                    daySchedules.length ? totalStudyTime : "-"
                                }
                            />

                            <SummaryItem
                                label="Sesi Praktikum Lab"
                                value={
                                    practicalSessions !== null
                                        ? `${practicalSessions} Sesi`
                                        : "Data tidak tersedia"
                                }
                                accent
                            />

                            <SummaryItem
                                label="Beban SKS Harian"
                                value={
                                    totalSks !== null
                                        ? `${totalSks} SKS`
                                        : "Data tidak tersedia"
                                }
                            />
                        </div>
                    </Card>
                </div>
            </div>

            {/* CALENDAR MODAL */}

            {showCalendar && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm"
                    onClick={() => setShowCalendar(false)}
                >
                    <div
                        className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#e8ecf2] p-6 shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-[#0f172a]">
                                    KALENDER AKADEMIK
                                </span>

                                <h2 className="mt-1 text-2xl font-bold text-[#0f172a]">
                                    Jadwal Mingguan
                                </h2>

                                <p className="mt-1 text-sm text-[#64748b]">
                                    Pilih hari untuk melihat jadwal.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowCalendar(false)}
                                className="grid h-9 w-9 place-items-center rounded-full bg-[#e8ecf2] text-[#64748b] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff]"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
                            {DAYS.map((day) => {
                                const active = selectedDay === day;

                                const count = allSchedules.filter(
                                    (item) => item.day === day,
                                ).length;

                                return (
                                    <button
                                        key={day}
                                        type="button"
                                        onClick={() => setSelectedDay(day)}
                                        className={`rounded-2xl px-2 py-3 text-center transition ${
                                            active
                                                ? "bg-[#2563eb] text-white shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff]"
                                                : "bg-[#e8ecf2] text-[#475569] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff]"
                                        }`}
                                    >
                                        <span className="block text-xs font-semibold">
                                            {day}
                                        </span>

                                        <span
                                            className={`mt-1 block text-[10px] ${
                                                active
                                                    ? "text-white/70"
                                                    : "text-[#94a3b8]"
                                            }`}
                                        >
                                            {count} jadwal
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-6 rounded-2xl bg-[#e8ecf2] p-4">
                            <div className="flex items-center gap-2">
                                <CalendarDays
                                    size={17}
                                    className="text-[#0f172a]"
                                />

                                <span className="font-bold text-[#0f172a]">
                                    Jadwal {selectedDay}
                                </span>
                            </div>

                            <div className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-1">
                                {allSchedules
                                    .filter((item) => item.day === selectedDay)
                                    .map((item) => (
                                        <div
                                            key={item.id}
                                            className="rounded-xl bg-[#e8ecf2] p-3 shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff]"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-[#0f172a]">
                                                        {item.subject}
                                                    </p>

                                                    <p className="mt-1 truncate text-xs text-[#64748b]">
                                                        {item.teacher}
                                                    </p>
                                                </div>

                                                <span className="shrink-0 text-xs font-semibold text-[#0f172a]">
                                                    {item.time}
                                                </span>
                                            </div>
                                        </div>
                                    ))}

                                {daySchedules.length === 0 && (
                                    <p className="py-4 text-center text-sm text-[#64748b]">
                                        Tidak ada jadwal.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowCalendar(false)}
                                className="rounded-full px-5 py-2.5 text-sm font-medium text-[#64748b] hover:bg-white/60"
                            >
                                Tutup
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    handleSyncCalendar();
                                    setShowCalendar(false);
                                }}
                                disabled={
                                    isExporting || allSchedules.length === 0
                                }
                                className="inline-flex items-center gap-2 rounded-full bg-[#2563eb] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                {isExporting ? (
                                    <RefreshCw
                                        size={15}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Check size={15} />
                                )}

                                {isExporting
                                    ? "Mengekspor..."
                                    : "Ekspor Kalender (.ics)"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

// ======================================================
// HELPER COMPONENTS
// ======================================================

function InfoItem({
    icon,
    label,
    value,
}: {
    icon: ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-full bg-[#e8ecf2] px-4 py-3 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e8ecf2] text-[#64748b] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-[10px] text-[#64748b]">{label}</p>

                <p className="truncate text-xs font-semibold text-[#0f172a]">
                    {value}
                </p>
            </div>
        </div>
    );
}

function SummaryItem({
    label,
    value,
    accent = false,
}: {
    label: string;
    value: string;
    accent?: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-4 rounded-full bg-[#e8ecf2] px-4 py-3 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
            <span className="text-[10px] text-[#64748b]">{label}</span>

            <b
                className={`shrink-0 text-xs ${
                    accent ? "text-[#0f172a]" : "text-[#0f172a]"
                }`}
            >
                {value}
            </b>
        </div>
    );
}

function PageTitle({
    eyebrow,
    title,
    description,
    action,
}: {
    eyebrow: string;
    title: string;
    description: string;
    action?: ReactNode;
}) {
    return (
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
                <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#dbeafe] px-3 py-1 text-[10px] font-bold tracking-wide text-[#0f172a]">
                        ● {eyebrow}
                    </span>
                </div>

                <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0f172a] md:text-4xl">
                    {title}
                </h1>

                <p className="mt-1 text-sm text-[#64748b]">{description}</p>
            </div>

            <div className="flex flex-wrap gap-3">{action}</div>
        </div>
    );
}

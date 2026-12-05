import {
    ArrowRight,
    Award,
    BookOpen,
    CalendarDays,
    Check,
    FileText,
    MapPin,
    UserRound,
    Info,
    TrendingUp,
    CircleCheck,
    FolderOpen,
} from "lucide-react";
import { Head, Link } from "@inertiajs/react";
import { Card } from "@/Components/ui/Card";
import { useStudentDashboard } from "@/hooks/siswa/useStudentDashboard";

const pill =
    "inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-1.5 text-[11px] font-semibold text-[#0f172a] shadow-[4px_4px_8px_#c8cfd8,-4px_-4px_8px_#ffffff] transition-all hover:shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#ffffff]";

function ScheduleStatus({ status }: { status: string }) {
    if (status === "Selesai") {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3 py-1.5 text-[10px] font-medium text-[#64748B] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#ffffff]">
                <CircleCheck size={12} className="text-[#64748B]" />
                Selesai
            </span>
        );
    }

    if (status === "Sedang Berlangsung") {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-3.5 py-1.5 text-[10px] font-semibold text-white shadow-[4px_4px_8px_#c8cfd8]">
                <span className="h-2 w-2 rounded-full bg-[#60a5fa] animate-pulse" />
                Sedang Berlangsung
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3 py-1.5 text-[10px] font-medium text-[#64748B] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
            Mendatang
        </span>
    );
}

interface StudentDashboardProps {
    dbStudent?: {
        id?: number;
        name: string;
        nisn: string;
        rombel: string;
        gpa: number;
        rank: number;
        semester: string;
    };
    dbAttendance?: {
        present: number;
        sick: number;
        permission: number;
        absent: number;
        percentage: number;
        total: number;
    };
    dbSchedules?: Array<{
        id: number | string;
        session: number;
        time: string;
        subject: string;
        teacher: string;
        room: string;
        type: string;
        status: "Selesai" | "Sedang Berlangsung" | "Mendatang";
    }>;
    dbPayments?: {
        unpaid_count: number;
        unpaid_amount: number;
        list?: any[];
    };
    dbAnnouncements?: Array<{
        id: number;
        title: string;
        category: string;
        created_at?: string;
    }>;
}

export default function StudentDashboardPage({
    dbStudent,
    dbAttendance,
    dbSchedules,
    dbPayments,
    dbAnnouncements,
}: StudentDashboardProps = {}) {
    const {
        student: defaultStudent,
        attendance: defaultAttendance,
        schedules: defaultSchedules,
        announcements: defaultAnnouncements,
    } = useStudentDashboard();

    const student = {
        ...defaultStudent,
        ...(dbStudent
            ? {
                  name: dbStudent.name,
                  nisn: dbStudent.nisn,
                  gpa: dbStudent.gpa,
                  rank: dbStudent.rank,
                  semester: dbStudent.semester,
              }
            : {}),
    };

    const attendance = {
        ...defaultAttendance,
        ...(dbAttendance
            ? {
                  present: dbAttendance.present,
                  sick: dbAttendance.sick,
                  permission: dbAttendance.permission,
                  absent: dbAttendance.absent,
                  percentage: dbAttendance.percentage,
              }
            : {}),
    };

    const schedules =
        dbSchedules && dbSchedules.length > 0 ? dbSchedules : defaultSchedules;

    const announcements =
        dbAnnouncements && dbAnnouncements.length > 0
            ? dbAnnouncements.map((a) => ({
                  id: a.id,
                  title: a.title,
                  category: a.category,
                  date: a.created_at
                      ? new Date(a.created_at).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                        })
                      : "Terbaru",
              }))
            : defaultAnnouncements;

    return (
        <div className="space-y-8 pb-12">
            <Head title="Dashboard Siswa | SMK Jeguk Korea" />
            {/* HEADER */}
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-[#64748B]">
                        <span className="h-2 w-2 rounded-full bg-[#2563eb]" />
                        {new Intl.DateTimeFormat("id-ID", {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                        }).format(new Date())}
                        <span className="text-[#c8cfd8]">•</span>
                        Semester {student.semester} Aktif
                    </div>

                    <h1 className="mt-2 text-xl md:text-3xl font-extrabold tracking-tight text-[#0f172a]">
                        Selamat datang kembali, {student.name}
                    </h1>

                    <p className="mt-2 text-sm text-[#64748B]">
                        Berikut ringkasan aktivitas akademik kamu hari ini di
                        Jeguk High School.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <span className="hidden rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#64748B] shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff] md:block">
                        NISN: {student.nisn}
                    </span>

                    <span className="rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#0f172a] shadow-[6px_6px_12px_#c8cfd8,-6px_-6px_12px_#ffffff]">
                        Status: {student.status}
                    </span>
                </div>
            </div>

            {/* TOP CARDS */}
            <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
                {/* GPA & ACADEMIC PERFORMANCE */}
                <Card className="rounded-3xl bg-[#e8ecf2] p-6 shadow-[10px_10px_20px_#c8cfd8,-10px_-10px_20px_#ffffff] border-0">
                    <div className="relative overflow-hidden">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-center gap-3.5">
                                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e8ecf2] text-[#2563eb] shadow-[6px_6px_12px_#c8cfd8]">
                                    <Award size={22} />
                                </div>

                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                                        Performa Akademik Kumulatif
                                    </p>
                                    <h2 className="text-base font-bold text-[#0f172a]">
                                        Indeks Prestasi & Peringkat
                                    </h2>
                                </div>
                            </div>

                            <span className="flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-1.5 text-xs font-bold text-[#0f172a] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#ffffff]">
                                <TrendingUp
                                    size={13}
                                    className="text-[#2563eb]"
                                />
                                +{student.gpaIncrease} semester lalu
                            </span>
                        </div>

                        <div className="mt-8 grid gap-6 md:grid-cols-[1fr_1.2fr] md:items-center">
                            <div>
                                <p className="text-xs font-medium text-[#64748B]">
                                    Indeks Prestasi Kumulatif
                                </p>
                                <div className="mt-1.5 flex items-baseline">
                                    <strong className="text-5xl font-black tracking-tight text-[#0f172a]">
                                        {student.gpa}
                                    </strong>
                                    <span className="ml-1.5 text-xl font-semibold text-[#64748B]">
                                        / {student.maxGpa}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="rounded-2xl bg-[#e8ecf2] p-4 shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff]">
                                    <p className="text-[10px] font-bold uppercase text-[#64748B]">
                                        Beban SKS
                                    </p>
                                    <p className="mt-1 text-lg font-bold text-[#0f172a]">
                                        {student.activeCredits}
                                        <span className="ml-1 text-xs font-normal text-[#64748B]">
                                            SKS
                                        </span>
                                    </p>
                                </div>

                                <div className="rounded-2xl bg-[#e8ecf2] p-4 shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff]">
                                    <p className="text-[10px] font-bold uppercase text-[#64748B]">
                                        Ranking Kelas
                                    </p>
                                    <p className="mt-1 text-lg font-bold text-[#2563eb]">
                                        #{student.rank}
                                        <span className="ml-1 text-xs font-normal text-[#64748B]">
                                            /{student.totalStudents}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 flex flex-col gap-3 border-t border-[#c8cfd8] pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <span className="flex items-center gap-2 text-xs text-[#64748B]">
                                <Info size={14} className="text-[#2563eb]" />
                                Diperbarui pada 23 Okt 2024 oleh Wali Kelas
                            </span>

                            <Link href="/siswa/nilai" className={pill}>
                                <FileText size={14} />
                                Lihat Transkrip Lengkap
                            </Link>
                        </div>
                    </div>
                </Card>

                {/* ATTENDANCE */}
                <Card className="rounded-3xl bg-[#e8ecf2] p-6 shadow-[10px_10px_20px_#c8cfd8,-10px_-10px_20px_#ffffff] border-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e8ecf2] text-[#0f172a] shadow-[6px_6px_12px_#c8cfd8,-6px_-6px_12px_#ffffff]">
                                <CalendarDays size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                                    Presensi Semester
                                </p>
                                <h2 className="text-base font-bold text-[#0f172a]">
                                    Tingkat Kehadiran
                                </h2>
                            </div>
                        </div>

                        <span className="rounded-full bg-[#e8ecf2] px-3.5 py-1.5 text-xs font-bold text-[#2563eb] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#ffffff]">
                            Sangat Baik
                        </span>
                    </div>

                    <div className="mt-7 flex flex-col items-center justify-between gap-5 sm:flex-row">
                        {/* DONUT */}
                        <div
                            className="relative grid h-32 w-32 shrink-0 place-items-center rounded-full shadow-[6px_6px_12px_#c8cfd8,-6px_-6px_12px_#ffffff]"
                            style={{
                                background: `conic-gradient(
                                #0f172a ${attendance.percentage}%,
                                #c8cfd8 ${attendance.percentage}% 100%
                              )`,
                            }}
                        >
                            <div className="grid h-[104px] w-[104px] place-items-center rounded-full bg-[#e8ecf2] shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff]">
                                <div className="text-center">
                                    <p className="text-xl font-black text-[#0f172a]">
                                        {attendance.percentage}%
                                    </p>
                                    <p className="text-[9px] font-bold text-[#64748B]">
                                        {attendance.present}/{attendance.total}{" "}
                                        SESI
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* DETAILS */}
                        <div className="w-full space-y-2.5 text-xs sm:max-w-[150px]">
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#2563eb]" />
                                <span className="text-[#64748B]">Hadir</span>
                                <strong className="ml-auto text-[#0f172a]">
                                    {attendance.present}
                                </strong>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#2563eb]" />
                                <span className="text-[#64748B]">Izin</span>
                                <strong className="ml-auto text-[#0f172a]">
                                    {attendance.permission}
                                </strong>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#64748B]" />
                                <span className="text-[#64748B]">Sakit</span>
                                <strong className="ml-auto text-[#0f172a]">
                                    {attendance.sick}
                                </strong>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#dc2626]" />
                                <span className="text-[#64748B]">Alpa</span>
                                <strong className="ml-auto text-[#dc2626]">
                                    {attendance.absent}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#c8cfd8] pt-4">
                        <span className="text-xs text-[#64748B]">
                            Batas Absen: Maks {attendance.maxAbsent} Sesi
                        </span>

                        <Link
                            href="/siswa/presensi"
                            className="grid h-9 w-9 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[4px_4px_8px_#c8cfd8,-4px_-4px_8px_#ffffff] transition-all hover:shadow-[inset_2px_2px_4px_#c8cfd8]"
                        >
                            <ArrowRight size={15} />
                        </Link>
                    </div>
                </Card>
            </div>

            {/* SPP ALERT (JIKA ADA TAGIHAN PENDING) */}
            {dbPayments && dbPayments.unpaid_count > 0 && (
                <div className="flex flex-col gap-3 rounded-2xl bg-[#e8ecf2] p-4 sm:flex-row sm:items-center sm:justify-between shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff] border-l-4 border-[#2563eb]">
                    <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e8ecf2] text-[#2563eb] shadow-[4px_4px_8px_#c8cfd8]">
                            <Info size={18} />
                        </span>
                        <div>
                            <h4 className="text-sm font-bold text-[#0f172a]">
                                Status Pembayaran SPP
                            </h4>
                            <p className="text-xs text-[#64748B]">
                                Terdapat {dbPayments.unpaid_count} tagihan SPP
                                belum diselesaikan (Total: Rp{" "}
                                {Number(
                                    dbPayments.unpaid_amount,
                                ).toLocaleString("id-ID")}
                                ).
                            </p>
                        </div>
                    </div>
                    <span className="text-xs font-bold text-[#2563eb]">
                        Hubungi Bagian Keuangan / Orang Tua
                    </span>
                </div>
            )}

            {/* TODAY SCHEDULE */}
            <section>
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="border-l-4 border-[#2563eb] pl-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#2563eb]">
                            Agenda Hari Ini
                        </p>
                        <h2 className="text-2xl font-bold text-[#0f172a]">
                            Jadwal Pembelajaran • Rabu
                        </h2>
                        <p className="text-xs text-[#64748B]">
                            {schedules.length} sesi pembelajaran terjadwal hari
                            ini
                        </p>
                    </div>

                    <Link
                        href="/siswa/jadwal"
                        className={`${pill} hidden sm:inline-flex`}
                    >
                        Lihat Semua Jadwal
                        <ArrowRight size={14} />
                    </Link>
                </div>

                <div className="space-y-4">
                    {schedules.map((item) => (
                        <Card
                            key={item.id}
                            className={`rounded-2xl bg-[#e8ecf2] p-5 shadow-[8px_8px_16px_#c8cfd8,-8px_-8px_16px_#ffffff] border-0 transition-all ${
                                item.status === "Sedang Berlangsung"
                                    ? "border-l-4 border-l-[#0f172a] shadow-[inset_2px_2px_6px_#c8cfd8]"
                                    : ""
                            }`}
                        >
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                                <div className="flex w-full shrink-0 items-center justify-between gap-3 lg:w-38 lg:flex-col lg:justify-center lg:gap-1 lg:rounded-2xl lg:bg-[#e8ecf2] lg:p-3.5 lg:shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]">
                                    <span className="text-sm font-bold text-[#0f172a]">
                                        {item.time}
                                    </span>
                                    <span className="rounded-full bg-[#e8ecf2] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#64748B] shadow-[2px_2px_4px_#c8cfd8,-2px_-2px_4px_#ffffff]">
                                        Sesi {item.session}
                                    </span>
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <h3 className="text-lg font-bold text-[#0f172a]">
                                            {item.subject}
                                        </h3>
                                        <span className="rounded-full bg-[#e8ecf2] px-3 py-1 text-[10px] font-semibold text-[#64748B] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#ffffff]">
                                            {item.type}
                                        </span>
                                    </div>

                                    <div className="mt-2.5 flex flex-col gap-2 text-xs text-[#64748B] sm:flex-row sm:gap-6">
                                        <span className="flex items-center gap-1.5">
                                            <MapPin
                                                size={13}
                                                className="text-[#2563eb]"
                                            />{" "}
                                            {item.room}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <UserRound
                                                size={13}
                                                className="text-[#2563eb]"
                                            />{" "}
                                            {item.teacher}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-3 lg:justify-end">
                                    <ScheduleStatus status={item.status} />

                                    {item.status === "Selesai" && (
                                        <button className="grid h-10 w-10 place-items-center rounded-full bg-[#e8ecf2] text-[#64748B] shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff] transition-all hover:shadow-[inset_2px_2px_4px_#c8cfd8]">
                                            <FolderOpen size={16} />
                                        </button>
                                    )}

                                    {item.status === "Sedang Berlangsung" && (
                                        <>
                                            <Link
                                                href="/siswa/presensi"
                                                className="rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-semibold text-[#0f172a] shadow-[4px_4px_8px_#c8cfd8,-4px_-4px_8px_#ffffff] transition-all hover:shadow-[inset_2px_2px_4px_#c8cfd8]"
                                            >
                                                <Check
                                                    size={13}
                                                    className="mr-1.5 inline text-[#10b981]"
                                                />{" "}
                                                Isi Presensi
                                            </Link>
                                            <Link
                                                href="/siswa/materi"
                                                className="rounded-full bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white shadow-[4px_4px_8px_#c8cfd8] transition-all hover:bg-[#1d4ed8]"
                                            >
                                                <BookOpen
                                                    size={13}
                                                    className="mr-1.5 inline text-[#60a5fa]"
                                                />{" "}
                                                Buka Modul
                                            </Link>
                                        </>
                                    )}

                                    {item.status === "Mendatang" && (
                                        <Link
                                            href="/siswa/materi"
                                            className="grid h-10 w-10 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff] transition-all hover:shadow-[inset_2px_2px_4px_#c8cfd8]"
                                        >
                                            <BookOpen size={16} />
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            </section>

            {/* ANNOUNCEMENTS */}
            <section>
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="border-l-4 border-[#2563eb] pl-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#2563eb]">
                            Informasi Terbaru
                        </p>
                        <h2 className="text-2xl font-bold text-[#0f172a]">
                            Pengumuman Sekolah
                        </h2>
                    </div>

                    <Link className={pill} href="/siswa/pengumuman">
                        Lihat Semua
                        <ArrowRight size={14} />
                    </Link>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    {announcements.map((item) => (
                        <Card
                            key={item.id}
                            className="rounded-3xl bg-[#e8ecf2] p-6 shadow-[10px_10px_20px_#c8cfd8,-10px_-10px_20px_#ffffff] border-0 flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-start justify-between">
                                    <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#e8ecf2] text-[#0f172a] shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff]">
                                        <FileText size={18} />
                                    </div>
                                    <span className={pill}>
                                        {item.category}
                                    </span>
                                </div>

                                <h3 className="mt-5 text-base font-bold text-[#0f172a]">
                                    {item.title}
                                </h3>
                            </div>

                            <p className="mt-6 text-xs font-semibold text-[#64748B] border-t border-[#c8cfd8] pt-4">
                                {item.date}
                            </p>
                        </Card>
                    ))}
                </div>
            </section>
        </div>
    );
}

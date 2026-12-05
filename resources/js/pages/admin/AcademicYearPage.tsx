import { useEffect, useMemo, useState } from "react";
import { router, useForm, usePage } from "@inertiajs/react";
import {
    Plus,
    Search,
    CalendarDays,
    CheckCircle2,
    Edit3,
    Trash2,
    X,
    BookOpen,
    Power,
    GraduationCap,
    Clock3,
} from "lucide-react";

interface SemesterRecord {
    id: number;
    name: "Ganjil" | "Genap";
    start_date: string;
    end_date: string;
    is_active: boolean;
}

interface AcademicYearRecord {
    id: number;
    name: string;
    start_date: string;
    end_date: string;
    is_active: boolean;
    semesters: SemesterRecord[];
}

interface AcademicYearPageProps {
    academicYears?: AcademicYearRecord[];
    activeYear?: AcademicYearRecord | null;
}

export default function AcademicYearPage({
    academicYears = [],
    activeYear = null,
}: AcademicYearPageProps) {
    const page = usePage<{ flash?: { success?: string; error?: string } }>();
    const flash = page.props.flash;

    const [searchQuery, setSearchQuery] = useState("");
    const [feedback, setFeedback] = useState("");

    const [showYearModal, setShowYearModal] = useState(false);
    const [editingYear, setEditingYear] = useState<AcademicYearRecord | null>(
        null,
    );

    const [showSemesterModal, setShowSemesterModal] = useState(false);
    const [selectedYear, setSelectedYear] = useState<AcademicYearRecord | null>(
        null,
    );
    const [editingSemester, setEditingSemester] =
        useState<SemesterRecord | null>(null);

    const yearForm = useForm({
        name: "",
        start_date: "",
        end_date: "",
    });

    const semesterForm = useForm({
        name: "Ganjil" as "Ganjil" | "Genap",
        start_date: "",
        end_date: "",
    });

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setFeedback(flash.success || flash.error || "");
            const timer = setTimeout(() => setFeedback(""), 4000);
            return () => clearTimeout(timer);
        }
    }, [flash?.success, flash?.error]);

    const filteredYears = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        if (!query) return academicYears;

        return academicYears.filter((year) =>
            year.name.toLowerCase().includes(query),
        );
    }, [academicYears, searchQuery]);

    const totalSemesters = academicYears.reduce(
        (total, year) => total + year.semesters.length,
        0,
    );

    const activeSemester = academicYears
        .flatMap((year) => year.semesters)
        .find((semester) => semester.is_active);

    const formatDate = (date: string) => {
        if (!date) return "-";

        return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };

    const openCreateYear = () => {
        setEditingYear(null);
        yearForm.reset();
        yearForm.clearErrors();
        setShowYearModal(true);
    };

    const openEditYear = (year: AcademicYearRecord) => {
        setEditingYear(year);
        yearForm.setData({
            name: year.name,
            start_date: year.start_date,
            end_date: year.end_date,
        });
        yearForm.clearErrors();
        setShowYearModal(true);
    };

    const handleSaveYear = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (editingYear) {
            yearForm.put(`/admin/tahun-ajaran/${editingYear.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setShowYearModal(false);
                    setEditingYear(null);
                    yearForm.reset();
                },
            });
        } else {
            yearForm.post("/admin/tahun-ajaran", {
                preserveScroll: true,
                onSuccess: () => {
                    setShowYearModal(false);
                    yearForm.reset();
                },
            });
        }
    };

    const handleActivateYear = (year: AcademicYearRecord) => {
        if (year.is_active) return;

        if (
            !window.confirm(
                `Aktifkan tahun ajaran ${year.name}? Tahun ajaran aktif sebelumnya akan dinonaktifkan.`,
            )
        ) {
            return;
        }

        router.patch(
            `/admin/tahun-ajaran/${year.id}/aktifkan`,
            {},
            { preserveScroll: true },
        );
    };

    const handleDeleteYear = (year: AcademicYearRecord) => {
        if (year.semesters.length > 0) {
            window.alert(
                "Hapus seluruh semester dalam tahun ajaran ini terlebih dahulu.",
            );
            return;
        }

        if (
            !window.confirm(`Yakin ingin menghapus tahun ajaran ${year.name}?`)
        ) {
            return;
        }

        router.delete(`/admin/tahun-ajaran/${year.id}`, {
            preserveScroll: true,
        });
    };

    const openCreateSemester = (year: AcademicYearRecord) => {
        setSelectedYear(year);
        setEditingSemester(null);
        semesterForm.reset();
        semesterForm.clearErrors();
        setShowSemesterModal(true);
    };

    const openEditSemester = (
        year: AcademicYearRecord,
        semester: SemesterRecord,
    ) => {
        setSelectedYear(year);
        setEditingSemester(semester);
        semesterForm.setData({
            name: semester.name,
            start_date: semester.start_date,
            end_date: semester.end_date,
        });
        semesterForm.clearErrors();
        setShowSemesterModal(true);
    };

    const handleSaveSemester = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!selectedYear) return;

        if (editingSemester) {
            semesterForm.put(`/admin/semester/${editingSemester.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setShowSemesterModal(false);
                    setEditingSemester(null);
                    setSelectedYear(null);
                    semesterForm.reset();
                },
            });
        } else {
            semesterForm.post(
                `/admin/tahun-ajaran/${selectedYear.id}/semester`,
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setShowSemesterModal(false);
                        setSelectedYear(null);
                        semesterForm.reset();
                    },
                },
            );
        }
    };

    const handleActivateSemester = (semester: SemesterRecord) => {
        if (semester.is_active) return;

        if (
            !window.confirm(
                `Aktifkan semester ${semester.name}? Semester aktif sebelumnya akan dinonaktifkan.`,
            )
        ) {
            return;
        }

        router.patch(
            `/admin/semester/${semester.id}/aktifkan`,
            {},
            { preserveScroll: true },
        );
    };

    const handleDeleteSemester = (semester: SemesterRecord) => {
        if (
            !window.confirm(`Yakin ingin menghapus semester ${semester.name}?`)
        ) {
            return;
        }

        router.delete(`/admin/semester/${semester.id}`, {
            preserveScroll: true,
        });
    };

    const ErrorText = ({ message }: { message?: string }) =>
        message ? (
            <span className="mt-1 block text-[10px] font-semibold text-[#e11d48]">
                {message}
            </span>
        ) : null;

    return (
        <section className="space-y-6">
            {/* HEADER */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        Database Master • Kalender Akademik
                    </span>
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
                        Tahun Ajaran & Semester
                    </h1>
                    <p className="mt-0.5 text-xs text-[#475569]">
                        Pengaturan periode akademik, semester ganjil, dan
                        semester genap sekolah.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateYear}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-2.5 text-xs font-bold text-white shadow-[3px_3px_7px_#c8cfd8] transition hover:bg-[#1d4ed8]"
                >
                    <Plus size={14} />
                    Tambah Tahun Ajaran
                </button>
            </div>

            {/* SUMMARY */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    {
                        label: "Total Tahun Ajaran",
                        value: academicYears.length,
                        sub: "Terdaftar di sistem",
                        icon: CalendarDays,
                        color: "text-[#0f172a]",
                    },
                    {
                        label: "Tahun Ajaran Aktif",
                        value: activeYear?.name || "Belum ada",
                        sub: activeYear ? "Periode berjalan" : "Belum diatur",
                        icon: GraduationCap,
                        color: "text-[#2563eb]",
                    },
                    {
                        label: "Total Semester",
                        value: totalSemesters,
                        sub: "Ganjil dan Genap",
                        icon: BookOpen,
                        color: "text-[#0f172a]",
                    },
                    {
                        label: "Semester Aktif",
                        value: activeSemester?.name || "Belum ada",
                        sub: "Semester berjalan",
                        icon: Clock3,
                        color: "text-[#2563eb]",
                    },
                ].map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="rounded-2xl bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]"
                        >
                            <div className="flex items-center justify-between">
                                <span
                                    className={`text-[11px] font-bold ${item.color}`}
                                >
                                    {item.label}
                                </span>
                                <Icon size={17} className={item.color} />
                            </div>
                            <strong
                                className={`mt-2 block text-xl font-black ${item.color}`}
                            >
                                {item.value}
                            </strong>
                            <span className="text-[10px] text-[#64748b]">
                                {item.sub}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* FEEDBACK */}
            {feedback && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#dbeafe] px-4 py-3 text-xs font-semibold text-[#2563eb] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                    <CheckCircle2 size={16} />
                    <span>{feedback}</span>
                </div>
            )}

            {/* ACTIVE YEAR INFORMATION */}
            <div className="rounded-[24px] bg-[#2563eb] p-5 text-white shadow-[5px_5px_12px_#c8cfd8] sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                            Tahun Ajaran Berjalan
                        </span>

                        <h2 className="mt-1 text-xl font-extrabold">
                            {activeYear?.name || "Belum ada tahun ajaran aktif"}
                        </h2>

                        <p className="mt-1 text-xs text-white/70">
                            {activeYear
                                ? `${formatDate(activeYear.start_date)} – ${formatDate(activeYear.end_date)}`
                                : "Tambahkan tahun ajaran dan aktifkan untuk mulai mengelola data akademik."}
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-start rounded-full bg-white/10 px-3 py-2 text-[10px] font-bold text-white">
                        <span className="h-2 w-2 rounded-full bg-[#10b981]" />
                        {activeYear ? "TAHUN AJARAN AKTIF" : "BELUM DIATUR"}
                    </div>
                </div>
            </div>

            {/* SEARCH */}
            <div className="flex items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-3 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                <Search size={16} className="text-[#475569]" />
                <input
                    type="text"
                    placeholder="Cari tahun ajaran..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent text-xs text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
                />
            </div>

            {/* ACADEMIC YEAR LIST */}
            <div className="space-y-4">
                {filteredYears.length === 0 ? (
                    <div className="rounded-[28px] bg-[#e8ecf2] px-5 py-12 text-center shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff]">
                        <CalendarDays
                            size={32}
                            className="mx-auto text-[#94a3b8]"
                        />
                        <h3 className="mt-3 text-sm font-extrabold text-[#0f172a]">
                            {searchQuery
                                ? "Tahun ajaran tidak ditemukan"
                                : "Belum ada tahun ajaran"}
                        </h3>
                        <p className="mt-1 text-xs text-[#64748b]">
                            {searchQuery
                                ? "Coba gunakan kata kunci pencarian lain."
                                : "Tambahkan tahun ajaran pertama untuk mulai mengatur periode akademik."}
                        </p>
                        {!searchQuery && (
                            <button
                                type="button"
                                onClick={openCreateYear}
                                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1d4ed8]"
                            >
                                <Plus size={14} />
                                Tambah Tahun Ajaran
                            </button>
                        )}
                    </div>
                ) : (
                    filteredYears.map((year) => (
                        <div
                            key={year.id}
                            className="overflow-hidden rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-6"
                        >
                            {/* YEAR HEADER */}
                            <div className="flex flex-col gap-3 border-b border-[#d5dce6] pb-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-start gap-3">
                                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#dbe8f5] text-[#0f172a]">
                                        <CalendarDays size={20} />
                                    </div>

                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-base font-extrabold text-[#0f172a]">
                                                {year.name}
                                            </h3>

                                            {year.is_active && (
                                                <span className="rounded-full bg-[#dbeafe] px-2.5 py-1 text-[9px] font-extrabold text-[#2563eb]">
                                                    AKTIF
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-1 text-[11px] text-[#64748b]">
                                            {formatDate(year.start_date)} –{" "}
                                            {formatDate(year.end_date)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    {!year.is_active && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleActivateYear(year)
                                            }
                                            className="inline-flex items-center gap-1 rounded-full bg-[#dbeafe] px-3 py-2 text-[10px] font-bold text-[#2563eb] transition hover:bg-[#bfdbfe]"
                                        >
                                            <Power size={12} />
                                            Aktifkan
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => openEditYear(year)}
                                        className="inline-flex items-center gap-1 rounded-full bg-[#e8ecf2] px-3 py-2 text-[10px] font-bold text-[#0f172a] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:text-[#2563eb]"
                                    >
                                        <Edit3 size={12} />
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleDeleteYear(year)}
                                        disabled={year.semesters.length > 0}
                                        title={
                                            year.semesters.length > 0
                                                ? "Hapus semester terlebih dahulu"
                                                : "Hapus tahun ajaran"
                                        }
                                        className="inline-flex items-center gap-1 rounded-full bg-[#fee2e2] px-3 py-2 text-[10px] font-bold text-[#dc2626] transition hover:bg-[#fecaca] disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <Trash2 size={12} />
                                        Hapus
                                    </button>
                                </div>
                            </div>

                            {/* SEMESTER HEADER */}
                            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h4 className="text-xs font-extrabold text-[#0f172a]">
                                        Daftar Semester
                                    </h4>
                                    <p className="mt-0.5 text-[10px] text-[#64748b]">
                                        {year.semesters.length} semester
                                        terdaftar
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => openCreateSemester(year)}
                                    className="inline-flex items-center justify-center gap-1 rounded-full bg-[#2563eb] px-3.5 py-2 text-[10px] font-bold text-white transition hover:bg-[#1d4ed8]"
                                >
                                    <Plus size={13} />
                                    Tambah Semester
                                </button>
                            </div>

                            {/* SEMESTER CARDS */}
                            {year.semesters.length === 0 ? (
                                <div className="mt-3 rounded-2xl bg-[#e8ecf2] px-4 py-7 text-center shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                    <BookOpen
                                        size={23}
                                        className="mx-auto text-[#94a3b8]"
                                    />
                                    <p className="mt-2 text-[11px] font-semibold text-[#64748b]">
                                        Belum ada semester pada tahun ajaran
                                        ini.
                                    </p>
                                </div>
                            ) : (
                                <div className="mt-3 grid gap-3 md:grid-cols-2">
                                    {year.semesters.map((semester) => (
                                        <div
                                            key={semester.id}
                                            className="rounded-2xl bg-[#e8ecf2] p-4 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-sm font-extrabold text-[#0f172a]">
                                                            Semester{" "}
                                                            {semester.name}
                                                        </span>

                                                        {semester.is_active && (
                                                            <span className="rounded-full bg-[#dbeafe] px-2 py-0.5 text-[9px] font-extrabold text-[#2563eb]">
                                                                AKTIF
                                                            </span>
                                                        )}
                                                    </div>

                                                    <p className="mt-1 text-[10px] text-[#64748b]">
                                                        {formatDate(
                                                            semester.start_date,
                                                        )}{" "}
                                                        –{" "}
                                                        {formatDate(
                                                            semester.end_date,
                                                        )}
                                                    </p>
                                                </div>

                                                <BookOpen
                                                    size={18}
                                                    className="text-[#2563eb]"
                                                />
                                            </div>

                                            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#d5dce6] pt-3">
                                                {!semester.is_active && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleActivateSemester(
                                                                semester,
                                                            )
                                                        }
                                                        disabled={
                                                            !year.is_active
                                                        }
                                                        title={
                                                            !year.is_active
                                                                ? "Aktifkan tahun ajaran terlebih dahulu"
                                                                : "Aktifkan semester"
                                                        }
                                                        className="inline-flex items-center gap-1 rounded-full bg-[#dbeafe] px-3 py-1.5 text-[10px] font-bold text-[#2563eb] transition hover:bg-[#bfdbfe] disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        <Power size={11} />
                                                        Aktifkan
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditSemester(
                                                            year,
                                                            semester,
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1 rounded-full bg-[#e8ecf2] px-3 py-1.5 text-[10px] font-bold text-[#0f172a] shadow-[2px_2px_4px_#c8cfd8,-2px_-2px_4px_#fff]"
                                                >
                                                    <Edit3 size={11} />
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDeleteSemester(
                                                            semester,
                                                        )
                                                    }
                                                    disabled={
                                                        semester.is_active
                                                    }
                                                    title={
                                                        semester.is_active
                                                            ? "Nonaktifkan semester sebelum menghapus"
                                                            : "Hapus semester"
                                                    }
                                                    className="inline-flex items-center gap-1 rounded-full bg-[#fee2e2] px-3 py-1.5 text-[10px] font-bold text-[#dc2626] transition hover:bg-[#fecaca] disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <Trash2 size={11} />
                                                    Hapus
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* MODAL TAHUN AJARAN */}
            {showYearModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase text-[#475569]">
                                    Kalender Akademik
                                </span>
                                <h3 className="text-base font-extrabold text-[#0f172a]">
                                    {editingYear
                                        ? "Edit Tahun Ajaran"
                                        : "Tambah Tahun Ajaran"}
                                </h3>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowYearModal(false)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSaveYear}
                            className="mt-4 space-y-3"
                        >
                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Nama Tahun Ajaran
                                </label>
                                <input
                                    type="text"
                                    value={yearForm.data.name}
                                    onChange={(e) =>
                                        yearForm.setData("name", e.target.value)
                                    }
                                    placeholder="Contoh: 2026/2027"
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] px-3 py-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                />
                                <ErrorText message={yearForm.errors.name} />
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-bold text-[#0f172a]">
                                        Tanggal Mulai
                                    </label>
                                    <input
                                        type="date"
                                        value={yearForm.data.start_date}
                                        onChange={(e) =>
                                            yearForm.setData(
                                                "start_date",
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 w-full rounded-2xl bg-[#e8ecf2] px-3 py-2.5 text-xs font-semibold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    />
                                    <ErrorText
                                        message={yearForm.errors.start_date}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-[#0f172a]">
                                        Tanggal Selesai
                                    </label>
                                    <input
                                        type="date"
                                        value={yearForm.data.end_date}
                                        onChange={(e) =>
                                            yearForm.setData(
                                                "end_date",
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 w-full rounded-2xl bg-[#e8ecf2] px-3 py-2.5 text-xs font-semibold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_5px_#fff] outline-none"
                                    />
                                    <ErrorText
                                        message={yearForm.errors.end_date}
                                    />
                                </div>
                            </div>

                            <div className="mt-4 flex justify-end gap-2 border-t border-[#d5dce6] pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowYearModal(false)}
                                    className="rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={yearForm.processing}
                                    className="rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8] disabled:opacity-50"
                                >
                                    {yearForm.processing
                                        ? "Menyimpan..."
                                        : "Simpan Tahun Ajaran"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL SEMESTER */}
            {showSemesterModal && selectedYear && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase text-[#475569]">
                                    Tahun Ajaran {selectedYear.name}
                                </span>
                                <h3 className="text-base font-extrabold text-[#0f172a]">
                                    {editingSemester
                                        ? "Edit Semester"
                                        : "Tambah Semester"}
                                </h3>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowSemesterModal(false)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSaveSemester}
                            className="mt-4 space-y-3"
                        >
                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Jenis Semester
                                </label>
                                <select
                                    value={semesterForm.data.name}
                                    onChange={(e) =>
                                        semesterForm.setData(
                                            "name",
                                            e.target.value as
                                                | "Ganjil"
                                                | "Genap",
                                        )
                                    }
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] px-3 py-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                >
                                    <option value="Ganjil">
                                        Semester Ganjil
                                    </option>
                                    <option value="Genap">
                                        Semester Genap
                                    </option>
                                </select>
                                <ErrorText message={semesterForm.errors.name} />
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-bold text-[#0f172a]">
                                        Tanggal Mulai
                                    </label>
                                    <input
                                        type="date"
                                        min={selectedYear.start_date}
                                        max={selectedYear.end_date}
                                        value={semesterForm.data.start_date}
                                        onChange={(e) =>
                                            semesterForm.setData(
                                                "start_date",
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 w-full rounded-2xl bg-[#e8ecf2] px-3 py-2.5 text-xs font-semibold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    />
                                    <ErrorText
                                        message={semesterForm.errors.start_date}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-[#0f172a]">
                                        Tanggal Selesai
                                    </label>
                                    <input
                                        type="date"
                                        min={
                                            semesterForm.data.start_date ||
                                            selectedYear.start_date
                                        }
                                        max={selectedYear.end_date}
                                        value={semesterForm.data.end_date}
                                        onChange={(e) =>
                                            semesterForm.setData(
                                                "end_date",
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 w-full rounded-2xl bg-[#e8ecf2] px-3 py-2.5 text-xs font-semibold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    />
                                    <ErrorText
                                        message={semesterForm.errors.end_date}
                                    />
                                </div>
                            </div>

                            <p className="rounded-xl bg-[#dbe8f5] p-3 text-[10px] font-medium text-[#0f172a]">
                                Periode semester harus berada di dalam rentang
                                tahun ajaran {selectedYear.name}.
                            </p>

                            <div className="mt-4 flex justify-end gap-2 border-t border-[#d5dce6] pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowSemesterModal(false)}
                                    className="rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={semesterForm.processing}
                                    className="rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8] disabled:opacity-50"
                                >
                                    {semesterForm.processing
                                        ? "Menyimpan..."
                                        : "Simpan Semester"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}

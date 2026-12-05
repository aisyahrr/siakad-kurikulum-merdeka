import { useEffect, useState, useMemo } from "react";
import { router, useForm, usePage } from "@inertiajs/react";
import {
    Search,
    Plus,
    CheckCircle2,
    Edit3,
    X,
    BookOpen,
    Trash2,
} from "lucide-react";

interface TeachingAssignmentRecord {
    id?: number;
    subject_id: number;
    subject_name?: string;
    school_class_id: number;
    class_name?: string;
    weekly_hours: number;
    description?: string | null;
}

interface StudentRecord {
    id: string | number;
    name: string;
    nisn: string;
    rombel: string;
    rombelId?: number | null;
    angkatan: string;
    gender: "L" | "P" | "-";
    status: "Aktif" | "Mutasi" | "Lulus";
}

interface TeacherRecord {
    id: string | number;
    name: string;
    nip: string;
    mainSubject: string;
    homeroomClass?: string;
    homeroomClassId?: number | null;
    teachingHours: number;
    teachingAssignments: TeachingAssignmentRecord[];
    status: "PNS" | "PPPK" | "Honorer";
}

interface ClassOption {
    id: number;
    name: string;
}

interface SubjectOption {
    id: number;
    name: string;
}

interface SemesterInfo {
    id: number;
    name: string;
    is_active: boolean;
}

interface StudentUserOption {
    id: string | number;
    name: string;
    email: string;
    nisn?: string | null;
    hasStudentProfile: boolean;
}

interface DataAkademikProps {
    students?: StudentRecord[];
    teachers?: TeacherRecord[];
    classes?: ClassOption[];
    subjects?: SubjectOption[];
    studentUsers?: StudentUserOption[];
    activeSemester?: SemesterInfo | null;
}

export default function DataAkademikPage({
    students = [],
    teachers = [],
    classes = [],
    subjects = [],
    studentUsers = [],
    activeSemester = null,
}: DataAkademikProps = {}) {
    const page = usePage<{ flash?: { success?: string; error?: string } }>();
    const flash = page.props.flash;

    const [activeTab, setActiveTab] = useState<"siswa" | "guru">("siswa");
    const [searchQuery, setSearchQuery] = useState("");
    const [classFilter, setClassFilter] = useState("Semua");
    const [modalStudent, setModalStudent] = useState(false);
    const [studentSearch, setStudentSearch] = useState("");
    const [modalAssignHomeroom, setModalAssignHomeroom] =
        useState<TeacherRecord | null>(null);
    const [modalAssignTeaching, setModalAssignTeaching] =
        useState<TeacherRecord | null>(null);
    const [assignedClassId, setAssignedClassId] = useState<string>("");
    const [feedback, setFeedback] = useState("");

    const studentForm = useForm({
        user_ids: [] as string[],
        rombel: "",
    });

    const teachingForm = useForm({
        assignments: [] as TeachingAssignmentRecord[],
    });

    const [newAssign, setNewAssign] = useState<TeachingAssignmentRecord>({
        subject_id: 0,
        school_class_id: 0,
        weekly_hours: 2,
    });

    useEffect(() => {
        if (flash?.success) {
            setFeedback(flash.success);
            const timer = setTimeout(() => setFeedback(""), 4000);
            return () => clearTimeout(timer);
        }
        if (flash?.error) {
            setFeedback(flash.error);
            const timer = setTimeout(() => setFeedback(""), 4000);
            return () => clearTimeout(timer);
        }
    }, [flash?.success, flash?.error]);

    const rombelOptions = useMemo(
        () => ["Semua", ...classes.map((item) => item.name)],
        [classes],
    );

    // Top summary metrics
    const summary = useMemo(() => {
        const totalStudents = students.length;
        const totalTeachers = teachers.length;
        const assignedHomeroom = teachers.filter((t) => t.homeroomClass).length;
        return { totalStudents, totalTeachers, assignedHomeroom };
    }, [students, teachers]);

    const filteredStudents = useMemo(() => {
        return students.filter((s) => {
            const matchSearch =
                s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.nisn.includes(searchQuery);
            const matchClass =
                classFilter === "Semua" || s.rombel === classFilter;
            return matchSearch && matchClass;
        });
    }, [students, searchQuery, classFilter]);

    const filteredTeachers = useMemo(() => {
        return teachers.filter((t) => {
            return (
                t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.nip.includes(searchQuery) ||
                t.mainSubject.toLowerCase().includes(searchQuery.toLowerCase())
            );
        });
    }, [teachers, searchQuery]);

    const filteredStudentUsers = useMemo(() => {
        const query = studentSearch.trim().toLowerCase();

        return studentUsers.filter((user) => {
            if (!user.hasStudentProfile) return false;

            if (!query) return true;

            return [user.name, user.email, user.nisn ?? ""]
                .join(" ")
                .toLowerCase()
                .includes(query);
        });
    }, [studentUsers, studentSearch]);

    const selectedUserIds = studentForm.data.user_ids;

    const toggleStudentUser = (userId: string) => {
        const next = selectedUserIds.includes(userId)
            ? selectedUserIds.filter((id) => id !== userId)
            : [...selectedUserIds, userId];
        studentForm.setData("user_ids", next);
    };

    const openStudentModal = () => {
        studentForm.reset();
        studentForm.clearErrors();
        setStudentSearch("");
        setModalStudent(true);
    };

    const openAssignModal = (teacher: TeacherRecord) => {
        setModalAssignHomeroom(teacher);
        setAssignedClassId(
            teacher.homeroomClassId ? String(teacher.homeroomClassId) : "none",
        );
    };

    const openTeachingModal = (teacher: TeacherRecord) => {
        setModalAssignTeaching(teacher);
        teachingForm.setData(
            "assignments",
            teacher.teachingAssignments ? [...teacher.teachingAssignments] : [],
        );
        setNewAssign({
            subject_id: subjects[0]?.id || 0,
            school_class_id: classes[0]?.id || 0,
            weekly_hours: 2,
        });
        teachingForm.clearErrors();
    };

    const handleAddTeachingRow = () => {
        const subjectId = Number(newAssign.subject_id);
        const classId = Number(newAssign.school_class_id);
        const weeklyHours = Number(newAssign.weekly_hours);

        if (!subjectId || !classId || weeklyHours < 1) {
            alert(
                "Pilih mata pelajaran, kelas, dan isi jam mengajar dengan benar.",
            );
            return;
        }

        const subj = subjects.find((s) => s.id === subjectId);
        const cls = classes.find((c) => c.id === classId);

        const newAssignment: TeachingAssignmentRecord = {
            subject_id: subjectId,
            subject_name: subj?.name,
            school_class_id: classId,
            class_name: cls?.name,
            weekly_hours: weeklyHours,
        };

        teachingForm.setData("assignments", [
            ...teachingForm.data.assignments,
            newAssignment,
        ]);

        console.log("PENUGASAN DITAMBAHKAN:", newAssignment);
    };

    const handleRemoveTeachingRow = (index: number) => {
        const next = [...teachingForm.data.assignments];
        next.splice(index, 1);
        teachingForm.setData("assignments", next);
    };

    const handleSaveTeaching = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!modalAssignTeaching) return;

        console.log("TEACHER ID:", modalAssignTeaching.id);
        console.log("ASSIGNMENTS:", teachingForm.data.assignments);

        teachingForm.post(
            `/admin/data-akademik/guru/${modalAssignTeaching.id}/mengajar`,
            {
                preserveScroll: true,
                onBefore: () => console.log("POST DIMULAI"),
                onSuccess: () => {
                    console.log("POST BERHASIL");
                    setModalAssignTeaching(null);
                },
                onError: (errors) => console.log("POST ERROR:", errors),
                onFinish: () => console.log("POST SELESAI"),
            },
        );
    };

    const handleAssignHomeroom = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!modalAssignHomeroom) return;

        router.post(
            `/admin/data-akademik/guru/${modalAssignHomeroom.id}/wali-kelas`,
            {
                class_id: assignedClassId === "none" ? null : assignedClassId,
            },
            {
                preserveScroll: true,
                onSuccess: () => setModalAssignHomeroom(null),
            },
        );
    };

    const handleAddStudent = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        studentForm.post("/admin/data-akademik/siswa", {
            preserveScroll: true,
            onSuccess: () => {
                setModalStudent(false);
                setStudentSearch("");
                studentForm.reset();
            },
        });
    };

    return (
        <section className="space-y-6">
            {/* HEADER SECTION */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        Database Master • Dapodik & Kurikulum Merdeka
                    </span>
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
                        Data Pokok Akademik (Siswa & Guru)
                    </h1>
                    <p className="mt-0.5 text-xs text-[#475569]">
                        Pengelolaan buku induk siswa, identitas NIP guru, serta
                        penugasan resmi Wali Kelas.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    {activeTab === "siswa" && (
                        <button
                            type="button"
                            onClick={openStudentModal}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-2 text-xs font-bold text-white shadow-[3px_3px_7px_#c8cfd8] transition hover:bg-[#1d4ed8]"
                        >
                            <Plus size={14} />
                            Tambah Siswa ke Kelas
                        </button>
                    )}
                </div>
            </div>

            {/* TOP SUMMARY ARRAY METRICS */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    {
                        label: "Total Peserta Didik",
                        value: summary.totalStudents,
                        sub: "Buku Induk Aktif",
                        colorText: "text-[#0f172a]",
                    },
                    {
                        label: "Tenaga Pengajar",
                        value: summary.totalTeachers,
                        sub: "PNS, PPPK & Honorer",
                        colorText: "text-[#2563eb]",
                    },
                    {
                        label: "Penugasan Wali Kelas",
                        value: `${summary.assignedHomeroom} Guru`,
                        sub: "Terpetakan ke Rombel",
                        colorText: "text-[#0f172a]",
                    },
                    {
                        label: "Sinkronisasi Dapodik",
                        value: "100%",
                        sub: "Validasi NISN/NIP Tuntas",
                        colorText: "text-[#2563eb]",
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-2xl bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]"
                    >
                        <span
                            className={`block text-[11px] font-bold ${item.colorText}`}
                        >
                            {item.label}
                        </span>
                        <strong
                            className={`mt-1 block text-2xl font-black ${item.colorText}`}
                        >
                            {item.value}
                        </strong>
                        <span className="text-[10px] text-[#64748b]">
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

            {/* TAB SWITCHER & FILTER BAR */}
            <div className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    {/* SEARCH BOX */}
                    <div className="flex flex-1 items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2.5 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                        <Search size={16} className="text-[#475569]" />
                        <input
                            type="text"
                            placeholder={
                                activeTab === "siswa"
                                    ? "Cari nama siswa atau NISN..."
                                    : "Cari nama guru, NIP, atau mapel..."
                            }
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-transparent text-xs text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
                        />
                    </div>

                    {/* TAB SWITCHER (SISWA VS GURU) */}
                    <div className="flex items-center gap-1.5 self-start rounded-full bg-[#e8ecf2] p-1 shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] sm:self-auto">
                        <button
                            type="button"
                            onClick={() => setActiveTab("siswa")}
                            className={`rounded-full px-4 py-1 text-[11px] font-bold transition ${
                                activeTab === "siswa"
                                    ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                    : "text-[#475569] hover:text-[#0f172a]"
                            }`}
                        >
                            Buku Induk Siswa
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab("guru")}
                            className={`rounded-full px-4 py-1 text-[11px] font-bold transition ${
                                activeTab === "guru"
                                    ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                    : "text-[#475569] hover:text-[#0f172a]"
                            }`}
                        >
                            Pendidik & Wali Kelas
                        </button>
                    </div>
                </div>

                {/* ROMBEL FILTER JIKA TAB SISWA */}
                {activeTab === "siswa" && (
                    <div className="flex flex-wrap items-center gap-1.5">
                        {rombelOptions.map((r) => (
                            <button
                                key={r}
                                type="button"
                                onClick={() => setClassFilter(r)}
                                className={`rounded-full px-3.5 py-1 text-[11px] font-bold transition ${
                                    classFilter === r
                                        ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                        : "bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] hover:text-[#0f172a]"
                                }`}
                            >
                                {r}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* TABLE CONTAINER */}
            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-7">
                <div className="overflow-x-auto">
                    {activeTab === "siswa" ? (
                        /* ================= TABEL SISWA ================= */
                        <table className="w-full min-w-[720px] text-left">
                            <thead>
                                <tr className="border-b border-[#d5dce6] text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">
                                    <th className="py-3 px-3">Nama Siswa</th>
                                    <th className="py-3 px-3">NISN Resmi</th>
                                    <th className="py-3 px-2 text-center">
                                        Rombel
                                    </th>
                                    <th className="py-3 px-2 text-center">
                                        Angkatan
                                    </th>
                                    <th className="py-3 px-2 text-center">
                                        Gender
                                    </th>
                                    <th className="py-3 px-2 text-center">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#d5dce6] text-xs">
                                {filteredStudents.map((s) => (
                                    <tr
                                        key={s.id}
                                        className="transition hover:bg-white/30"
                                    >
                                        <td className="py-3.5 px-3">
                                            <strong className="block font-bold text-[#0f172a]">
                                                {s.name}
                                            </strong>
                                        </td>
                                        <td className="py-3.5 px-3 font-semibold text-[#0f172a]">
                                            {s.nisn}
                                        </td>
                                        <td className="py-3.5 px-2 text-center">
                                            <span className="rounded-full bg-[#dbe8f5] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0f172a]">
                                                {s.rombel}
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-2 text-center font-medium text-[#475569]">
                                            {s.angkatan}
                                        </td>
                                        <td className="py-3.5 px-2 text-center font-bold text-[#475569]">
                                            {s.gender}
                                        </td>
                                        <td className="py-3.5 px-2 text-center">
                                            <span className="rounded-full bg-[#dbeafe] px-2.5 py-0.5 text-[10px] font-extrabold text-[#2563eb]">
                                                {s.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        /* ================= TABEL GURU & WALI KELAS ================= */
                        <table className="w-full min-w-[860px] text-left">
                            <thead>
                                <tr className="border-b border-[#d5dce6] text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">
                                    <th className="py-3 px-3">Nama Pendidik</th>
                                    <th className="py-3 px-3">NIP</th>
                                    <th className="py-3 px-2">
                                        Mata Pelajaran Utama
                                    </th>
                                    <th className="py-3 px-2 text-center">
                                        Penugasan Wali Kelas
                                    </th>
                                    <th className="py-3 px-2 text-center">
                                        Beban Ajar
                                    </th>
                                    <th className="py-3 px-3 text-center">
                                        Aksi Penugasan
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#d5dce6] text-xs">
                                {filteredTeachers.map((t) => (
                                    <tr
                                        key={t.id}
                                        className="transition hover:bg-white/30"
                                    >
                                        <td className="py-3.5 px-3">
                                            <strong className="block font-bold text-[#0f172a]">
                                                {t.name}
                                            </strong>
                                            <span className="text-[10px] text-[#64748b]">
                                                {t.status}
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-3 font-semibold text-[#0f172a]">
                                            {t.nip}
                                        </td>
                                        <td className="py-3.5 px-2 font-medium text-[#0f172a]">
                                            {t.mainSubject}
                                        </td>
                                        <td className="py-3.5 px-2 text-center">
                                            {t.homeroomClass ? (
                                                <span className="rounded-full bg-[#dbeafe] px-3 py-0.5 text-[10px] font-extrabold text-[#2563eb]">
                                                    Wali {t.homeroomClass}
                                                </span>
                                            ) : (
                                                <span className="text-[10px] text-[#8fa0a6]">
                                                    Hanya Guru Mapel
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3.5 px-2 text-center font-bold text-[#0f172a]">
                                            {t.teachingHours} Jam/Mgg
                                        </td>
                                        <td className="py-3.5 px-3 text-center">
                                            <div className="flex items-center justify-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openTeachingModal(t)
                                                    }
                                                    className="inline-flex items-center gap-1 rounded-full bg-[#2563eb] px-3 py-1 text-[10px] font-bold text-white shadow transition hover:bg-[#1d4ed8]"
                                                >
                                                    <BookOpen size={12} />
                                                    Atur Mengajar
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openAssignModal(t)
                                                    }
                                                    className="inline-flex items-center gap-1 rounded-full bg-[#e8ecf2] px-3 py-1 text-[10px] font-bold text-[#0f172a] shadow-[2px_2px_4px_#c8cfd8,-2px_-2px_4px_#fff] transition hover:text-[#2563eb]"
                                                >
                                                    <Edit3 size={12} />
                                                    Atur Rombel
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* MODAL TAMBAH DATA SISWA */}
            {modalStudent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase text-[#475569]">
                                    Plotting Rombel
                                </span>
                                <h3 className="text-base font-extrabold text-[#0f172a]">
                                    Tambah Siswa ke Rombel
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalStudent(false)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleAddStudent}
                            className="mt-4 space-y-3"
                        >
                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Cari Siswa (role: siswa)
                                </label>
                                <div className="mt-1 flex items-center gap-2 rounded-2xl bg-[#e8ecf2] px-3 py-2 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                    <Search
                                        size={14}
                                        className="text-[#475569]"
                                    />
                                    <input
                                        type="text"
                                        value={studentSearch}
                                        onChange={(e) =>
                                            setStudentSearch(e.target.value)
                                        }
                                        placeholder="Cari nama, email, atau NISN..."
                                        className="w-full bg-transparent text-xs font-semibold text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
                                    />
                                </div>
                            </div>

                            <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-2xl bg-[#e8ecf2] p-2 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                {filteredStudentUsers.length === 0 ? (
                                    <p className="px-2 py-3 text-center text-[11px] font-semibold text-[#94a3b8]">
                                        Tidak ada user role siswa yang cocok.
                                    </p>
                                ) : (
                                    filteredStudentUsers.map((user) => {
                                        const checked =
                                            selectedUserIds.includes(
                                                String(user.id),
                                            );

                                        return (
                                            <label
                                                key={user.id}
                                                className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 transition ${
                                                    checked
                                                        ? "bg-[#2563eb] text-white"
                                                        : "bg-white/50 text-[#0f172a] hover:bg-white/80"
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() =>
                                                        toggleStudentUser(
                                                            String(user.id),
                                                        )
                                                    }
                                                    className="h-3.5 w-3.5 accent-[#2563eb]"
                                                />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-xs font-bold">
                                                        {user.name}
                                                    </span>
                                                    <span
                                                        className={`block truncate text-[10px] ${
                                                            checked
                                                                ? "text-white/70"
                                                                : "text-[#64748b]"
                                                        }`}
                                                    >
                                                        {user.email}
                                                        {user.nisn
                                                            ? ` • NISN ${user.nisn}`
                                                            : " • NISN belum ada"}
                                                    </span>
                                                </span>
                                            </label>
                                        );
                                    })
                                )}
                            </div>

                            {studentForm.errors.user_ids && (
                                <span className="block text-[10px] font-semibold text-[#e11d48]">
                                    {studentForm.errors.user_ids}
                                </span>
                            )}

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-bold text-[#0f172a]">
                                        Rombel Belajar
                                    </label>
                                    <select
                                        name="rombel"
                                        value={studentForm.data.rombel}
                                        onChange={(e) =>
                                            studentForm.setData(
                                                "rombel",
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    >
                                        <option value="">
                                            -- Pilih Rombel --
                                        </option>
                                        {classes.map((item) => (
                                            <option
                                                key={item.id}
                                                value={item.id}
                                            >
                                                {item.name}
                                            </option>
                                        ))}
                                    </select>

                                    {studentForm.errors.rombel && (
                                        <span className="text-[10px] font-semibold text-[#e11d48]">
                                            {studentForm.errors.rombel}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#d5dce6] pt-3">
                                <span className="text-[10px] font-bold text-[#475569]">
                                    {selectedUserIds.length} siswa dipilih
                                </span>
                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setModalStudent(false)}
                                        className="rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={
                                            studentForm.processing ||
                                            selectedUserIds.length === 0
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <Plus size={13} /> Simpan ke Rombel
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL PENUGASAN WALI KELAS */}
            {modalAssignHomeroom && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase text-[#475569]">
                                    Penugasan Akademik
                                </span>
                                <h3 className="text-base font-extrabold text-[#0f172a]">
                                    Plotting Wali Kelas
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalAssignHomeroom(null)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleAssignHomeroom}
                            className="mt-4 space-y-3"
                        >
                            <div className="rounded-2xl bg-[#e8ecf2] p-3 text-xs shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                <strong className="block font-bold text-[#0f172a]">
                                    {modalAssignHomeroom.name}
                                </strong>
                                <span className="text-[10px] text-[#475569]">
                                    NIP: {modalAssignHomeroom.nip} •{" "}
                                    {modalAssignHomeroom.mainSubject}
                                </span>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Rombongan Belajar Sasaran
                                </label>
                                <select
                                    name="assignedClass"
                                    value={assignedClassId}
                                    onChange={(e) =>
                                        setAssignedClassId(e.target.value)
                                    }
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                >
                                    <option value="none">
                                        -- Bebas Tugas Wali Kelas (Hanya Guru
                                        Mapel) --
                                    </option>
                                    {classes.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="mt-4 flex justify-end gap-2 border-t border-[#d5dce6] pt-3">
                                <button
                                    type="button"
                                    onClick={() => setModalAssignHomeroom(null)}
                                    className="rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8]"
                                >
                                    Simpan Penugasan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL ATUR MENGAJAR */}
            {modalAssignTeaching && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase text-[#475569]">
                                    Kurikulum Merdeka •{" "}
                                    {activeSemester
                                        ? activeSemester.name
                                        : "Semester Aktif"}
                                </span>
                                <h3 className="text-base font-extrabold text-[#0f172a]">
                                    Atur Penugasan Mengajar
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalAssignTeaching(null)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSaveTeaching}
                            className="mt-4 space-y-4"
                        >
                            <div className="rounded-2xl bg-[#e8ecf2] p-3 text-xs shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                <strong className="block font-bold text-[#0f172a]">
                                    {modalAssignTeaching.name}
                                </strong>
                                <span className="text-[10px] text-[#475569]">
                                    NIP: {modalAssignTeaching.nip} • Status:{" "}
                                    {modalAssignTeaching.status}
                                </span>
                            </div>

                            {/* DAFTAR PENUGASAN SAAT INI */}
                            <div>
                                <label className="block mb-1.5 text-xs font-bold text-[#0f172a]">
                                    Daftar Penugasan Mengajar Aktif
                                </label>
                                <div className="max-h-48 space-y-2 overflow-y-auto rounded-2xl bg-[#e8ecf2] p-2.5 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                    {teachingForm.data.assignments.length ===
                                    0 ? (
                                        <p className="py-4 text-center text-xs font-medium text-[#94a3b8]">
                                            Belum ada penugasan mengajar pada
                                            semester ini.
                                        </p>
                                    ) : (
                                        teachingForm.data.assignments.map(
                                            (item, idx) => {
                                                const sName =
                                                    item.subject_name ||
                                                    subjects.find(
                                                        (s) =>
                                                            s.id ===
                                                            item.subject_id,
                                                    )?.name ||
                                                    "-";
                                                const cName =
                                                    item.class_name ||
                                                    classes.find(
                                                        (c) =>
                                                            c.id ===
                                                            item.school_class_id,
                                                    )?.name ||
                                                    "-";
                                                return (
                                                    <div
                                                        key={idx}
                                                        className="flex items-center justify-between rounded-xl bg-white/70 px-3 py-2 text-xs shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                                    >
                                                        <div>
                                                            <strong className="font-bold text-[#0f172a]">
                                                                {sName}
                                                            </strong>
                                                            <span className="ml-2 rounded-full bg-[#dbe8f5] px-2 py-0.5 text-[10px] font-extrabold text-[#0f172a]">
                                                                {cName}
                                                            </span>
                                                            <span className="ml-2 font-semibold text-[#2563eb]">
                                                                {
                                                                    item.weekly_hours
                                                                }{" "}
                                                                Jam/Mgg
                                                            </span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleRemoveTeachingRow(
                                                                    idx,
                                                                )
                                                            }
                                                            className="grid h-7 w-7 place-items-center rounded-full bg-[#fee2e2] text-[#dc2626] transition hover:bg-[#fecaca]"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                );
                                            },
                                        )
                                    )}
                                </div>
                                {teachingForm.errors.assignments && (
                                    <span className="mt-1 block text-[10px] font-semibold text-[#e11d48]">
                                        {teachingForm.errors.assignments}
                                    </span>
                                )}
                            </div>

                            {/* TAMBAH PENUGASAN BARU */}
                            <div className="grid grid-cols-1 gap-3 rounded-2xl bg-[#e8ecf2] p-3 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] sm:grid-cols-12">
                                <div className="sm:col-span-5">
                                    <label className="block text-[11px] font-bold text-[#0f172a]">
                                        Mata Pelajaran
                                    </label>
                                    <select
                                        value={newAssign.subject_id}
                                        onChange={(e) =>
                                            setNewAssign({
                                                ...newAssign,
                                                subject_id: Number(
                                                    e.target.value,
                                                ),
                                            })
                                        }
                                        className="mt-1 w-full rounded-xl bg-[#e8ecf2] p-2 text-xs font-bold text-[#0f172a] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] outline-none"
                                    >
                                        <option value={0}>
                                            -- Pilih Mapel --
                                        </option>
                                        {subjects.map((sub) => (
                                            <option key={sub.id} value={sub.id}>
                                                {sub.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="sm:col-span-4">
                                    <label className="block text-[11px] font-bold text-[#0f172a]">
                                        Kelas
                                    </label>
                                    <select
                                        value={newAssign.school_class_id}
                                        onChange={(e) =>
                                            setNewAssign({
                                                ...newAssign,
                                                school_class_id: Number(
                                                    e.target.value,
                                                ),
                                            })
                                        }
                                        className="mt-1 w-full rounded-xl bg-[#e8ecf2] p-2 text-xs font-bold text-[#0f172a] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] outline-none"
                                    >
                                        <option value={0}>
                                            -- Pilih Kelas --
                                        </option>
                                        {classes.map((cls) => (
                                            <option key={cls.id} value={cls.id}>
                                                {cls.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="sm:col-span-3">
                                    <label className="block text-[11px] font-bold text-[#0f172a]">
                                        Jam/Mgg
                                    </label>
                                    <div className="mt-1 flex items-center gap-1">
                                        <input
                                            type="number"
                                            min={1}
                                            max={40}
                                            value={newAssign.weekly_hours}
                                            onChange={(e) =>
                                                setNewAssign({
                                                    ...newAssign,
                                                    weekly_hours: Number(
                                                        e.target.value,
                                                    ),
                                                })
                                            }
                                            className="w-full rounded-xl bg-[#e8ecf2] p-2 text-xs font-bold text-[#0f172a] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAddTeachingRow}
                                            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#2563eb] text-white shadow transition hover:bg-[#1d4ed8]"
                                        >
                                            <Plus size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-[#d5dce6] pt-3">
                                <span className="text-[10px] font-bold text-[#475569]">
                                    Total Beban:{" "}
                                    {teachingForm.data.assignments.reduce(
                                        (acc, curr) =>
                                            acc +
                                            (Number(curr.weekly_hours) || 0),
                                        0,
                                    )}{" "}
                                    Jam/Mgg
                                </span>
                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setModalAssignTeaching(null)
                                        }
                                        className="rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={teachingForm.processing}
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8] disabled:opacity-50"
                                    >
                                        Simpan Penugasan
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}

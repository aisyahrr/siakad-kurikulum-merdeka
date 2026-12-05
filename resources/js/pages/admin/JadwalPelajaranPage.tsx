import { useState } from "react";
import { router, useForm } from "@inertiajs/react";
import {
    CalendarDays,
    Clock,
    MapPin,
    Sparkles,
    Plus,
    Pencil,
    Trash2,
    X,
    BookOpen,
    UserRound,
    Users,
} from "lucide-react";
import { Header } from "../guru/shared";

interface TeachingAssignment {
    id: number;
    teacher?: {
        user?: {
            name: string;
        };
    };
    subject?: {
        id: number;
        name: string;
    };
    school_class?: {
        id: number;
        name: string;
    };
    semester?: {
        name: string;
    };
}

interface ScheduleItem {
    id: number;
    teaching_assignment_id: number;
    day: string;
    start_time: string;
    end_time: string;
    room: string | null;
    topic: string | null;
    teaching_assignment?: TeachingAssignment;
}

interface ScheduleForm {
    teaching_assignment_id: number | "";
    day: string;
    start_time: string;
    end_time: string;
    room: string;
    topic: string;
}

interface Props {
    dbSchedules?: ScheduleItem[];
    teachingAssignments?: TeachingAssignment[];
    activeSemester?: {
        id: number;
        name: string;
        academic_year?: {
            name: string;
        };
    } | null;
}

const days = ["Semua", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const initialForm: ScheduleForm = {
    teaching_assignment_id: "",
    day: "Senin",
    start_time: "07:00",
    end_time: "08:30",
    room: "",
    topic: "",
};

export default function JadwalPelajaranPage({
    dbSchedules = [],
    teachingAssignments = [],
    activeSemester,
}: Props) {
    const [selectedDay, setSelectedDay] = useState("Semua");
    const [showModal, setShowModal] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<ScheduleItem | null>(
        null,
    );

    const form = useForm<ScheduleForm>(initialForm);

    const filteredItems = dbSchedules.filter(
        (item) => selectedDay === "Semua" || item.day === selectedDay,
    );

    const getTime = (time: string) => time?.substring(0, 5) ?? "";

    const openCreateModal = () => {
        setEditingSchedule(null);
        form.setData({ ...initialForm });
        form.clearErrors();
        setShowModal(true);
    };

    const openEditModal = (item: ScheduleItem) => {
        setEditingSchedule(item);
        form.setData({
            teaching_assignment_id: item.teaching_assignment_id,
            day: item.day,
            start_time: getTime(item.start_time),
            end_time: getTime(item.end_time),
            room: item.room ?? "",
            topic: item.topic ?? "",
        });
        form.clearErrors();
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingSchedule(null);
        form.reset();
        form.clearErrors();
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (editingSchedule) {
            form.put(`/admin/jadwal-pelajaran/${editingSchedule.id}`, {
                preserveScroll: true,
                onSuccess: closeModal,
            });
        } else {
            form.post("/admin/jadwal-pelajaran", {
                preserveScroll: true,
                onSuccess: closeModal,
            });
        }
    };

    const handleDelete = (item: ScheduleItem) => {
        if (!window.confirm("Yakin ingin menghapus jadwal ini?")) return;

        router.delete(`/admin/jadwal-pelajaran/${item.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <section className="space-y-6">
            <Header
                title="Jadwal Pelajaran"
                description="Kelola jadwal pembelajaran berdasarkan penugasan guru, mata pelajaran, dan kelas."
            />

            {/* SEMESTER & ACTION */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="rounded-2xl bg-[#e8ecf2] px-4 py-3 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                        Semester Aktif
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-[#0f172a]">
                        {activeSemester?.name ?? "Belum ada semester aktif"}
                        {activeSemester?.academic_year?.name
                            ? ` • ${activeSemester.academic_year.name}`
                            : ""}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    disabled={teachingAssignments.length === 0}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2563eb] px-5 py-2.5 text-xs font-bold text-white shadow-[3px_3px_7px_#c8cfd8] transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Plus size={16} />
                    Tambah Jadwal
                </button>
            </div>

            {/* FILTER & COUNTER */}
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
                    Total
                    <strong className="text-[#0f172a]">
                        {dbSchedules.length} Sesi
                    </strong>
                    Terjadwal
                </span>
            </div>

            {/* SCHEDULE CARDS */}
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredItems.map((item) => {
                    const assignment = item.teaching_assignment;
                    const subjectName =
                        assignment?.subject?.name ?? "Mata Pelajaran";
                    const className = assignment?.school_class?.name ?? "Kelas";
                    const teacherName =
                        assignment?.teacher?.user?.name ?? "Guru";

                    return (
                        <div
                            key={item.id}
                            className="flex flex-col justify-between rounded-[28px] bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] transition-all duration-200 hover:-translate-y-0.5"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3 py-1 text-[11px] font-bold text-[#2563eb] shadow-[inset_1px_1px_2px_#c8cfd8,inset_-1px_-1px_2px_#fff]">
                                        <Clock size={12} />
                                        {item.day} • {getTime(item.start_time)}{" "}
                                        – {getTime(item.end_time)}
                                    </div>

                                    <span className="rounded-full bg-[#dbe8f5] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#0f172a]">
                                        {className}
                                    </span>
                                </div>

                                <div className="mt-3.5">
                                    <h2 className="text-base font-extrabold leading-snug tracking-tight text-[#0f172a]">
                                        {subjectName}
                                    </h2>

                                    <div className="mt-2 space-y-1.5 text-[11px] font-semibold text-[#475569]">
                                        <div className="flex items-center gap-1.5">
                                            <UserRound
                                                size={12}
                                                className="text-[#0f172a]"
                                            />
                                            {teacherName}
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            <MapPin
                                                size={12}
                                                className="text-[#0f172a]"
                                            />
                                            {item.room ||
                                                "Ruangan belum ditentukan"}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 rounded-2xl bg-[#e8ecf2] p-3 text-xs leading-relaxed text-[#475569] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                                        Topik Pembelajaran
                                    </span>
                                    <p className="mt-0.5 font-semibold text-[#0f172a]">
                                        {item.topic ||
                                            "Belum ada topik pembelajaran."}
                                    </p>
                                </div>
                            </div>

                            {/* ACTIONS */}
                            <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#d5dce6] pt-3.5">
                                <button
                                    type="button"
                                    onClick={() => openEditModal(item)}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-1.5 text-[11px] font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:text-[#0f172a]"
                                >
                                    <Pencil size={13} />
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(item)}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-1.5 text-[11px] font-bold text-red-600 shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:bg-red-50"
                                >
                                    <Trash2 size={13} />
                                    Hapus
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* EMPTY STATE */}
            {filteredItems.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-[28px] bg-[#e8ecf2] py-14 text-center shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                    <CalendarDays size={36} className="text-[#94a3b8]" />
                    <h3 className="mt-3 text-sm font-bold text-[#0f172a]">
                        Belum ada jadwal pelajaran
                    </h3>
                    <p className="mt-1 text-xs text-[#64748b]">
                        {selectedDay === "Semua"
                            ? "Tambahkan jadwal pelajaran untuk semester aktif."
                            : `Tidak ada jadwal pada hari ${selectedDay}.`}
                    </p>
                </div>
            )}

            {/* MODAL FORM */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#1d4ed8]/40 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-xl rounded-[28px] bg-[#e8ecf2] p-6">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-extrabold text-[#0f172a]">
                                    {editingSchedule
                                        ? "Edit Jadwal Pelajaran"
                                        : "Tambah Jadwal Pelajaran"}
                                </h2>
                                <p className="mt-1 text-xs text-[#64748b]">
                                    Atur waktu dan penugasan pembelajaran.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-full bg-[#e8ecf2] p-2 text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-xs font-bold text-[#475569]">
                                    Penugasan Mengajar
                                </label>
                                <select
                                    value={form.data.teaching_assignment_id}
                                    onChange={(e) =>
                                        form.setData(
                                            "teaching_assignment_id",
                                            e.target.value
                                                ? Number(e.target.value)
                                                : "",
                                        )
                                    }
                                    className="w-full rounded-xl border-0 bg-[#e8ecf2] px-4 py-3 text-sm text-[#0f172a] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#fff] outline-none focus:ring-2 focus:ring-[#2563eb]/20"
                                >
                                    <option value="">
                                        Pilih penugasan mengajar
                                    </option>
                                    {teachingAssignments.map((assignment) => (
                                        <option
                                            key={assignment.id}
                                            value={assignment.id}
                                        >
                                            {assignment.teacher?.user?.name ??
                                                "Guru"}{" "}
                                            —{" "}
                                            {assignment.subject?.name ??
                                                "Mapel"}{" "}
                                            —{" "}
                                            {assignment.school_class?.name ??
                                                "Kelas"}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.teaching_assignment_id && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.teaching_assignment_id}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-bold text-[#475569]">
                                    Hari
                                </label>
                                <select
                                    value={form.data.day}
                                    onChange={(e) =>
                                        form.setData("day", e.target.value)
                                    }
                                    className="w-full rounded-xl border-0 bg-[#e8ecf2] px-4 py-3 text-sm text-[#0f172a] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#fff] outline-none"
                                >
                                    {days
                                        .filter((day) => day !== "Semua")
                                        .map((day) => (
                                            <option key={day} value={day}>
                                                {day}
                                            </option>
                                        ))}
                                </select>
                                {form.errors.day && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.day}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1.5 block text-xs font-bold text-[#475569]">
                                        Jam Mulai
                                    </label>
                                    <input
                                        type="time"
                                        value={form.data.start_time}
                                        onChange={(e) =>
                                            form.setData(
                                                "start_time",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-xl border-0 bg-[#e8ecf2] px-3 py-3 text-sm text-[#0f172a] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#fff] outline-none"
                                    />
                                    {form.errors.start_time && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {form.errors.start_time}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-bold text-[#475569]">
                                        Jam Selesai
                                    </label>
                                    <input
                                        type="time"
                                        value={form.data.end_time}
                                        onChange={(e) =>
                                            form.setData(
                                                "end_time",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-xl border-0 bg-[#e8ecf2] px-3 py-3 text-sm text-[#0f172a] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#fff] outline-none"
                                    />
                                    {form.errors.end_time && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {form.errors.end_time}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-bold text-[#475569]">
                                    Ruangan
                                </label>
                                <input
                                    type="text"
                                    value={form.data.room}
                                    onChange={(e) =>
                                        form.setData("room", e.target.value)
                                    }
                                    placeholder="Contoh: Ruang 10A"
                                    maxLength={50}
                                    className="w-full rounded-xl border-0 bg-[#e8ecf2] px-4 py-3 text-sm text-[#0f172a] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#fff] outline-none"
                                />
                                {form.errors.room && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.room}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-bold text-[#475569]">
                                    Topik Pembelajaran
                                </label>
                                <textarea
                                    value={form.data.topic}
                                    onChange={(e) =>
                                        form.setData("topic", e.target.value)
                                    }
                                    rows={3}
                                    placeholder="Masukkan topik pembelajaran..."
                                    className="w-full resize-none rounded-xl border-0 bg-[#e8ecf2] px-4 py-3 text-sm text-[#0f172a] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#fff] outline-none"
                                />
                                {form.errors.topic && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.topic}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 border-t border-[#d5dce6] pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-full bg-[#e8ecf2] px-5 py-2.5 text-xs font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="rounded-full bg-[#2563eb] px-5 py-2.5 text-xs font-bold text-white shadow-[2px_2px_5px_#c8cfd8] transition hover:bg-[#1d4ed8] disabled:opacity-50"
                                >
                                    {form.processing
                                        ? "Menyimpan..."
                                        : editingSchedule
                                          ? "Simpan Perubahan"
                                          : "Simpan Jadwal"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}

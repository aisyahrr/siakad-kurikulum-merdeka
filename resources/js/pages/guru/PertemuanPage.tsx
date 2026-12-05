import { useState, useMemo, FormEvent } from "react";
import { router, useForm } from "@inertiajs/react";
import { Link } from "@inertiajs/react";
import {
  FileText,
  Search,
  HelpCircle,
  CheckCircle2,
  Layers,
  ArrowRight,
  Plus,
  Edit2,
  Trash2,
  Paperclip,
} from "lucide-react";
import { Header, Modal, ModalActions, field } from "./shared";

interface TeachingAssignmentOption {
    id: number;
    subject: { id: number; name: string };
    school_class: { id: number; name: string };
    subject_name: string;
    class_name: string;
}

interface MaterialOption {
    id: number;
    title: string;
    type: string;
    meeting_id: number | null;
}

interface DbMeeting {
    id: number;
    title: string;
    meeting_number: number;
    meeting_date: string;
    status: "planned" | "ongoing" | "completed" | "cancelled";
    description: string | null;
    teacher_notes: string | null;
    teaching_assignment: {
        id: number;
        subject: { id: number; name: string };
        school_class: { id: number; name: string };
    };
    learning_materials: MaterialOption[];
}

interface MeetingFormData {
    teaching_assignment_id: string;
    meeting_number: string;
    title: string;
    description: string;
    teacher_notes: string;
    meeting_date: string;
    status: "planned" | "ongoing" | "completed" | "cancelled";
    material_ids: string[];
}

interface PertemuanPageProps {
    dbMeetings: DbMeeting[];
    teachingAssignments: TeachingAssignmentOption[];
    selectedTeachingAssignmentId?: number;
}

const statusLabel: Record<string, "Terbit" | "Draft" | "Berlangsung" | "Selesai" | "Dibatalkan"> = {
    planned: "Draft",
    ongoing: "Berlangsung",
    completed: "Selesai",
    cancelled: "Dibatalkan",
};

const statusColor: Record<string, string> = {
    planned: "bg-[#fef3c7] text-[#b45309]",
    ongoing: "bg-[#dbeafe] text-[#1d4ed8]",
    completed: "bg-[#dbeafe] text-[#2563eb]",
    cancelled: "bg-[#fee2e2] text-[#dc2626]",
};

const initialFormData: MeetingFormData = {
    teaching_assignment_id: "",
    meeting_number: "",
    title: "",
    description: "",
    teacher_notes: "",
    meeting_date: "",
    status: "planned",
    material_ids: [],
};

export default function PertemuanPage({ dbMeetings, teachingAssignments, selectedTeachingAssignmentId }: PertemuanPageProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [statusTab, setStatusTab] = useState<"Semua" | "planned" | "ongoing" | "completed" | "cancelled">("Semua");
    const [teachingAssignmentFilter, setTeachingAssignmentFilter] = useState<string>(selectedTeachingAssignmentId ? String(selectedTeachingAssignmentId) : "Semua");
    const [feedback, setFeedback] = useState("");
    const [modal, setModal] = useState(false);
    const [editingMeeting, setEditingMeeting] = useState<DbMeeting | null>(null);

    const form = useForm<MeetingFormData>(initialFormData);

    const openCreate = () => {
        setEditingMeeting(null);
        form.reset();
        form.clearErrors();
        if (teachingAssignmentFilter !== "Semua") {
            form.setData("teaching_assignment_id", teachingAssignmentFilter);
        }
        setModal(true);
    };

    const openEdit = (meeting: DbMeeting) => {
        setEditingMeeting(meeting);
        form.setData({
            teaching_assignment_id: String(meeting.teaching_assignment.id),
            meeting_number: String(meeting.meeting_number),
            title: meeting.title,
            description: meeting.description ?? "",
            teacher_notes: meeting.teacher_notes ?? "",
            meeting_date: meeting.meeting_date,
            status: meeting.status,
            material_ids: meeting.learning_materials.map(m => String(m.id)),
        });
        form.clearErrors();
        setModal(true);
    };

    const closeModal = () => {
        setModal(false);
        setEditingMeeting(null);
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        // Transform material_ids array for backend (filter empty strings)
        form.setData("material_ids", form.data.material_ids.filter(Boolean));

        const options = {
            preserveScroll: true,
            onSuccess: () => closeModal(),
        };

        if (editingMeeting) {
            form.put(`/guru/pertemuan/${editingMeeting.id}`, options);
            return;
        }

        form.post("/guru/pertemuan", options);
    };

    const remove = (meeting: DbMeeting) => {
        if (!window.confirm(`Hapus pertemuan "${meeting.title}"?`)) {
            return;
        }

        router.delete(`/guru/pertemuan/${meeting.id}`, { preserveScroll: true });
    };

    const filteredMeetings = useMemo(() => {
        return dbMeetings.filter((meeting) => {
            const matchSearch =
                meeting.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                meeting.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                meeting.teaching_assignment.subject.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                meeting.teaching_assignment.school_class.name.toLowerCase().includes(searchQuery.toLowerCase());

            const matchStatus = statusTab === "Semua" || meeting.status === statusTab;

            const matchAssignment = teachingAssignmentFilter === "Semua" || meeting.teaching_assignment.id === Number(teachingAssignmentFilter);

            return matchSearch && matchStatus && matchAssignment;
        });
    }, [dbMeetings, searchQuery, statusTab, teachingAssignmentFilter]);

    const availableMaterials = useMemo(() => {
        if (teachingAssignmentFilter === "Semua") return [];

        const assignmentMeetings = dbMeetings.filter(m => m.teaching_assignment.id === Number(teachingAssignmentFilter));
        const materials = assignmentMeetings.flatMap(m => m.learning_materials);
        // Only show materials not yet assigned to a meeting, or assigned to current meeting
        return materials.filter(m => m.meeting_id === null);
    }, [dbMeetings, teachingAssignmentFilter]);

    return (
        <section className="space-y-6">
            {/* HEADER SECTION */}
            <Header
                title="Pertemuan"
                description="Kelola aktivitas pembelajaran per sesi: jadwal, topik, rangkuman, dan materi pendukung."
                action="Buat Pertemuan Baru"
                onAction={openCreate}
            />

            {/* FILTER CONTROLS & SEARCH BAR */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                {/* SEARCH BOX */}
                <div className="flex flex-1 items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2.5 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                    <Search size={16} className="text-[#475569]" />
                    <input
                        type="text"
                        placeholder="Cari pertemuan, topik, atau mata pelajaran..."
                        className="w-full bg-transparent text-xs text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {/* TEACHING ASSIGNMENT FILTER & STATUS TABS */}
                <div className="flex flex-wrap items-center gap-2">
                    {/* TEACHING ASSIGNMENT FILTER */}
                    <div className="flex items-center gap-1 rounded-full bg-[#e8ecf2] p-1 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                        <button
                            type="button"
                            onClick={() => setTeachingAssignmentFilter("Semua")}
                            className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                teachingAssignmentFilter === "Semua"
                                    ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                    : "text-[#475569] hover:text-[#0f172a]"
                            }`}
                        >
                            Semua Mapel & Kelas
                        </button>
                        {teachingAssignments.map((ta) => (
                            <button
                                key={ta.id}
                                type="button"
                                onClick={() => setTeachingAssignmentFilter(String(ta.id))}
                                className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                    teachingAssignmentFilter === String(ta.id)
                                        ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                        : "text-[#475569] hover:text-[#0f172a]"
                                }`}
                            >
                                {ta.subject.name} - {ta.school_class.name}
                            </button>
                        ))}
                    </div>

                    {/* STATUS TABS */}
                    <div className="flex items-center gap-1 rounded-full bg-[#e8ecf2] p-1 shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff]">
                        {(["Semua", "planned", "ongoing", "completed", "cancelled"] as const).map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setStatusTab(tab)}
                                className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                    statusTab === tab
                                        ? "bg-[#2563eb] text-white"
                                        : "text-[#475569] hover:text-[#0f172a]"
                                }`}
                            >
                                {tab === "Semua" ? "Semua" : statusLabel[tab]}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* FEEDBACK ALERT */}
            {feedback && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#dbeafe] px-4 py-3 text-xs font-semibold text-[#2563eb] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                    <CheckCircle2 size={16} />
                    <span>{feedback}</span>
                </div>
            )}

            {/* MEETING CARDS LIST */}
            <div className="space-y-4">
                {filteredMeetings.map((meeting) => {
                    const statusKey = meeting.status;
                    const materialsForMeeting = meeting.learning_materials;

                    return (
                        <div
                            key={meeting.id}
                            className="flex flex-col justify-between rounded-[28px] bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] transition-all duration-200 hover:-translate-y-0.5 sm:p-6"
                        >
                            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                {/* LEFT INFO: BADGE + TITLE + DESKRIPSI */}
                                <div className="flex items-start gap-4">
                                    {/* SESSION PILL BADGE */}
                                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#2563eb] text-white shadow-[3px_3px_8px_#c8cfd8,-3px_-3px_8px_#fff]">
                                        <span className="text-xs font-extrabold">P{String(meeting.meeting_number).padStart(2, "0")}</span>
                                    </div>

                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="rounded-full bg-[#dbe8f5] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#0f172a]">
                                                {meeting.teaching_assignment.school_class.name}
                                            </span>
                                            <span className="text-[11px] font-bold text-[#475569]">
                                                {meeting.teaching_assignment.subject.name}
                                            </span>
                                            <span className="text-[#94a3b8]">•</span>
                                            <span className="text-[11px] font-medium text-[#475569]">
                                                {meeting.meeting_date}
                                            </span>
                                        </div>

                                        <h2 className="text-base font-extrabold tracking-tight text-[#0f172a]">
                                            {meeting.title}
                                        </h2>

                                        <p className="max-w-2xl text-xs leading-relaxed text-[#475569]">
                                            {meeting.description ?? "Belum ada rangkuman."}
                                        </p>
                                    </div>
                                </div>

                                {/* RIGHT STATUS BADGE */}
                                <div className="flex items-center gap-2 self-start md:self-auto">
                                    <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${statusColor[statusKey]}`}>
                                        {statusLabel[statusKey]}
                                    </span>
                                </div>
                            </div>

                            {/* BOTTOM BAR: MATERI TERHUBUNG + ACTION BUTTONS */}
                            <div className="mt-5 flex flex-col gap-3 border-t border-[#d5dce6] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                                {/* MATERI TERHUBUNG */}
                                <div className="flex flex-wrap items-center gap-2">
                                    {materialsForMeeting.length > 0 ? (
                                        materialsForMeeting.map((mat) => (
                                            <div key={mat.id} className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3 py-1 text-[11px] font-semibold text-[#475569] shadow-[inset_1px_1px_2px_#c8cfd8,inset_-1px_-1px_2px_#fff]">
                                                <Paperclip size={13} className="text-[#0f172a]" />
                                                <span>{mat.title} ({mat.type})</span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1 text-[11px] font-semibold text-[#b45309]">
                                            <HelpCircle size={13} />
                                            <span>Belum ada materi. <Link href="/guru/materi" className="underline hover:text-[#0f172a]">Buat di Materi Ajar</Link></span>
                                        </div>
                                    )}
                                </div>

                                {/* ACTION BUTTONS */}
                                <div className="flex items-center gap-2 self-end sm:self-auto">
                                    <Link
                                        href={`/guru/presensi?meeting_id=${meeting.id}`}
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-1.5 text-[11px] font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:text-[#0f172a]"
                                    >
                                        Presensi Sesi
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() => openEdit(meeting)}
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-1.5 text-[11px] font-bold text-white shadow-[2px_2px_5px_#c8cfd8] transition hover:bg-[#1d4ed8]"
                                    >
                                        Kelola Pertemuan
                                        <ArrowRight size={12} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* EMPTY STATE */}
            {filteredMeetings.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-[28px] bg-[#e8ecf2] py-14 text-center shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                    <Layers size={36} className="text-[#94a3b8]" />
                    <h3 className="mt-3 text-sm font-bold text-[#0f172a]">
                        Tidak ada pertemuan ditemukan
                    </h3>
                    <p className="mt-0.5 text-xs text-[#64748b]">
                        Coba sesuaikan kata kunci atau filter di atas.
                    </p>
                </div>
            )}

            {/* MODAL BUAT / EDIT PERTEMUAN */}
            {modal && (
                <Modal
                    title={editingMeeting ? "Edit Pertemuan" : "Buat Pertemuan Baru"}
                    description="Rancang jadwal, topik, rangkuman, dan pilih materi pendukung dari Materi Ajar."
                    onClose={closeModal}
                >
                    <form onSubmit={submit} className="mt-5 space-y-4">
                        {/* TEACHING ASSIGNMENT */}
                        <label className="block text-xs font-bold text-[#0f172a]">
                            Mata Pelajaran & Kelas
                            <select className={`${field} mt-1`} name="teaching_assignment_id" required disabled={!!editingMeeting}>
                                <option value="">Pilih penugasan mengajar</option>
                                {teachingAssignments.map((ta) => (
                                    <option key={ta.id} value={ta.id}>
                                        {ta.subject.name} - {ta.school_class.name}
                                    </option>
                                ))}
                            </select>
                            {form.errors.teaching_assignment_id && (
                                <span className="mt-1 block text-xs text-[#e11d48]">{form.errors.teaching_assignment_id}</span>
                            )}
                        </label>

                        {/* NOMOR SESI & TANGGAL */}
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block text-xs font-bold text-[#0f172a]">
                                Nomor Pertemuan
                                <input
                                    className={`${field} mt-1`}
                                    name="meeting_number"
                                    type="number"
                                    min="1"
                                    required
                                />
                                {form.errors.meeting_number && (
                                    <span className="mt-1 block text-xs text-[#e11d48]">{form.errors.meeting_number}</span>
                                )}
                            </label>

                            <label className="block text-xs font-bold text-[#0f172a]">
                                Tanggal Pelaksanaan
                                <input
                                    className={`${field} mt-1`}
                                    name="meeting_date"
                                    type="date"
                                    required
                                />
                                {form.errors.meeting_date && (
                                    <span className="mt-1 block text-xs text-[#e11d48]">{form.errors.meeting_date}</span>
                                )}
                            </label>
                        </div>

                        {/* STATUS */}
                        <label className="block text-xs font-bold text-[#0f172a]">
                            Status
                            <select className={`${field} mt-1`} name="status" required>
                                <option value="planned">Draft (Direncanakan)</option>
                                <option value="ongoing">Berlangsung</option>
                                <option value="completed">Selesai</option>
                                <option value="cancelled">Dibatalkan</option>
                            </select>
                        </label>

                        {/* JUDUL PERTEMUAN */}
                        <label className="block text-xs font-bold text-[#0f172a]">
                            Judul / Topik Pertemuan
                            <input
                                className={`${field} mt-1`}
                                name="title"
                                placeholder="Contoh: Aplikasi Turunan dan Gradien Garis Singgung"
                                required
                            />
                            {form.errors.title && (
                                <span className="mt-1 block text-xs text-[#e11d48]">{form.errors.title}</span>
                            )}
                        </label>

                        {/* RANGKUMAN MATERI */}
                        <label className="block text-xs font-bold text-[#0f172a]">
                            Rangkuman & Tujuan Pembelajaran
                            <textarea
                                className={`${field} mt-1 min-h-24`}
                                name="description"
                                placeholder="Tuliskan rangkuman capaian kompetensi yang diharapkan..."
                            />
                        </label>

                        {/* CATATAN GURU */}
                        <label className="block text-xs font-bold text-[#0f172a]">
                            Catatan Guru (Internal)
                            <textarea
                                className={`${field} mt-1 min-h-20`}
                                name="teacher_notes"
                                placeholder="Catatan pribadi untuk persiapan mengajar..."
                            />
                        </label>

                        {/* MATERI AJAR TERHUBUNG */}
                        <label className="block text-xs font-bold text-[#0f172a]">
                            Materi Ajar Terhubung
                            <select
                                className={`${field} mt-1`}
                                name="material_ids"
                                multiple
                            >
                                {availableMaterials.length > 0 ? (
                                    availableMaterials.map((mat) => (
                                        <option key={mat.id} value={mat.id}>
                                            {mat.title} ({mat.type})
                                        </option>
                                    ))
                                ) : (
                                    <option value="" disabled>
                                        Belum ada materi. Buat di menu Materi Ajar terlebih dahulu.
                                    </option>
                                )}
                            </select>
                            <p className="mt-1 text-xs text-[#94a3b8]">
                                Tahan Ctrl/Cmd untuk memilih beberapa materi. Materi hanya bisa dipilih jika belum digunakan pertemuan lain.
                            </p>
                        </label>

                        <ModalActions
                            onClose={closeModal}
                            label={form.processing ? "Menyimpan..." : editingMeeting ? "Update Pertemuan" : "Simpan Pertemuan"}
                        />
                    </form>
                </Modal>
            )}
        </section>
    );
}
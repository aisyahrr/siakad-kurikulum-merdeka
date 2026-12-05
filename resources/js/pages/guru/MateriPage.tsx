import { useMemo, useState } from "react";
import { router, useForm } from "@inertiajs/react";
import {
    BookOpen,
    ExternalLink,
    FileText,
    Link2,
    Pencil,
    Search,
    Trash2,
    Video,
    Calendar,
    Paperclip,
} from "lucide-react";
import { Header, Modal, ModalActions, field } from "./shared";

type MaterialType = "Modul" | "Dokumen" | "Video" | "Tautan";

interface TeachingAssignmentOption {
    id: number;
    subject: { id: number; name: string };
    school_class: { id: number; name: string };
}

interface MaterialItem {
    id: number;
    title: string;
    description: string | null;
    content: string | null;
    link: string | null;
    type: MaterialType;
    semester: "Ganjil" | "Genap";
    status: "Terbit" | "Draft";
    subject?: { id: number; name: string } | null;
    school_class?: { id: number; name: string } | null;
    meeting?: { id: number; meeting_number: number; title: string } | null;
    file_path: string | null;
    file_type: string | null;
    file_size: number | null;
}

interface Option {
    id: number;
    name: string;
}

interface MateriPageProps {
    dbMaterials?: MaterialItem[];
    teachingAssignments?: TeachingAssignmentOption[];
    selectedTeachingAssignmentId?: number;
    classes?: Option[];
    subjects?: Option[];
}

const typeIcon: Record<MaterialType, typeof FileText> = {
    Modul: BookOpen,
    Dokumen: FileText,
    Video: Video,
    Tautan: Link2,
};

const typeColor: Record<MaterialType, string> = {
    Modul: "bg-[#dbeafe] text-[#1d4ed8]",
    Dokumen: "bg-[#f3e8ff] text-[#7c3aed]",
    Video: "bg-[#ffe4d6] text-[#ea580c]",
    Tautan: "bg-[#dcfce7] text-[#16a34a]",
};

export default function MateriPage({
    dbMaterials = [],
    teachingAssignments = [],
    selectedTeachingAssignmentId,
    classes = [],
    subjects = [],
}: MateriPageProps = {}) {
    const [modal, setModal] = useState(false);
    const [editing, setEditing] = useState<MaterialItem | null>(null);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState<"Semua" | MaterialType>(
        "Semua",
    );
    const [statusFilter, setStatusFilter] = useState<
        "Semua" | "Terbit" | "Draft"
    >("Semua");
    const [teachingAssignmentFilter, setTeachingAssignmentFilter] =
        useState<string>(
            selectedTeachingAssignmentId
                ? String(selectedTeachingAssignmentId)
                : "Semua",
        );

    const form = useForm({
        teaching_assignment_id: "",
        subject_id: "",
        school_class_id: "",
        title: "",
        description: "",
        content: "",
        link: "",
        type: "Modul" as MaterialType,
        semester: "Ganjil" as "Ganjil" | "Genap",
        status: "Terbit" as "Terbit" | "Draft",
        file: null as File | null,
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.clearErrors();
        if (teachingAssignmentFilter !== "Semua") {
            form.setData("teaching_assignment_id", teachingAssignmentFilter);
            const ta = teachingAssignments.find(
                (t) => t.id === Number(teachingAssignmentFilter),
            );
            if (ta) {
                form.setData("subject_id", String(ta.subject.id));
                form.setData("school_class_id", String(ta.school_class.id));
            }
        }
        setModal(true);
    };

    const openEdit = (material: MaterialItem) => {
        setEditing(material);
        form.setData({
            teaching_assignment_id: "",
            subject_id: material.subject?.id ? String(material.subject.id) : "",
            school_class_id: material.school_class?.id
                ? String(material.school_class.id)
                : "",
            title: material.title,
            description: material.description ?? "",
            content: material.content ?? "",
            link: material.link ?? "",
            type: material.type,
            semester: material.semester,
            status: material.status,
            file: null,
        });
        form.clearErrors();
        setModal(true);
    };

    const closeModal = () => {
        setModal(false);
        setEditing(null);
    };

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => closeModal(),
        };

        if (editing) {
            form.put(`/guru/materi/${editing.id}`, options);
            return;
        }

        form.post("/guru/materi", options);
    };

    const remove = (material: MaterialItem) => {
        if (!window.confirm(`Hapus materi "${material.title}"?`)) {
            return;
        }

        router.delete(`/guru/materi/${material.id}`, { preserveScroll: true });
    };

    const filtered = useMemo(
        () =>
            dbMaterials.filter((material) => {
                const query = search.toLowerCase();
                const matchSearch =
                    material.title.toLowerCase().includes(query) ||
                    (material.subject?.name ?? "")
                        .toLowerCase()
                        .includes(query) ||
                    (material.description ?? "").toLowerCase().includes(query);
                const matchType =
                    typeFilter === "Semua" || material.type === typeFilter;
                const matchStatus =
                    statusFilter === "Semua" ||
                    material.status === statusFilter;
                const matchAssignment =
                    teachingAssignmentFilter === "Semua" ||
                    (material.subject &&
                        material.school_class &&
                        teachingAssignments.some(
                            (ta) =>
                                ta.id === Number(teachingAssignmentFilter) &&
                                ta.subject.id === material.subject?.id &&
                                ta.school_class.id ===
                                    material.school_class?.id,
                        ));
                return (
                    matchSearch && matchType && matchStatus && matchAssignment
                );
            }),
        [
            dbMaterials,
            search,
            typeFilter,
            statusFilter,
            teachingAssignmentFilter,
            teachingAssignments,
        ],
    );

    const getMeetingLabel = (material: MaterialItem) => {
        if (material.meeting) {
            return `Pertemuan ${material.meeting.meeting_number}: ${material.meeting.title}`;
        }
        return "Belum ditautkan ke pertemuan";
    };

    return (
        <section className="space-y-6">
            <Header
                title="Materi Ajar"
                description="Kelola modul, dokumen, video, dan tautan referensi untuk mendukung pembelajaran."
                action="Tambah Materi"
                onAction={openCreate}
            />

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-1 items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2.5 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                    <Search size={16} className="text-[#475569]" />
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Cari materi, mata pelajaran, atau deskripsi..."
                        className="w-full bg-transparent text-xs text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
                    />
                </div>
                {/* STATUS FILTER */}
                <div className="flex items-center gap-1 rounded-full bg-[#e8ecf2] p-1 shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff]">
                    {(["Semua", "Terbit", "Draft"] as const).map((status) => (
                        <button
                            key={status}
                            type="button"
                            onClick={() =>
                                setStatusFilter(
                                    status as "Semua" | "Terbit" | "Draft",
                                )
                            }
                            className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                statusFilter === status
                                    ? "bg-[#2563eb] text-white"
                                    : "text-[#475569] hover:text-[#0f172a]"
                            }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>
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
                            onClick={() =>
                                setTeachingAssignmentFilter(String(ta.id))
                            }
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

                {/* TYPE FILTER */}
                <div className="flex items-center gap-1 rounded-full bg-[#e8ecf2] p-1 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                    {(
                        [
                            "Semua",
                            "Modul",
                            "Dokumen",
                            "Video",
                            "Tautan",
                        ] as const
                    ).map((type) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() =>
                                setTypeFilter(type as "Semua" | MaterialType)
                            }
                            className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                typeFilter === type
                                    ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                    : "text-[#475569] hover:text-[#0f172a]"
                            }`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="rounded-[28px] bg-[#e8ecf2] p-10 text-center shadow-[inset_4px_4px_10px_#c8cfd8,inset_-4px_-4px_10px_#fff]">
                    <BookOpen className="mx-auto text-[#94a3b8]" size={32} />
                    <p className="mt-3 text-sm font-semibold text-[#0f172a]">
                        Belum ada materi
                    </p>
                    <p className="mt-1 text-xs text-[#475569]">
                        Tambahkan materi agar dapat dilihat oleh siswa dan
                        digunakan di pertemuan.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {filtered.map((material) => {
                        const Icon = typeIcon[material.type] ?? FileText;

                        return (
                            <article
                                key={material.id}
                                className="flex min-w-0 flex-col justify-between rounded-[28px] bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-3">
                                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                                            <Icon size={18} />
                                        </span>
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                                                material.status === "Terbit"
                                                    ? "bg-[#dbeafe] text-[#2563eb]"
                                                    : "bg-[#dbeafe] text-[#b45309]"
                                            }`}
                                        >
                                            {material.status}
                                        </span>
                                    </div>

                                    <h3 className="mt-4 min-w-0 break-words text-base font-bold text-[#0f172a]">
                                        {material.title}
                                    </h3>
                                    <p className="mt-1 text-[11px] font-semibold text-[#475569]">
                                        {material.subject?.name ??
                                            "Mata Pelajaran"}{" "}
                                        &middot;{" "}
                                        {material.school_class?.name ??
                                            "Semua Kelas"}
                                    </p>

                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${typeColor[material.type]}`}
                                        >
                                            {material.type}
                                        </span>
                                        <span className="rounded-full bg-[#e8ecf2] px-2.5 py-1 text-[10px] font-bold text-[#0f172a]">
                                            Semester {material.semester}
                                        </span>
                                    </div>

                                    {/* MEETING LINKAGE */}
                                    <div className="mt-3 flex items-center gap-2 text-xs text-[#475569]">
                                        <Calendar size={13} />
                                        <span>{getMeetingLabel(material)}</span>
                                    </div>

                                    <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#475569]">
                                        {material.description ??
                                            "Belum ada deskripsi materi."}
                                    </p>
                                </div>

                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e8ecf2] pt-3">
                                    <div className="flex items-center gap-2">
                                        {material.link && (
                                            <a
                                                href={material.link}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2563eb] hover:underline"
                                            >
                                                Buka Tautan{" "}
                                                <ExternalLink size={13} />
                                            </a>
                                        )}
                                        {material.file_path && (
                                            <a
                                                href={`/storage/${material.file_path}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0f172a] hover:underline"
                                            >
                                                <Paperclip size={13} />
                                                Unduh File
                                            </a>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(material)}
                                            className="rounded-full p-2 text-[#0f172a] transition hover:bg-[#e8ecf2]"
                                            title="Edit materi"
                                        >
                                            <Pencil size={15} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => remove(material)}
                                            className="rounded-full p-2 text-[#e11d48] transition hover:bg-[#f7e1df]"
                                            title="Hapus materi"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {modal && (
                <Modal
                    title={editing ? "Edit Materi" : "Tambah Materi"}
                    description="Lengkapi informasi materi pembelajaran untuk siswa. Materi dapat ditautkan ke pertemuan di menu Pertemuan."
                    onClose={closeModal}
                >
                    <form
                        onSubmit={submit}
                        className="mt-5 space-y-4"
                        encType="multipart/form-data"
                    >
                        {/* TEACHING ASSIGNMENT */}
                        <label className="block text-sm font-semibold">
                            Mata Pelajaran & Kelas (Penugasan Mengajar)
                            <select
                                className={field}
                                value={form.data.teaching_assignment_id}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    form.setData(
                                        "teaching_assignment_id",
                                        value,
                                    );
                                    const ta = teachingAssignments.find(
                                        (t) => t.id === Number(value),
                                    );
                                    if (ta) {
                                        form.setData(
                                            "subject_id",
                                            String(ta.subject.id),
                                        );
                                        form.setData(
                                            "school_class_id",
                                            String(ta.school_class.id),
                                        );
                                    }
                                }}
                                required
                            >
                                <option value="">
                                    Pilih penugasan mengajar
                                </option>
                                {teachingAssignments.map((ta) => (
                                    <option key={ta.id} value={ta.id}>
                                        {ta.subject.name} -{" "}
                                        {ta.school_class.name}
                                    </option>
                                ))}
                            </select>
                            {form.errors.teaching_assignment_id && (
                                <span className="mt-1 block text-xs text-[#e11d48]">
                                    {form.errors.teaching_assignment_id}
                                </span>
                            )}
                        </label>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="block text-sm font-semibold">
                                Mata Pelajaran
                                <select
                                    className={field}
                                    value={form.data.subject_id}
                                    onChange={(event) =>
                                        form.setData(
                                            "subject_id",
                                            event.target.value,
                                        )
                                    }
                                    disabled
                                >
                                    <option value="">
                                        Pilih mata pelajaran
                                    </option>
                                    {subjects.map((subject) => (
                                        <option
                                            key={subject.id}
                                            value={subject.id}
                                        >
                                            {subject.name}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.subject_id && (
                                    <span className="mt-1 block text-xs text-[#e11d48]">
                                        {form.errors.subject_id}
                                    </span>
                                )}
                            </label>

                            <label className="block text-sm font-semibold">
                                Kelas
                                <select
                                    className={field}
                                    value={form.data.school_class_id}
                                    onChange={(event) =>
                                        form.setData(
                                            "school_class_id",
                                            event.target.value,
                                        )
                                    }
                                    disabled
                                >
                                    <option value="">Semua kelas</option>
                                    {classes.map((schoolClass) => (
                                        <option
                                            key={schoolClass.id}
                                            value={schoolClass.id}
                                        >
                                            {schoolClass.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        <label className="block text-sm font-semibold">
                            Judul Materi
                            <input
                                className={field}
                                value={form.data.title}
                                onChange={(event) =>
                                    form.setData("title", event.target.value)
                                }
                                placeholder="Judul materi"
                            />
                            {form.errors.title && (
                                <span className="mt-1 block text-xs text-[#e11d48]">
                                    {form.errors.title}
                                </span>
                            )}
                        </label>

                        <label className="block text-sm font-semibold">
                            Deskripsi Singkat
                            <textarea
                                className={`${field} min-h-20`}
                                value={form.data.description}
                                onChange={(event) =>
                                    form.setData(
                                        "description",
                                        event.target.value,
                                    )
                                }
                                placeholder="Ringkasan materi"
                            />
                        </label>

                        <label className="block text-sm font-semibold">
                            Isi Materi / Catatan Pembelajaran
                            <textarea
                                className={`${field} min-h-28`}
                                value={form.data.content}
                                onChange={(event) =>
                                    form.setData("content", event.target.value)
                                }
                                placeholder="Uraian materi atau catatan pembelajaran"
                            />
                        </label>

                        <label className="block text-sm font-semibold">
                            Tautan Referensi (Video YouTube, Google Drive, dll)
                            <input
                                type="url"
                                className={field}
                                value={form.data.link}
                                onChange={(event) =>
                                    form.setData("link", event.target.value)
                                }
                                placeholder="https://..."
                            />
                            {form.errors.link && (
                                <span className="mt-1 block text-xs text-[#e11d48]">
                                    {form.errors.link}
                                </span>
                            )}
                        </label>

                        <label className="block text-sm font-semibold">
                            File Materi (PDF, DOC, PPT, max 20MB)
                            <input
                                type="file"
                                className={`${field} mt-1 cursor-pointer`}
                                accept=".pdf,.doc,.docx,.ppt,.pptx"
                                name="file"
                            />
                            {form.errors.file && (
                                <span className="mt-1 block text-xs text-[#e11d48]">
                                    {form.errors.file}
                                </span>
                            )}
                        </label>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <label className="block text-sm font-semibold">
                                Jenis
                                <select
                                    className={field}
                                    value={form.data.type}
                                    onChange={(event) =>
                                        form.setData(
                                            "type",
                                            event.target.value as MaterialType,
                                        )
                                    }
                                >
                                    {[
                                        "Modul",
                                        "Dokumen",
                                        "Video",
                                        "Tautan",
                                    ].map((type) => (
                                        <option key={type} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="block text-sm font-semibold">
                                Semester
                                <select
                                    className={field}
                                    value={form.data.semester}
                                    onChange={(event) =>
                                        form.setData(
                                            "semester",
                                            event.target.value as
                                                | "Ganjil"
                                                | "Genap",
                                        )
                                    }
                                >
                                    <option value="Ganjil">Ganjil</option>
                                    <option value="Genap">Genap</option>
                                </select>
                            </label>

                            <label className="block text-sm font-semibold">
                                Status
                                <select
                                    className={field}
                                    value={form.data.status}
                                    onChange={(event) =>
                                        form.setData(
                                            "status",
                                            event.target.value as
                                                | "Terbit"
                                                | "Draft",
                                        )
                                    }
                                >
                                    <option value="Terbit">Terbit</option>
                                    <option value="Draft">Draft</option>
                                </select>
                            </label>
                        </div>

                        <ModalActions
                            onClose={closeModal}
                            label={form.processing ? "Menyimpan..." : "Simpan"}
                        />
                    </form>
                </Modal>
            )}
        </section>
    );
}

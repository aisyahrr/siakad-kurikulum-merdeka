import { useState } from "react";
import {
    PenTool,
    Save,
    CheckCircle2,
    Users,
    Search,
    Sparkles,
    Download,
    AlertCircle,
    BookOpen,
    Pencil,
    Plus,
    Trash2,
} from "lucide-react";
import { Header, Modal, ModalActions, field } from "./shared";
import { useTeacherGradeBook } from "@/hooks/guru/useTeacherGradeBook";
import type {
    AssessmentPayload,
    AssessmentRecord,
} from "@/services/teacher-grade.service";

const ASSESSMENT_TYPE_OPTIONS: { value: AssessmentPayload["type"]; label: string }[] = [
    { value: "assignment", label: "Formatif / Tugas" },
    { value: "quiz", label: "Kuis" },
    { value: "midterm", label: "STS (Sumatif Tengah Semester)" },
    { value: "final", label: "SAS (Sumatif Akhir Semester)" },
    { value: "project", label: "Proyek" },
    { value: "practical", label: "Praktik" },
];

function emptyAssessmentForm(): AssessmentPayload {
    return {
        title: "",
        type: "assignment",
        description: "",
        max_score: 100,
        weight: 1,
        assessment_date: new Date().toISOString().slice(0, 10),
        deadline: null,
        is_published: true,
    };
}

export default function NilaiGuruPage() {
    const {
        assignments,
        assignmentId,
        setAssignmentId,
        searchStudent,
        setSearchStudent,
        feedback,
        rows,
        filteredRows,
        allAssessments,
        loading,
        error,
        saving,
        assessmentBusy,
        handleInputChange,
        handleSaveAll,
        handleCreateAssessment,
        handleUpdateAssessment,
        handleDeleteAssessment,
        handleExportCSV,
    } = useTeacherGradeBook();

    const hasAssignments = assignments.length > 0;

    const [modalAsesmen, setModalAsesmen] = useState(false);
    const [editingAssessment, setEditingAssessment] =
        useState<AssessmentRecord | null>(null);
    const [assessmentForm, setAssessmentForm] =
        useState<AssessmentPayload>(emptyAssessmentForm());
    const [assessmentError, setAssessmentError] = useState("");

    const openCreateAssessment = () => {
        setEditingAssessment(null);
        setAssessmentForm(emptyAssessmentForm());
        setAssessmentError("");
        setModalAsesmen(true);
    };

    const openEditAssessment = (assessment: AssessmentRecord) => {
        setEditingAssessment(assessment);
        setAssessmentForm({
            title: assessment.title,
            type: assessment.type,
            description: assessment.description ?? "",
            max_score: assessment.max_score,
            weight: assessment.weight,
            assessment_date: assessment.assessment_date,
            deadline: assessment.deadline,
            is_published: assessment.is_published,
        });
        setAssessmentError("");
        setModalAsesmen(true);
    };

    const submitAssessment = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setAssessmentError("");

        if (!assessmentForm.title.trim()) {
            setAssessmentError("Judul asesmen wajib diisi.");
            return;
        }

        try {
            if (editingAssessment) {
                await handleUpdateAssessment(editingAssessment.id, assessmentForm);
            } else {
                await handleCreateAssessment(assessmentForm);
            }

            setModalAsesmen(false);
        } catch (err: any) {
            setAssessmentError(
                err?.response?.data?.message ??
                    err?.message ??
                    "Gagal menyimpan asesmen.",
            );
        }
    };

    const removeAssessment = async (assessment: AssessmentRecord) => {
        if (
            !window.confirm(
                `Hapus asesmen "${assessment.title}"? Nilai terkait juga akan terhapus.`,
            )
        ) {
            return;
        }

        setAssessmentError("");

        try {
            await handleDeleteAssessment(assessment.id);
        } catch (err: any) {
            setAssessmentError(
                err?.response?.data?.message ??
                    err?.message ??
                    "Gagal menghapus asesmen.",
            );
        }
    };

    return (
        <section className="space-y-6">
            {/* HEADER UTAMA */}
            <Header
                title="Input & Rekap Nilai Asesmen"
                description="Kelola penilaian capaian kompetensi Kurikulum Merdeka per rombel bimbingan."
            />

            {/* TOP CONTROLS */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                {/* ASSIGNMENT SELECTOR */}
                <div className="flex items-center gap-3 rounded-2xl bg-[#e8ecf2] p-2 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e8ecf2] text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                        <PenTool size={18} />
                    </span>

                    <div className="min-w-0 pr-3">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                            Mata Pelajaran & Rombel
                        </span>

                        <select
                            className="mt-0.5 max-w-full cursor-pointer bg-transparent text-xs font-bold text-[#0f172a] outline-none disabled:cursor-not-allowed disabled:opacity-50"
                            value={assignmentId}
                            onChange={(e) => setAssignmentId(e.target.value)}
                            disabled={!hasAssignments || loading || saving}
                        >
                            {!hasAssignments && (
                                <option value="">Belum ada penugasan</option>
                            )}

                            {assignments.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.subjectName} — {item.rombelName}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* METRICS */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-1.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                        <Users size={14} />
                        Total {rows.length} Siswa Terdaftar
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dbeafe] px-3.5 py-1.5 text-xs font-bold text-[#2563eb]">
                        <Sparkles size={14} />
                        Batas KKTP: 70.0
                    </span>
                </div>
            </div>

            {/* FEEDBACK */}
            {feedback && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#dbeafe] px-4 py-3 text-xs font-semibold text-[#2563eb] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                    <CheckCircle2 size={16} />
                    <span>{feedback}</span>
                </div>
            )}

            {/* ERROR */}
            {error && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#fadbd8] px-4 py-3 text-xs font-semibold text-[#e11d48] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                    <AlertCircle size={16} />
                    <span>{error}</span>
                </div>
            )}

            {/* GRADEBOOK CONTAINER */}
            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-7">
                {/* SEARCH & ACTIONS */}
                <div className="flex flex-col gap-3 border-b border-[#d5dce6] pb-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex w-full items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2 text-xs shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] sm:w-72">
                        <Search size={15} className="shrink-0 text-[#475569]" />

                        <input
                            type="text"
                            placeholder="Cari nama siswa..."
                            className="w-full bg-transparent text-xs text-[#0f172a] outline-none"
                            value={searchStudent}
                            onChange={(e) => setSearchStudent(e.target.value)}
                            disabled={!hasAssignments}
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* KELOLA ASESMEN */}
                        <button
                            type="button"
                            onClick={openCreateAssessment}
                            disabled={!hasAssignments || loading || assessmentBusy}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:text-[#0f172a] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <BookOpen size={13} />
                            Kelola Asesmen ({allAssessments.length})
                        </button>

                        {/* EXPORT */}
                        <button
                            type="button"
                            onClick={handleExportCSV}
                            disabled={loading || rows.length === 0}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:text-[#0f172a] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Download size={13} />
                            Ekspor CSV
                        </button>

                        {/* SAVE */}
                        <button
                            type="button"
                            onClick={handleSaveAll}
                            disabled={
                                saving ||
                                loading ||
                                !hasAssignments ||
                                rows.length === 0
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_6px_#c8cfd8] transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Save size={14} />
                            {saving ? "Menyimpan..." : "Simpan Semua Nilai"}
                        </button>
                    </div>
                </div>

                {/* LOADING */}
                {loading && (
                    <div className="flex flex-col items-center justify-center gap-3 py-12 text-xs text-[#475569]">
                        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#c8cfd8] border-t-[#0f172a]" />
                        Memuat data siswa dan nilai...
                    </div>
                )}

                {/* TABLE */}
                {!loading && hasAssignments && (
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left">
                            <thead>
                                <tr className="border-b border-[#d5dce6] text-[11px] font-extrabold uppercase tracking-wider text-[#475569]">
                                    <th className="px-3 py-3">No</th>
                                    <th className="px-3 py-3">Nama Siswa</th>
                                    <th className="px-3 py-3 text-center">
                                        Tugas & Kuis (40%)
                                    </th>
                                    <th className="px-3 py-3 text-center">
                                        UTS / STS (30%)
                                    </th>
                                    <th className="px-3 py-3 text-center">
                                        UAS / SAS (30%)
                                    </th>
                                    <th className="px-3 py-3 text-center">
                                        Nilai Akhir
                                    </th>
                                    <th className="px-3 py-3 text-center">
                                        Status Ketuntasan
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#d5dce6] text-xs">
                                {filteredRows.map((row, index) => (
                                    <tr
                                        key={row.studentId}
                                        className="transition hover:bg-white/30"
                                    >
                                        <td className="px-3 py-3 font-semibold text-[#475569]">
                                            {index + 1}
                                        </td>

                                        <td className="px-3 py-3">
                                            <strong className="block font-bold text-[#0f172a]">
                                                {row.studentName}
                                            </strong>

                                            <span className="text-[11px] text-[#64748b]">
                                                NISN: {row.nisn}
                                            </span>
                                        </td>

                                        {/* FORMATIF */}
                                        <td className="px-3 py-3 text-center">
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                value={row.assignment ?? ""}
                                                onChange={(e) =>
                                                    handleInputChange(
                                                        row.studentId,
                                                        "assignment",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-16 rounded-xl bg-[#e8ecf2] p-1.5 text-center font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none focus:ring-1 focus:ring-[#2563eb]"
                                            />
                                        </td>

                                        {/* STS */}
                                        <td className="px-3 py-3 text-center">
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                value={row.midterm ?? ""}
                                                onChange={(e) =>
                                                    handleInputChange(
                                                        row.studentId,
                                                        "midterm",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-16 rounded-xl bg-[#e8ecf2] p-1.5 text-center font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none focus:ring-1 focus:ring-[#2563eb]"
                                            />
                                        </td>

                                        {/* SAS */}
                                        <td className="px-3 py-3 text-center">
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                value={row.final ?? ""}
                                                onChange={(e) =>
                                                    handleInputChange(
                                                        row.studentId,
                                                        "final",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-16 rounded-xl bg-[#e8ecf2] p-1.5 text-center font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none focus:ring-1 focus:ring-[#2563eb]"
                                            />
                                        </td>

                                        {/* FINAL SCORE */}
                                        <td className="px-3 py-3 text-center">
                                            <span className="text-sm font-extrabold text-[#0f172a]">
                                                {row.finalScore ?? "—"}
                                            </span>

                                            {row.letter && (
                                                <small className="ml-1 font-bold text-[#475569]">
                                                    ({row.letter})
                                                </small>
                                            )}
                                        </td>

                                        {/* KKTP STATUS */}
                                        <td className="px-3 py-3 text-center">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                                                    row.isPassed === null
                                                        ? "bg-[#e8ecf2] text-[#475569]"
                                                        : row.isPassed
                                                          ? "bg-[#dbeafe] text-[#2563eb]"
                                                          : "bg-[#fadbd8] text-[#e11d48]"
                                                }`}
                                            >
                                                {row.isPassed === null
                                                    ? "Belum Lengkap"
                                                    : row.isPassed
                                                      ? "Tuntas"
                                                      : "Remedial"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* EMPTY STATE */}
                {!loading && filteredRows.length === 0 && (
                    <div className="py-10 text-center text-xs text-[#64748b]">
                        <AlertCircle
                            size={24}
                            className="mx-auto mb-2 text-[#94a3b8]"
                        />

                        {!hasAssignments
                            ? "Belum ada penugasan mengajar pada semester aktif."
                            : error
                              ? "Data nilai gagal dimuat."
                              : rows.length === 0
                                ? "Belum ada siswa aktif pada rombel ini."
                                : `Tidak ada siswa yang cocok dengan pencarian "${searchStudent}".`}
                    </div>
                )}
            </div>

            {/* MODAL KELOLA ASESMEN */}
            {modalAsesmen && (
                <Modal
                    title="Kelola Asesmen Penilaian"
                    description="Buat beberapa asesmen formatif, STS, dan SAS. Nilai akhir dihitung dari rata-rata tiap kategori."
                    onClose={() => setModalAsesmen(false)}
                >
                    <div className="mt-4 space-y-3">
                        <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                            {allAssessments.length === 0 && (
                                <p className="rounded-xl bg-[#e8ecf2] p-3 text-xs text-[#475569]">
                                    Belum ada asesmen. Buat asesmen pertama di bawah.
                                </p>
                            )}

                            {allAssessments.map((assessment) => (
                                <div
                                    key={assessment.id}
                                    className="flex items-start justify-between gap-3 rounded-xl bg-[#e8ecf2] p-3 shadow-[inset_1px_1px_2px_#c8cfd8,inset_-1px_-1px_2px_#fff]"
                                >
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <strong className="truncate text-xs font-bold text-[#0f172a]">
                                                {assessment.title}
                                            </strong>
                                            <span className="rounded-full bg-[#dbe8f5] px-2 py-0.5 text-[10px] font-bold uppercase text-[#0f172a]">
                                                {ASSESSMENT_TYPE_OPTIONS.find(
                                                    (option) => option.value === assessment.type,
                                                )?.label ?? assessment.type}
                                            </span>
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                    assessment.is_published
                                                        ? "bg-[#dbeafe] text-[#2563eb]"
                                                        : "bg-[#fef3c7] text-[#b45309]"
                                                }`}
                                            >
                                                {assessment.is_published ? "Terbit" : "Draft"}
                                            </span>
                                        </div>
                                        <span className="mt-1 block text-[11px] text-[#475569]">
                                            Maks {assessment.max_score} · Bobot {assessment.weight}
                                            {assessment.assessment_date
                                                ? ` · ${assessment.assessment_date}`
                                                : ""}
                                        </span>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => openEditAssessment(assessment)}
                                            className="grid h-7 w-7 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[1px_1px_3px_#c8cfd8,-1px_-1px_3px_#fff]"
                                            title="Edit asesmen"
                                        >
                                            <Pencil size={12} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => removeAssessment(assessment)}
                                            className="grid h-7 w-7 place-items-center rounded-full bg-[#e8ecf2] text-[#e11d48] shadow-[1px_1px_3px_#c8cfd8,-1px_-1px_3px_#fff] hover:bg-[#f7e1df]"
                                            title="Hapus asesmen"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {assessmentError && (
                            <p className="rounded-xl bg-[#fadbd8] px-3 py-2 text-[11px] font-semibold text-[#e11d48]">
                                {assessmentError}
                            </p>
                        )}

                        <form
                            onSubmit={submitAssessment}
                            className="rounded-2xl bg-[#e8ecf2] p-3 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#0f172a]">
                                    {editingAssessment ? "Edit Asesmen" : "Asesmen Baru"}
                                </span>
                                {editingAssessment && (
                                    <button
                                        type="button"
                                        onClick={openCreateAssessment}
                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0f172a]"
                                    >
                                        <Plus size={12} /> Baru
                                    </button>
                                )}
                            </div>

                            <label className="mt-2 block text-xs font-bold text-[#0f172a]">
                                Judul Asesmen
                                <input
                                    className={`${field} mt-1`}
                                    value={assessmentForm.title}
                                    onChange={(event) =>
                                        setAssessmentForm((previous) => ({
                                            ...previous,
                                            title: event.target.value,
                                        }))
                                    }
                                    placeholder="Contoh: Tugas Formatif Vektor"
                                />
                            </label>

                            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Jenis
                                    <select
                                        className={`${field} mt-1`}
                                        value={assessmentForm.type}
                                        onChange={(event) =>
                                            setAssessmentForm((previous) => ({
                                                ...previous,
                                                type: event.target
                                                    .value as AssessmentPayload["type"],
                                            }))
                                        }
                                    >
                                        {ASSESSMENT_TYPE_OPTIONS.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Tanggal
                                    <input
                                        type="date"
                                        className={`${field} mt-1`}
                                        value={assessmentForm.assessment_date ?? ""}
                                        onChange={(event) =>
                                            setAssessmentForm((previous) => ({
                                                ...previous,
                                                assessment_date: event.target.value || null,
                                            }))
                                        }
                                    />
                                </label>

                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Nilai Maksimum
                                    <input
                                        type="number"
                                        min="1"
                                        max="1000"
                                        className={`${field} mt-1`}
                                        value={assessmentForm.max_score ?? 100}
                                        onChange={(event) =>
                                            setAssessmentForm((previous) => ({
                                                ...previous,
                                                max_score: Number(event.target.value) || 100,
                                            }))
                                        }
                                    />
                                </label>

                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Bobot
                                    <input
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        className={`${field} mt-1`}
                                        value={assessmentForm.weight ?? 1}
                                        onChange={(event) =>
                                            setAssessmentForm((previous) => ({
                                                ...previous,
                                                weight: Number(event.target.value) || 1,
                                            }))
                                        }
                                    />
                                </label>
                            </div>

                            <label className="mt-2 flex items-center gap-2 text-xs font-bold text-[#0f172a]">
                                <input
                                    type="checkbox"
                                    checked={Boolean(assessmentForm.is_published)}
                                    onChange={(event) =>
                                        setAssessmentForm((previous) => ({
                                            ...previous,
                                            is_published: event.target.checked,
                                        }))
                                    }
                                    className="accent-[#2563eb]"
                                />
                                Terbitkan asesmen
                            </label>

                            <div className="mt-3 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={assessmentBusy}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-2 text-xs font-bold text-white shadow-[2px_2px_6px_#c8cfd8] transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Save size={13} />
                                    {assessmentBusy
                                        ? "Menyimpan..."
                                        : editingAssessment
                                          ? "Simpan Perubahan"
                                          : "Tambah Asesmen"}
                                </button>
                            </div>
                        </form>
                    </div>

                    <ModalActions
                        onClose={() => setModalAsesmen(false)}
                        label="Selesai"
                    />
                </Modal>
            )}
        </section>
    );
}

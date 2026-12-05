import { useState, useMemo } from "react";
import { usePage, router } from "@inertiajs/react";
import { toast } from "sonner";
import {
    Megaphone,
    Search,
    Plus,
    Calendar,
    FileText,
    Download,
    ArrowRight,
    AlertCircle,
    X,
    CheckCircle2,
    Send,
} from "lucide-react";

interface WaliAnnouncement {
    id: number;
    title: string;
    content: string;
    category: string;
    target_role: string;
    is_pinned: boolean;
    published_at: string;
    school_class_id: number | null;
    author?: { name: string };
    attachment_name?: string | null;
}

interface MyClassInfo {
    id: number;
    name: string;
}

interface ActiveYearInfo {
    id: number;
    name: string;
}

interface PengumumanWaliProps extends Record<string, unknown> {
    myClass: MyClassInfo | null;
    activeYear: ActiveYearInfo | null;
    dbAnnouncements: WaliAnnouncement[];
}

export default function PengumumanWaliPage({ dbAnnouncements = [] }: PengumumanWaliProps = {}) {
    const { myClass, activeYear, dbAnnouncements: announcements } = usePage<PengumumanWaliProps>().props;

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedAudience, setSelectedAudience] = useState("Semua");
    const [selectedItem, setSelectedItem] = useState<WaliAnnouncement | null>(null);
    const [modalCreate, setModalCreate] = useState(false);
    const [feedback, setFeedback] = useState("");

    const audienceFilters = ["Semua", "Wali Murid", "Siswa Rombel"];

    // Transform announcements for display
    const displayAnnouncements = useMemo(() => {
        return announcements.map((item) => ({
            id: `ann-${item.id}`,
            title: item.title,
            category: item.category,
            targetAudience: item.target_role === "siswa" ? "Siswa Rombel" : item.target_role === "orang-tua" ? "Wali Murid" : "Semua",
            date: item.published_at
                ? new Date(item.published_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                })
                : "Hari Ini",
            author: item.author?.name ? `${item.author.name} (Wali Kelas)` : "Wali Kelas",
            excerpt: item.content.length > 130 ? item.content.substring(0, 130) + "..." : item.content,
            content: item.content,
            attachmentName: item.attachment_name,
            isUrgent: item.is_pinned,
        }));
    }, [announcements]);

    // Top summary metrics
    const summary = useMemo(() => {
        const total = displayAnnouncements.length;
        const urgent = displayAnnouncements.filter((a) => a.isUrgent).length;
        const forParents = displayAnnouncements.filter((a) => a.targetAudience === "Wali Murid").length;
        const hasDoc = displayAnnouncements.filter((a) => a.attachmentName).length;
        return { total, urgent, forParents, hasDoc };
    }, [displayAnnouncements]);

    const filteredAnnouncements = useMemo(() => {
        return displayAnnouncements.filter((item) => {
            const matchSearch =
                item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
            const matchAudience =
                selectedAudience === "Semua" || item.targetAudience === selectedAudience;
            return matchSearch && matchAudience;
        });
    }, [displayAnnouncements, searchQuery, selectedAudience]);

    const handleCreateAnnouncement = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);

        router.post("/admin/pengumuman", {
            title: form.get("title"),
            content: form.get("content"),
            category: form.get("category"),
            target_role: form.get("targetAudience") === "Wali Murid" ? "orang-tua" : form.get("targetAudience") === "Siswa Rombel" ? "siswa" : "all",
            school_class_id: myClass?.id,
            is_pinned: form.get("isUrgent") === "on",
            badge_text: form.get("hasDoc") ? "Lampiran" : null,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setModalCreate(false);
                setFeedback(`Pengumuman "${form.get("title")}" berhasil diterbitkan.`);
                setTimeout(() => setFeedback(""), 4000);
            },
        });
    };

    return (
        <section className="space-y-6">
            {/* HEADER SECTION */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        {myClass ? `Rombel Binaan • ${myClass.name}` : "Rombel Binaan: Belum ditugaskan"}
                    </span>
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
                        Warta & Pengumuman Rombel
                    </h1>
                    <p className="mt-0.5 text-xs text-[#475569]">
                        Pusat penyampaian informasi kelas, edaran pertemuan wali murid, dan warta internal rombel.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setModalCreate(true)}
                    className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#2563eb] px-4 py-2 text-xs font-bold text-white shadow-[3px_3px_7px_#c8cfd8] transition hover:bg-[#1d4ed8] sm:self-auto"
                >
                    <Plus size={14} />
                    Terbitkan Warta Kelas
                </button>
            </div>

            {/* TOP SUMMARY ARRAY METRICS */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    {
                        label: "Total Warta",
                        value: summary.total,
                        sub: "Edaran Terbit di Rombel",
                        colorText: "text-[#0f172a]",
                        isAlert: false,
                    },
                    {
                        label: "Mendesak / Penting",
                        value: summary.urgent,
                        sub: "Perlu Tindak Cepat",
                        colorText: "text-[#e11d48]",
                        isAlert: true,
                    },
                    {
                        label: "Untuk Orang Tua",
                        value: summary.forParents,
                        sub: "Pemberitahuan Wali Murid",
                        colorText: "text-[#2563eb]",
                        isAlert: false,
                    },
                    {
                        label: "Berkas Resmi",
                        value: summary.hasDoc,
                        sub: "Dilengkapi Unduhan PDF",
                        colorText: "text-[#0f172a]",
                        isAlert: false,
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className={`rounded-2xl bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] ${
                            item.isAlert ? "border-l-4 border-[#ef4444]" : ""
                        }`}
                    >
                        <span className={`block text-[11px] font-bold ${item.colorText}`}>
                            {item.label}
                        </span>
                        <strong className={`mt-1 block text-2xl font-black ${item.colorText}`}>
                            {item.value}
                        </strong>
                        <span className={`text-[10px] ${item.isAlert ? "text-[#e11d48]" : "text-[#475569]"}`}>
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

            {/* FILTER & SEARCH BAR */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2.5 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                    <Search size={16} className="text-[#475569]" />
                    <input
                        type="text"
                        placeholder="Cari pengumuman kelas atau kata kunci..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-transparent text-xs text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
                    />
                </div>

                {/* AUDIENCE FILTER PILLS */}
                <div className="flex items-center gap-1.5 self-start rounded-full bg-[#e8ecf2] p-1 shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] sm:self-auto">
                    {audienceFilters.map((aud) => (
                        <button
                            key={aud}
                            type="button"
                            onClick={() => setSelectedAudience(aud)}
                            className={`rounded-full px-3.5 py-1 text-[11px] font-bold transition ${
                                selectedAudience === aud
                                    ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                    : "text-[#475569] hover:text-[#0f172a]"
                            }`}
                        >
                            {aud}
                        </button>
                    ))}
                </div>
            </div>

            {/* LIST WARTA / ANNOUNCEMENTS */}
            <div className="space-y-4">
                {filteredAnnouncements.map((item) => (
                    <div
                        key={item.id}
                        className={`flex flex-col justify-between rounded-[28px] bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] transition-all duration-200 sm:p-6 ${
                            item.isUrgent ? "border-l-4 border-[#ef4444]" : ""
                        }`}
                    >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                            <span
                                className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] ${
                                    item.isUrgent ? "bg-[#fadbd8] text-[#e11d48]" : "bg-[#e8ecf2] text-[#0f172a]"
                                }`}
                            >
                                <Megaphone size={20} strokeWidth={2.2} />
                            </span>

                            <div className="flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-[#dbe8f5] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#0f172a]">
                                        {item.category}
                                    </span>

                                    <span className="rounded-full bg-[#e8ecf2] px-2.5 py-0.5 text-[10px] font-bold text-[#475569]">
                                        Target: {item.targetAudience}
                                    </span>

                                    {item.isUrgent && (
                                        <span className="rounded-full bg-[#fadbd8] px-2.5 py-0.5 text-[10px] font-extrabold text-[#e11d48]">
                                            Penting
                                        </span>
                                    )}

                                    <span className="text-[#94a3b8]">•</span>

                                    <div className="inline-flex items-center gap-1 text-[11px] font-medium text-[#475569]">
                                        <Calendar size={12} />
                                        <span>{item.date}</span>
                                    </div>
                                </div>

                                <h2 className="text-base font-extrabold leading-snug tracking-tight text-[#0f172a]">
                                    {item.title}
                                </h2>

                                <p className="max-w-3xl text-xs leading-relaxed text-[#475569]">
                                    {item.excerpt}
                                </p>
                            </div>
                        </div>

                        {/* BOTTOM BAR: LAMPIRAN & ACTION */}
                        <div className="mt-4 flex flex-col gap-3 border-t border-[#d5dce6] pt-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                {item.attachmentName ? (
                                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-1 text-[11px] font-semibold text-[#475569] shadow-[inset_1px_1px_2px_#c8cfd8,inset_-1px_-1px_2px_#fff]">
                                        <FileText size={13} className="text-[#0f172a]" />
                                        <span>Lampiran: {item.attachmentName}</span>
                                    </div>
                                ) : (
                                    <span className="text-[11px] text-[#94a3b8]">Tidak ada lampiran dokumen</span>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedItem(item)}
                                className="inline-flex items-center gap-1.5 self-end rounded-full bg-[#2563eb] px-4 py-1.5 text-[11px] font-bold text-white shadow-[2px_2px_5px_#c8cfd8] transition hover:bg-[#1d4ed8] sm:self-auto"
                            >
                                Baca Lengkap
                                <ArrowRight size={12} />
                            </button>
                        </div>
                    </div>
                ))}

                {/* EMPTY STATE */}
                {filteredAnnouncements.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-[28px] bg-[#e8ecf2] py-14 text-center shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                        <AlertCircle size={36} className="text-[#94a3b8]" />
                        <h3 className="mt-3 text-sm font-bold text-[#0f172a]">
                            Tidak ada pengumuman kelas ditemukan
                        </h3>
                        <p className="mt-0.5 text-xs text-[#64748b]">
                            Coba sesuaikan kata kunci atau ubah filter audiens penerima di atas.
                        </p>
                    </div>
                )}
            </div>

            {/* MODAL TERBITKAN WARTA KELAS */}
            {modalCreate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase text-[#475569]">
                                    Publikasi Rombel
                                </span>
                                <h3 className="text-base font-extrabold text-[#0f172a]">
                                    Terbitkan Warta / Pengumuman Kelas
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalCreate(false)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateAnnouncement} className="mt-4 space-y-3">
                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Judul Pengumuman
                                </label>
                                <input
                                    name="title"
                                    placeholder="Contoh: Jadwal Pembagian Rapor Siswa & Evaluasi Kelas"
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-bold text-[#0f172a]">
                                        Kategori
                                    </label>
                                    <select
                                        name="category"
                                        className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    >
                                        <option>Pertemuan Ortu</option>
                                        <option>Akademik</option>
                                        <option>Disiplin & Tata Tertib</option>
                                        <option>Darurat</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-[#0f172a]">
                                        Target Audiens
                                    </label>
                                    <select
                                        name="targetAudience"
                                        className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    >
                                        <option>Wali Murid</option>
                                        <option>Siswa Rombel</option>
                                        <option>Semua</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Ringkasan Singkat (Excerpt)
                                </label>
                                <input
                                    name="excerpt"
                                    placeholder="Ringkasan 1-2 kalimat untuk pratinjau kartu..."
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Isi Pengumuman Lengkap
                                </label>
                                <textarea
                                    name="content"
                                    placeholder="Tuliskan uraian instruksi, agenda, tempat, dan waktu..."
                                    rows={3}
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    required
                                />
                            </div>

                            <div className="flex items-center justify-between pt-1">
                                <label className="flex items-center gap-2 text-xs font-bold text-[#0f172a] cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="isUrgent"
                                        className="h-4 w-4 rounded accent-[#ef4444]"
                                    />
                                    <span>Tandai Sebagai Mendesak (Penting)</span>
                                </label>

                                <label className="flex items-center gap-2 text-xs font-bold text-[#0f172a] cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="hasDoc"
                                        className="h-4 w-4 rounded accent-[#2563eb]"
                                    />
                                    <span>Sertakan Contoh PDF</span>
                                </label>
                            </div>

                            <div className="mt-4 flex justify-end gap-2 border-t border-[#d5dce6] pt-3">
                                <button
                                    type="button"
                                    onClick={() => setModalCreate(false)}
                                    className="rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8]"
                                >
                                    <Send size={13} />
                                    Terbitkan Sekarang
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL BACA DETAIL PENGUMUMAN */}
            {selectedItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
                        <div className="flex items-start justify-between border-b border-[#d5dce6] pb-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="rounded-full bg-[#dbe8f5] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#0f172a]">
                                        {selectedItem.category}
                                    </span>
                                    <span className="text-[11px] font-semibold text-[#475569]">
                                        {selectedItem.date}
                                    </span>
                                </div>
                                <h3 className="mt-2 text-base font-extrabold text-[#0f172a]">
                                    {selectedItem.title}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedItem(null)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] hover:text-[#0f172a]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="mt-4 space-y-4">
                            <div className="rounded-2xl bg-[#e8ecf2] p-4 text-xs leading-relaxed text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                <p>{selectedItem.content}</p>
                            </div>

                            {selectedItem.attachmentName && (
                                <div className="flex flex-col gap-2.5 rounded-2xl bg-[#e8ecf2] p-3 shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <FileText size={18} className="shrink-0 text-[#2563eb]" />
                                        <div className="min-w-0">
                                            <strong className="block truncate text-xs font-bold text-[#0f172a]">
                                                {selectedItem.attachmentName}
                                            </strong>
                                            <span className="text-[11px] text-[#475569]">Dokumen Surat Resmi (PDF)</span>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => toast.info(`Mengunduh ${selectedItem.attachmentName}...`)}
                                        className="inline-flex items-center gap-1.5 self-start whitespace-nowrap rounded-full bg-[#2563eb] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] transition hover:bg-[#1d4ed8]"
                                    >
                                        <Download size={13} />
                                        Unduh
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex justify-end border-t border-[#d5dce6] pt-3.5">
                            <button
                                type="button"
                                onClick={() => setSelectedItem(null)}
                                className="rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8]"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
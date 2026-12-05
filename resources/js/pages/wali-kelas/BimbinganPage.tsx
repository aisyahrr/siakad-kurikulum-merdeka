import { useState, useMemo } from "react";
import { usePage, router } from "@inertiajs/react";
import {
    MessageSquare,
    Search,
    Plus,
    CheckCircle2,
    Phone,
    X,
    Save,
    Filter,
} from "lucide-react";

interface GuidanceLog {
    id: number;
    studentName: string;
    nisn: string;
    category: "Akademik" | "Kedisiplinan" | "Presensi" | "Karakter";
    date: string;
    issue: string;
    actionPlan: string;
    parentContacted: boolean;
    parentPhone: string;
    status: "Dalam Pemantauan" | "Tuntas";
}

interface StudentOption {
    id: number;
    name: string;
    nisn: string;
    user?: { name: string; phone?: string };
}

interface MyClassInfo {
    id: number;
    name: string;
}

interface ActiveYearInfo {
    id: number;
    name: string;
}

interface BimbinganPageProps extends Record<string, unknown> {
    myClass: MyClassInfo | null;
    activeYear: ActiveYearInfo | null;
    dbLogs: GuidanceLog[];
    students: StudentOption[];
}

export default function BimbinganPage() {
    const { myClass, activeYear, dbLogs = [], students = [] } = usePage<BimbinganPageProps>().props;

    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("Semua");
    const [statusFilter, setStatusFilter] = useState<"Semua" | "Dalam Pemantauan" | "Tuntas">("Semua");
    const [modalOpen, setModalOpen] = useState(false);
    const [feedback, setFeedback] = useState("");

    const categories = ["Semua", "Akademik", "Kedisiplinan", "Presensi", "Karakter"];

    // Metrics summary
    const summary = useMemo(() => {
        const total = dbLogs.length;
        const monitoring = dbLogs.filter((l) => l.status === "Dalam Pemantauan").length;
        const resolved = dbLogs.filter((l) => l.status === "Tuntas").length;
        const parentCalls = dbLogs.filter((l) => l.parentContacted).length;
        return { total, monitoring, resolved, parentCalls };
    }, [dbLogs]);

    // Filtered log items
    const filteredLogs = useMemo(() => {
        return dbLogs.filter((item) => {
            const matchSearch =
                item.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.issue.toLowerCase().includes(searchQuery.toLowerCase());
            const matchCat = categoryFilter === "Semua" || item.category === categoryFilter;
            const matchStatus = statusFilter === "Semua" || item.status === statusFilter;
            return matchSearch && matchCat && matchStatus;
        });
    }, [dbLogs, searchQuery, categoryFilter, statusFilter]);

    const handleCreateLog = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);

        router.post("/wali-kelas/bimbingan", {
            student_id: form.get("student_id"),
            school_class_id: myClass?.id,
            category: form.get("category"),
            date: form.get("date"),
            issue: form.get("issue"),
            action_plan: form.get("actionPlan"),
            parent_contacted: form.get("parentContacted") === "on",
            status: "Dalam Pemantauan",
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setModalOpen(false);
                setFeedback(`Catatan pembinaan berhasil ditambahkan.`);
                setTimeout(() => setFeedback(""), 4000);
            },
        });
    };

    const toggleStatus = (id: number) => {
        const log = dbLogs.find(l => l.id === id);
        if (!log) return;

        router.put(`/wali-kelas/bimbingan/${id}`, {
            category: log.category,
            date: log.date,
            issue: log.issue,
            action_plan: log.actionPlan,
            parent_contacted: log.parentContacted,
            status: log.status === "Dalam Pemantauan" ? "Tuntas" : "Dalam Pemantauan",
        }, {
            preserveScroll: true,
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
                        Catatan Bimbingan & Konseling Kelas
                    </h1>
                    <p className="mt-0.5 text-xs text-[#475569]">
                        Dokumentasi pendampingan personal, evaluasi kedisiplinan, dan koordinasi dengan orang tua.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#2563eb] px-4 py-2 text-xs font-bold text-white shadow-[3px_3px_7px_#c8cfd8] transition hover:bg-[#1d4ed8] sm:self-auto"
                >
                    <Plus size={14} />
                    Catat Kasus / Pembinaan
                </button>
            </div>

            {/* TOP SUMMARY ARRAY METRICS */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    {
                        label: "Total Catatan",
                        value: summary.total,
                        sub: "Kasus & Pendampingan",
                        colorText: "text-[#0f172a]",
                        isAlert: false,
                    },
                    {
                        label: "Dalam Pemantauan",
                        value: summary.monitoring,
                        sub: "Butuh Evaluasi Berkala",
                        colorText: "text-[#e11d48]",
                        isAlert: true,
                    },
                    {
                        label: "Kasus Tuntas",
                        value: summary.resolved,
                        sub: "Target Pembinaan Selesai",
                        colorText: "text-[#2563eb]",
                        isAlert: false,
                    },
                    {
                        label: "Koordinasi Ortu",
                        value: summary.parentCalls,
                        sub: "Telah Dikomunikasikan",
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
            <div className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-1 items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2.5 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                        <Search size={16} className="text-[#475569]" />
                        <input
                            type="text"
                            placeholder="Cari nama siswa atau uraian masalah..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-transparent text-xs text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
                        />
                    </div>

                    {/* STATUS TABS */}
                    <div className="flex items-center gap-1.5 self-start rounded-full bg-[#e8ecf2] p-1 shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] sm:self-auto">
                        {(["Semua", "Dalam Pemantauan", "Tuntas"] as const).map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setStatusFilter(tab)}
                                className={`rounded-full px-3.5 py-1 text-[11px] font-bold transition ${
                                    statusFilter === tab
                                        ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                        : "text-[#475569] hover:text-[#0f172a]"
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* CATEGORY CHIPS */}
                <div className="flex flex-wrap items-center gap-1.5">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            onClick={() => setCategoryFilter(cat)}
                            className={`rounded-full px-3.5 py-1 text-[11px] font-bold transition ${
                                categoryFilter === cat
                                    ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                    : "bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] hover:text-[#0f172a]"
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* GUIDANCE LOGS LIST */}
            <div className="space-y-4">
                {filteredLogs.map((item) => (
                    <div
                        key={item.id}
                        className={`flex flex-col justify-between rounded-[28px] bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] transition-all duration-200 sm:p-6 ${
                            item.status === "Dalam Pemantauan" ? "border-l-4 border-[#ef4444]" : ""
                        }`}
                    >
                        <div>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full bg-[#dbe8f5] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#0f172a]">
                                            {item.category}
                                        </span>
                                        <span className="text-[11px] font-bold text-[#475569]">
                                            {item.date}
                                        </span>
                                        <span className="text-[#94a3b8]">•</span>
                                        <span className="text-[11px] text-[#64748b]">
                                            NISN: {item.nisn}
                                        </span>
                                    </div>

                                    <h2 className="mt-1 text-base font-extrabold tracking-tight text-[#0f172a]">
                                        {item.studentName}
                                    </h2>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => toggleStatus(item.id)}
                                    className={`self-start rounded-full px-3 py-1 text-[10px] font-extrabold uppercase transition sm:self-auto ${
                                        item.status === "Tuntas"
                                            ? "bg-[#dbeafe] text-[#2563eb]"
                                            : "bg-[#fadbd8] text-[#e11d48] hover:bg-[#f8b4b4]"
                                    }`}
                                    title="Klik untuk ubah status"
                                >
                                    {item.status}
                                </button>
                            </div>

                            {/* URAIAN MASALAH */}
                            <div className="mt-3.5 rounded-2xl bg-[#e8ecf2] p-3 text-xs shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                                    Uraian Masalah / Indikasi:
                                </span>
                                <p className="mt-0.5 leading-relaxed text-[#0f172a]">
                                    {item.issue}
                                </p>
                            </div>

                            {/* TINDAK LANJUT */}
                            <div className="mt-2.5 rounded-2xl bg-[#e8ecf2] p-3 text-xs shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#2563eb]">
                                    Kesepakatan & Tindak Lanjut Wali Kelas:
                                </span>
                                <p className="mt-0.5 leading-relaxed text-[#0f172a]">
                                    {item.actionPlan}
                                </p>
                            </div>
                        </div>

                        {/* ACTION FOOTER */}
                        <div className="mt-4 flex flex-col gap-2 border-t border-[#d5dce6] pt-3 sm:flex-row sm:items-center sm:justify-between">
                            <span className="text-[11px] text-[#475569]">
                                Status Ortu:{" "}
                                <b className={item.parentContacted ? "text-[#2563eb]" : "text-[#e11d48]"}>{item.parentContacted ? "Sudah Dihubungi" : "Belum Dikoordinasikan"}</b>
                            </span>

                            <div className="flex items-center gap-2 self-end sm:self-auto">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const text = `Yth. Orang Tua dari ${item.studentName}, terkait catatan bimbingan kelas: "${item.issue}", kami mohon waktu untuk tindak lanjut bersama.`;
                                        window.open(`https://wa.me/${item.parentPhone}?text=${encodeURIComponent(text)}`, "_blank");
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] transition hover:bg-[#1d4ed8]"
                                >
                                    <Phone size={12} />
                                    Hubungi Ortu
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {/* EMPTY STATE */}
                {filteredLogs.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-[28px] bg-[#e8ecf2] py-14 text-center shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                        <MessageSquare size={36} className="text-[#94a3b8]" />
                        <h3 className="mt-3 text-sm font-bold text-[#0f172a]">
                            Tidak ada catatan bimbingan ditemukan
                        </h3>
                        <p className="mt-0.5 text-xs text-[#64748b]">
                            Coba sesuaikan kata kunci pencarian atau ubah filter di atas.
                        </p>
                    </div>
                )}
            </div>

            {/* MODAL INPUT LOG BIMBINGAN BARU */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase text-[#475569]">
                                    Formulir Bimbingan
                                </span>
                                <h3 className="text-base font-extrabold text-[#0f172a]">
                                    Catat Kasus & Pembinaan Siswa
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateLog} className="mt-4 space-y-3">
                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Nama Siswa Binaan
                                </label>
                                <select
                                    name="student_id"
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    required
                                >
                                    <option value="">Pilih siswa</option>
                                    {students.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name} (NISN: {s.nisn})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-bold text-[#0f172a]">
                                        Kategori Kasus
                                    </label>
                                    <select
                                        name="category"
                                        className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    >
                                        <option>Presensi</option>
                                        <option>Akademik</option>
                                        <option>Kedisiplinan</option>
                                        <option>Karakter</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-[#0f172a]">
                                        Tanggal Konseling
                                    </label>
                                    <input
                                        type="date"
                                        name="date"
                                        defaultValue={new Date().toISOString().split("T")[0]}
                                        className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Uraian Masalah / Temuan
                                </label>
                                <textarea
                                    name="issue"
                                    placeholder="Jelaskan indikasi permasalahan siswa..."
                                    rows={2}
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Rencana Tindak Lanjut & Kesepakatan
                                </label>
                                <textarea
                                    name="actionPlan"
                                    placeholder="Tuliskan komitmen atau langkah pemecahan masalah..."
                                    rows={2}
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                                    required
                                />
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                                <input
                                    type="checkbox"
                                    id="parentContacted"
                                    name="parentContacted"
                                    className="h-4 w-4 rounded accent-[#2563eb]"
                                />
                                <label htmlFor="parentContacted" className="text-xs font-bold text-[#0f172a] cursor-pointer">
                                    Sudah dikoordinasikan langsung ke orang tua/wali
                                </label>
                            </div>

                            <div className="mt-4 flex justify-end gap-2 border-t border-[#d5dce6] pt-3">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8]"
                                >
                                    <Save size={13} />
                                    Simpan Catatan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}
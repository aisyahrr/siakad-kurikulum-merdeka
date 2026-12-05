import { useState, useMemo } from "react";
import { usePage, router } from "@inertiajs/react";
import {
    Download,
    Printer,
    Search,
    Sparkles,
    X,
    GraduationCap,
} from "lucide-react";

interface SubjectGrade {
    name: string;
    score: number;
}

interface StudentGrade {
    id: string;
    name: string;
    nisn: string;
    gpa: number;
    rank: number;
    notes?: string;
    status: "Draft" | "Terbit";
    subjectGrades: Record<string, number>;
}

interface MyClassInfo {
    id: number;
    name: string;
}

interface ActiveYearInfo {
    id: number;
    name: string;
}

interface RekapNilaiPageProps extends Record<string, unknown> {
    myClass: MyClassInfo | null;
    activeYear: ActiveYearInfo | null;
    dbStudents: StudentGrade[];
}

export default function RekapNilaiPage({ dbStudents = [] }: RekapNilaiPageProps = {}) {
    const { myClass, activeYear, dbStudents: students } = usePage<RekapNilaiPageProps>().props;

    const [searchQuery, setSearchQuery] = useState("");
    const [printStudent, setPrintStudent] = useState<StudentGrade | null>(null);

    // Calculate total and ranking
    const rankedStudents = useMemo(() => {
        const list = students.map((std) => {
            const subjectScores = Object.values(std.subjectGrades);
            const total = subjectScores.reduce((acc, score) => acc + score, 0);
            const average = subjectScores.length > 0 ? Math.round((total / subjectScores.length) * 10) / 10 : 0;
            return { ...std, total, average };
        });

        list.sort((a, b) => b.average - a.average);

        return list.map((item, index) => ({
            ...item,
            rank: index + 1,
        }));
    }, [students]);

    const filteredStudents = useMemo(() => {
        return rankedStudents.filter((s) =>
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.nisn.includes(searchQuery)
        );
    }, [rankedStudents, searchQuery]);

    // Export CSV
    const handleExportCSV = () => {
        const subjectNames = [...new Set(rankedStudents.flatMap(s => Object.keys(s.subjectGrades)))];
        const headers = ["Peringkat", "Nama", "NISN", ...subjectNames, "Rata-rata", "Kehadiran (%)", "Status"];
        
        const rows = rankedStudents.map((s) => [
            s.rank,
            `"${s.name}"`,
            s.nisn,
            ...subjectNames.map(subj => s.subjectGrades[subj] ?? "-"),
            s.average,
            "—", // attendance would need separate data
            s.status,
        ].join(","));

        const blob = new Blob([headers.join(",") + "\n" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `Rekap_Nilai_Rapor_${myClass?.name?.replace(/\s+/g, "_") || "Kelas"}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <section className="space-y-6">
            {/* HEADER SECTION */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        {activeYear ? `Rapor Kurikulum Merdeka • ${activeYear.name}` : "Rapor Kurikulum Merdeka"}
                    </span>
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
                        Rekap Nilai & Cetak Rapor Kelas
                    </h1>
                    <p className="mt-0.5 text-xs text-[#475569]">
                        Master spreadsheet kompilasi capaian seluruh mata pelajaran rombel {myClass?.name ?? "XII MIPA 1"}.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={handleExportCSV}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#0f172a] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] transition hover:text-[#0f172a]"
                    >
                        <Download size={14} />
                        Ekspor CSV
                    </button>
                </div>
            </div>

            {/* SPREADSHEET CARD CONTAINER */}
            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-7">
                {/* SUBHEADER: SEARCH & SUMMARY */}
                <div className="flex flex-col gap-3 pb-5 sm:flex-row sm:items-center sm:justify-between border-b border-[#d5dce6]">
                    <div className="flex items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2 text-xs shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] w-full sm:w-80">
                        <Search size={15} className="text-[#475569]" />
                        <input
                            type="text"
                            placeholder="Cari siswa dalam rekap..."
                            className="w-full bg-transparent outline-none text-xs text-[#0f172a]"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-1.5 text-xs font-semibold text-[#0f172a] shadow-[inset_1px_1px_2px_#c8cfd8,inset_-1px_-1px_2px_#fff]">
                            <Sparkles size={13} className="text-[#2563eb]" />
                            KKTP Acuan: <b>70.0</b>
                        </span>
                    </div>
                </div>

                {/* TABEL MASTER SPREADSHEET */}
                <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left">
                        <thead>
                            <tr className="border-b border-[#d5dce6] text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">
                                <th className="py-3 px-2 text-center">Rank</th>
                                <th className="py-3 px-3">Nama Siswa</th>
                                <th className="py-3 px-2 text-center">NISN</th>
                                {(() => {
                                    const subjectNames = [...new Set(rankedStudents.flatMap(s => Object.keys(s.subjectGrades)))];
                                    return subjectNames.map((subj, idx) => (
                                        <th key={subj} className="py-3 px-2 text-center text-[10px]">{subj.substring(0, 3).toUpperCase()}</th>
                                    ));
                                })()}
                                <th className="py-3 px-2 text-center">Rata-rata</th>
                                <th className="py-3 px-3 text-center">Aksi Rapor</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#d5dce6] text-xs">
                            {filteredStudents.map((row) => {
                                const subjectNames = [...new Set(rankedStudents.flatMap(s => Object.keys(s.subjectGrades)))];
                                const isPassed = row.average >= 70;

                                return (
                                    <tr key={row.id} className="transition hover:bg-white/30">
                                        {/* RANK */}
                                        <td className="py-3.5 px-2 text-center">
                                            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-[#2563eb] text-[11px] font-extrabold text-white">
                                                {row.rank}
                                            </span>
                                        </td>

                                        {/* NAME */}
                                        <td className="py-3.5 px-3">
                                            <strong className="block font-bold text-[#0f172a]">{row.name}</strong>
                                            <span className="text-[10px] text-[#64748b]">NISN: {row.nisn}</span>
                                        </td>

                                        {/* NISN */}
                                        <td className="py-3.5 px-2 text-center text-[10px] text-[#64748b]">{row.nisn}</td>

                                        {/* SUBJECTS */}
                                        {subjectNames.map((subj) => (
                                            <td key={subj} className="py-3.5 px-2 text-center font-semibold text-[#475569]">
                                                {row.subjectGrades[subj] !== undefined ? row.subjectGrades[subj] : "—"}
                                            </td>
                                        ))}

                                        {/* RATA-RATA AKHIR */}
                                        <td className="py-3.5 px-2 text-center">
                                            <strong className={`text-sm font-extrabold ${isPassed ? "text-[#0f172a]" : "text-[#e11d48]"}`}>
                                                {row.average}
                                            </strong>
                                        </td>

                                        {/* CETAK RAPOR ACTION */}
                                        <td className="py-3.5 px-3 text-center">
                                            <button
                                                type="button"
                                                onClick={() => setPrintStudent(row)}
                                                className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-3.5 py-1 text-[11px] font-bold text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] transition hover:bg-[#1d4ed8]"
                                            >
                                                <Printer size={12} />
                                                Cetak Rapor
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ====================================================================
                MODAL CETAK RAPOR DIGITAL RESMI (A4 / LEGAL FORMAT)
            ==================================================================== */}
            {printStudent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
                    <div className="flex h-[92vh] w-full max-w-4xl flex-col rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl overflow-hidden">
                        {/* MODAL ACTION BAR */}
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <span className="text-xs font-bold text-[#64748b]">
                                Pratinjau Lembar Hasil Belajar Siswa (Rapor Digital)
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-1.5 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8]"
                                >
                                    <Printer size={13} />
                                    Print Dokumen
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPrintStudent(null)}
                                    className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] hover:text-black"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </div>

                        {/* PRINT CANVAS (A4 STYLE FORMAT) */}
                        <div className="mt-4 flex-1 overflow-y-auto rounded-2xl border border-[#d5dce6] bg-[#e8ecf2] p-4 text-[#0f172a] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] sm:p-8">
                            {/* KOP SURAT SEKOLAH */}
                            <div className="flex items-center gap-4 border-b-2 border-[#c8cfd8] pb-4 text-center">
                                <div className="grid h-16 w-16 place-items-center rounded-full bg-[#2563eb] text-white">
                                    <GraduationCap size={32} />
                                </div>
                                <div className="flex-1 text-center pr-16">
                                    <h2 className="text-base font-extrabold tracking-wide uppercase">
                                        PEMERINTAH PROVINSI JAWA BARAT
                                    </h2>
                                    <h3 className="text-lg font-black tracking-wider uppercase text-[#0f172a]">
                                        SMA NEGERI UNGGULAN INDONESIA
                                    </h3>
                                    <p className="text-[11px] text-[#475569]">
                                        Jl. Margonda Raya No. 100, Kota Depok • Website: www.sman-siakad.sch.id
                                    </p>
                                </div>
                            </div>

                            {/* IDENTITAS SISWA */}
                            <div className="mt-6 grid grid-cols-2 gap-4 text-xs">
                                <div className="space-y-1">
                                    <div className="flex"><span className="w-28 text-[#64748b]">Nama Siswa</span>: <b className="ml-2">{printStudent.name}</b></div>
                                    <div className="flex"><span className="w-28 text-[#64748b]">NISN</span>: <span className="ml-2">{printStudent.nisn}</span></div>
                                    <div className="flex"><span className="w-28 text-[#64748b]">Kelas / Fase</span>: <span className="ml-2">{myClass?.name ?? "XII MIPA 1"} / Fase F</span></div>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex"><span className="w-28 text-[#64748b]">Semester</span>: <span className="ml-2">Ganjil (1)</span></div>
                                    <div className="flex"><span className="w-28 text-[#64748b]">Tahun Ajaran</span>: <span className="ml-2">{activeYear?.name ?? "2024/2025"}</span></div>
                                    <div className="flex"><span className="w-28 text-[#64748b]">Peringkat Kelas</span>: <b className="ml-2">Rank #{printStudent.rank}</b></div>
                                </div>
                            </div>

                            {/* TABEL CAPAIAN MATA PELAJARAN */}
                            <div className="mt-6 overflow-x-auto">
                                <table className="w-full min-w-[560px] border border-[#d5dce6] text-left text-xs">
                                    <thead className="bg-[#e8ecf2] text-[11px] font-bold text-[#334155]">
                                        <tr className="border-b border-[#d5dce6]">
                                            <th className="py-2.5 px-3 border-r border-[#d5dce6] text-center w-10">No</th>
                                            <th className="py-2.5 px-3 border-r border-[#d5dce6]">Mata Pelajaran</th>
                                            <th className="py-2.5 px-3 border-r border-[#d5dce6] text-center w-24">KKTP</th>
                                            <th className="py-2.5 px-3 border-r border-[#d5dce6] text-center w-24">Nilai Akhir</th>
                                            <th className="py-2.5 px-3">Capaian Kompetensi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {(() => {
                                            const subjectNames = [...new Set(rankedStudents.flatMap(s => Object.keys(s.subjectGrades)))];
                                            return subjectNames.map((subj, idx) => (
                                                <tr key={subj}>
                                                    <td className="py-2 px-3 border-r border-[#d5dce6] text-center">{idx + 1}</td>
                                                    <td className="py-2 px-3 border-r border-[#d5dce6] font-semibold">{subj}</td>
                                                    <td className="py-2 px-3 border-r border-[#d5dce6] text-center">70</td>
                                                    <td className="py-2 px-3 border-r border-[#d5dce6] text-center font-bold">{printStudent.subjectGrades[subj] ?? "—"}</td>
                                                    <td className="py-2 px-3 text-[11px] text-[#475569]">
                                                        {(printStudent.subjectGrades[subj] ?? 0) >= 85
                                                            ? "Sangat baik dalam menguasai konsep dan penerapan teori terapan."
                                                            : "Menunjukkan pemahaman yang cukup dalam capaian materi pembelajaran."}
                                                    </td>
                                                </tr>
                                            ));
                                        })()}
                                    </tbody>
                                </table>
                            </div>

                            {/* CATATAN WALI KELAS */}
                            <div className="mt-6 rounded-lg border border-[#d5dce6] p-3 text-xs">
                                <span className="block font-bold text-[#334155]">Catatan Wali Kelas:</span>
                                <p className="mt-1 text-[#475569] leading-relaxed italic">
                                    {printStudent.notes ?? "Pertahankan prestasi akademik dan keaktifan positif selama proses pembelajaran. Tingkatkan terus kedisiplinan dan semangat kolaborasi bersama rekan sekelas."}
                                </p>
                            </div>

                            {/* TANDA TANGAN */}
                            <div className="mt-10 grid grid-cols-2 text-center text-xs">
                                <div>
                                    <p className="text-[#64748b]">Mengetahui,</p>
                                    <p className="font-semibold text-[#334155]">Orang Tua / Wali Murid</p>
                                    <div className="h-16" />
                                    <p className="font-bold underline text-[#0f172a]">( ........................................ )</p>
                                </div>
                                <div>
                                    <p className="text-[#64748b]">Depok, 20 Desember 2024</p>
                                    <p className="font-semibold text-[#334155]">Wali Kelas {myClass?.name ?? "XII MIPA 1"}</p>
                                    <div className="h-16" />
                                    <p className="font-bold underline text-[#0f172a]">Drs. Hendra Setiawan, M.Pd</p>
                                    <p className="text-[10px] text-[#64748b]">NIP. 19780512 200501 1 004</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
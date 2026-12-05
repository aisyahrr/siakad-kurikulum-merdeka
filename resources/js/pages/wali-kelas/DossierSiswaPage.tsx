
import { useState, useMemo, useEffect } from "react";
import { usePage } from "@inertiajs/react";
import {
    Search,
    Phone,
    Users,
} from "lucide-react";

interface SubjectGrade {
    id: string;
    subjectName: string;
    teacherName: string;
    formatif: number;
    sts: number;
    sas: number;
    finalScore: number;
    kktpPassed: boolean;
}

interface StudentDetail {
    id: string;
    name: string;
    nisn: string;
    rank: number;
    gender: "L" | "P";
    avatarLetter: string;
    status: "Aman" | "Perhatian Khusus";
    overallAverage?: number;
    attendance: {
        hadir: number;
        izin: number;
        sakit: number;
        alpa: number;
        rate: number;
    };
    parent: {
        name: string;
        relation: string;
        phone: string;
        address: string;
    };
    grades: SubjectGrade[];
}

interface MyClassInfo {
    id: number;
    name: string;
}

interface ActiveYearInfo {
    id: number;
    name: string;
}

interface DossierSiswaPageProps extends Record<string, unknown> {
    myClass: MyClassInfo | null;
    activeYear: ActiveYearInfo | null;
    dbStudents: StudentDetail[];
}

const EMPTY_ATTENDANCE = {
    hadir: 0,
    izin: 0,
    sakit: 0,
    alpa: 0,
    rate: 0,
};

const EMPTY_PARENT = {
    name: "Belum ada data",
    relation: "-",
    phone: "",
    address: "Belum ada alamat",
};

export default function DossierSiswaPage() {
    const {
        myClass,
        activeYear,
        dbStudents = [],
    } = usePage<DossierSiswaPageProps>().props;

    const [activeStudentId, setActiveStudentId] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<
        "Semua" | "Aman" | "Perhatian Khusus"
    >("Semua");

    const safeStudents = Array.isArray(dbStudents) ? dbStudents : [];

    const filteredStudents = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return safeStudents.filter((student) => {
            const matchSearch =
                (student.name ?? "").toLowerCase().includes(query) ||
                (student.nisn ?? "").toLowerCase().includes(query);

            const matchStatus =
                statusFilter === "Semua" ||
                student.status === statusFilter;

            return matchSearch && matchStatus;
        });
    }, [safeStudents, searchQuery, statusFilter]);

    useEffect(() => {
        if (filteredStudents.length === 0) {
            setActiveStudentId("");
            return;
        }

        const selectedStillVisible = filteredStudents.some(
            (student) => String(student.id) === activeStudentId
        );

        if (!selectedStillVisible) {
            setActiveStudentId(String(filteredStudents[0].id));
        }
    }, [filteredStudents, activeStudentId]);

    const currentStudent = filteredStudents.find(
        (student) => String(student.id) === activeStudentId
    ) ?? filteredStudents[0];

    const attendance = currentStudent?.attendance ?? EMPTY_ATTENDANCE;
    const parent = currentStudent?.parent ?? EMPTY_PARENT;
    const grades = currentStudent?.grades ?? [];

    const overallAverage = currentStudent
        ? Number(
              currentStudent.overallAverage ??
              (
                  grades.length > 0
                      ? grades.reduce(
                            (total, grade) =>
                                total + Number(grade.finalScore || 0),
                            0
                        ) / grades.length
                      : 0
              )
          ).toFixed(1)
        : "0.0";

    const handleContactParent = () => {
        if (!parent.phone) return;

        let phone = parent.phone.replace(/\D/g, "");

        if (phone.startsWith("0")) {
            phone = `62${phone.slice(1)}`;
        } else if (phone.startsWith("8")) {
            phone = `62${phone}`;
        }

        if (!phone) return;

        const message = `Halo Bapak/Ibu ${parent.name}, saya Wali Kelas ${currentStudent?.name} (${myClass?.name ?? "kelas binaan"}) ingin menginformasikan rekap perkembangan ananda.`;

        window.open(
            `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
            "_blank",
            "noopener,noreferrer"
        );
    };

    return (
        <section className="space-y-6">
            {/* HEADER */}
            <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                    {myClass
                        ? `Portal Binaan • ${myClass.name}`
                        : "Portal Binaan"}
                    {activeYear?.name ? ` • ${activeYear.name}` : ""}
                </span>

                <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
                    Dossier & Profil Siswa Binaan
                </h1>

                <p className="mt-0.5 text-xs text-[#475569]">
                    Transkrip lintas mata pelajaran, rekaman presensi
                    akumulatif, serta data kontak wali murid.
                </p>
            </div>

            {/* EMPTY STATE */}
            {safeStudents.length === 0 && (
                <div className="rounded-[28px] bg-[#e8ecf2] p-10 text-center shadow-[inset_4px_4px_10px_#c8cfd8,inset_-4px_-4px_10px_#fff]">
                    <Users
                        size={32}
                        className="mx-auto text-[#94a3b8]"
                    />

                    <p className="mt-3 text-sm font-semibold text-[#0f172a]">
                        Belum ada data siswa
                    </p>

                    <p className="mt-1 text-xs text-[#475569]">
                        Data siswa akan muncul setelah wali kelas
                        ditugaskan ke rombel aktif.
                    </p>
                </div>
            )}

            {safeStudents.length > 0 && (
                <div className="grid items-start gap-6 lg:grid-cols-12">
                    {/* PANEL KIRI */}
                    <div className="rounded-[28px] bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] lg:col-span-4">
                        {/* SEARCH */}
                        <div className="flex items-center gap-2 rounded-full bg-[#e8ecf2] px-3.5 py-2 text-xs shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                            <Search
                                size={15}
                                className="text-[#475569]"
                            />

                            <input
                                type="text"
                                placeholder="Cari nama atau NISN..."
                                value={searchQuery}
                                onChange={(event) =>
                                    setSearchQuery(event.target.value)
                                }
                                className="w-full bg-transparent text-xs text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
                            />
                        </div>

                        {/* FILTER */}
                        <div className="mt-3 flex items-center gap-1 rounded-full bg-[#e8ecf2] p-1 shadow-[inset_1px_1px_2px_#c8cfd8,inset_-1px_-1px_2px_#fff]">
                            {(
                                [
                                    "Semua",
                                    "Aman",
                                    "Perhatian Khusus",
                                ] as const
                            ).map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setStatusFilter(tab)}
                                    className={`flex-1 truncate rounded-full px-1.5 py-1 text-[10px] font-bold transition ${
                                        statusFilter === tab
                                            ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                            : "text-[#475569] hover:text-[#0f172a]"
                                    }`}
                                >
                                    {tab === "Perhatian Khusus"
                                        ? "Risiko"
                                        : tab}
                                </button>
                            ))}
                        </div>

                        {/* STUDENT LIST */}
                        <div className="mt-3.5 max-h-[580px] space-y-2 overflow-y-auto pr-1 scrollbar-hide">
                            {filteredStudents.length === 0 && (
                                <p className="p-5 text-center text-xs text-[#475569]">
                                    Tidak ada siswa yang cocok dengan
                                    pencarian atau filter.
                                </p>
                            )}

                            {filteredStudents.map((student) => {
                                const isSelected =
                                    String(student.id) ===
                                    String(currentStudent?.id);

                                return (
                                    <button
                                        key={student.id}
                                        type="button"
                                        onClick={() =>
                                            setActiveStudentId(
                                                String(student.id)
                                            )
                                        }
                                        className={`w-full rounded-2xl p-3 text-left transition-all duration-200 ${
                                            isSelected
                                                ? "bg-[#2563eb] text-white shadow-[4px_4px_10px_#c8cfd8]"
                                                : "bg-[#e8ecf2] text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] hover:bg-white/50"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <span
                                                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-xs font-extrabold ${
                                                        isSelected
                                                            ? "bg-white/15 text-white"
                                                            : "bg-[#2563eb] text-white"
                                                    }`}
                                                >
                                                    {student.avatarLetter ||
                                                        student.name
                                                            ?.charAt(0)
                                                            ?.toUpperCase() ||
                                                        "?"}
                                                </span>

                                                <div className="min-w-0">
                                                    <strong className="block truncate text-xs font-bold">
                                                        {student.name}
                                                    </strong>

                                                    <span
                                                        className={`text-[10px] ${
                                                            isSelected
                                                                ? "text-[#c0d6ee]"
                                                                : "text-[#64748b]"
                                                        }`}
                                                    >
                                                        NISN: {student.nisn || "-"}
                                                    </span>
                                                </div>
                                            </div>

                                            <span
                                                className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase ${
                                                    isSelected
                                                        ? "bg-white/20 text-white"
                                                        : student.status === "Aman"
                                                          ? "bg-[#dbeafe] text-[#2563eb]"
                                                          : "bg-[#fadbd8] text-[#e11d48]"
                                                }`}
                                            >
                                                Rank #{student.rank || "-"}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* PANEL KANAN */}
                    {currentStudent && (
                        <div className="space-y-5 lg:col-span-8">
                            {/* PROFILE CARD */}
                            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-6">
                                <div className="flex flex-col justify-between gap-4 border-b border-[#d5dce6] pb-5 sm:flex-row sm:items-start">
                                    <div className="flex items-start gap-4">
                                        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#2563eb] text-lg font-extrabold text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                                            {currentStudent.avatarLetter ||
                                                currentStudent.name
                                                    ?.charAt(0)
                                                    ?.toUpperCase() ||
                                                "?"}
                                        </span>

                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-lg font-extrabold text-[#0f172a]">
                                                    {currentStudent.name}
                                                </h2>

                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                                        currentStudent.status ===
                                                        "Aman"
                                                            ? "bg-[#dbeafe] text-[#2563eb]"
                                                            : "bg-[#fadbd8] text-[#e11d48]"
                                                    }`}
                                                >
                                                    {currentStudent.status}
                                                </span>
                                            </div>

                                            <p className="text-xs text-[#475569]">
                                                NISN: {currentStudent.nisn || "-"}{" "}
                                                • Jenis Kelamin:{" "}
                                                {currentStudent.gender === "L"
                                                    ? "Laki-laki"
                                                    : "Perempuan"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* AVERAGE AND RANK */}
                                    <div className="flex items-center gap-2.5 self-start sm:self-auto">
                                        <div className="rounded-2xl bg-[#e8ecf2] px-3.5 py-2 text-center shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                            <span className="block text-[10px] font-bold text-[#475569]">
                                                Rata-rata Mapel
                                            </span>

                                            <strong className="block text-base font-extrabold text-[#0f172a]">
                                                {overallAverage}
                                            </strong>
                                        </div>

                                        <div className="rounded-2xl bg-[#e8ecf2] px-3.5 py-2 text-center shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                            <span className="block text-[10px] font-bold text-[#475569]">
                                                Peringkat Kelas
                                            </span>

                                            <strong className="block text-base font-extrabold text-[#2563eb]">
                                                #{currentStudent.rank || "-"}
                                            </strong>
                                        </div>
                                    </div>
                                </div>

                                {/* ATTENDANCE */}
                                <div className="mt-5">
                                    <div className="flex items-center justify-between gap-2 pb-2">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                                            Histori Kehadiran Semester Ini
                                        </span>

                                        <span className="text-xs font-bold text-[#0f172a]">
                                            Tingkat Kehadiran:{" "}
                                            {Number(attendance.rate || 0)}%
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                        {[
                                            {
                                                label: "Hadir",
                                                value: attendance.hadir,
                                                color: "text-[#2563eb]",
                                            },
                                            {
                                                label: "Izin",
                                                value: attendance.izin,
                                                color: "text-[#0f172a]",
                                            },
                                            {
                                                label: "Sakit",
                                                value: attendance.sakit,
                                                color: "text-[#475569]",
                                            },
                                            {
                                                label: "Alpa",
                                                value: attendance.alpa,
                                                color: "text-[#ef4444]",
                                            },
                                        ].map((item) => (
                                            <div
                                                key={item.label}
                                                className="rounded-xl bg-[#e8ecf2] p-2 text-center shadow-[inset_1px_1px_2px_#c8cfd8,inset_-1px_-1px_2px_#fff]"
                                            >
                                                <span
                                                    className={`block text-[10px] font-bold ${item.color}`}
                                                >
                                                    {item.label}
                                                </span>

                                                <b
                                                    className={`text-sm font-extrabold ${item.color}`}
                                                >
                                                    {Number(item.value || 0)}
                                                </b>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* GRADE TABLE */}
                            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-6">
                                <h3 className="border-b border-[#d5dce6] pb-3 text-xs font-extrabold uppercase tracking-wider text-[#0f172a]">
                                    Transkrip Capaian Kurikulum Merdeka
                                </h3>

                                <div className="mt-3 overflow-x-auto">
                                    <table className="w-full min-w-[640px] text-left">
                                        <thead>
                                            <tr className="border-b border-[#d5dce6] text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">
                                                <th className="px-2 py-2.5">
                                                    Mata Pelajaran
                                                </th>
                                                <th className="px-2 py-2.5 text-center">
                                                    Formatif
                                                </th>
                                                <th className="px-2 py-2.5 text-center">
                                                    STS
                                                </th>
                                                <th className="px-2 py-2.5 text-center">
                                                    SAS
                                                </th>
                                                <th className="px-2 py-2.5 text-center">
                                                    Nilai Akhir
                                                </th>
                                                <th className="px-2 py-2.5 text-center">
                                                    KKTP (70)
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-[#d5dce6] text-xs">
                                            {grades.length > 0 ? (
                                                grades.map((grade, index) => (
                                                    <tr
                                                        key={
                                                            grade.id ||
                                                            `${grade.subjectName}-${index}`
                                                        }
                                                        className="transition hover:bg-white/20"
                                                    >
                                                        <td className="px-2 py-3">
                                                            <strong className="block font-bold text-[#0f172a]">
                                                                {grade.subjectName ||
                                                                    "-"}
                                                            </strong>

                                                            <span className="text-[10px] text-[#64748b]">
                                                                {grade.teacherName ||
                                                                    "-"}
                                                            </span>
                                                        </td>

                                                        <td className="px-2 py-3 text-center font-semibold text-[#475569]">
                                                            {grade.formatif ?? 0}
                                                        </td>

                                                        <td className="px-2 py-3 text-center font-semibold text-[#475569]">
                                                            {grade.sts ?? 0}
                                                        </td>

                                                        <td className="px-2 py-3 text-center font-semibold text-[#475569]">
                                                            {grade.sas ?? 0}
                                                        </td>

                                                        <td className="px-2 py-3 text-center">
                                                            <b className="text-sm font-extrabold text-[#0f172a]">
                                                                {grade.finalScore ??
                                                                    0}
                                                            </b>
                                                        </td>

                                                        <td className="px-2 py-3 text-center">
                                                            <span
                                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                                                    grade.kktpPassed
                                                                        ? "bg-[#dbeafe] text-[#2563eb]"
                                                                        : "bg-[#fadbd8] text-[#e11d48]"
                                                                }`}
                                                            >
                                                                {grade.kktpPassed
                                                                    ? "Tuntas"
                                                                    : "Remedial"}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={6}
                                                        className="px-3 py-8 text-center text-xs text-[#475569]"
                                                    >
                                                        Belum ada data nilai
                                                        untuk siswa ini.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* PARENT INFORMATION */}
                            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-6">
                                <h3 className="border-b border-[#d5dce6] pb-3 text-xs font-extrabold uppercase tracking-wider text-[#0f172a]">
                                    Informasi Kontak Orang Tua / Wali Murid
                                </h3>

                                <div className="mt-3.5 grid gap-3 text-xs sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <span className="block text-[11px] font-bold text-[#475569]">
                                            Nama Wali:
                                        </span>

                                        <p className="font-extrabold text-[#0f172a]">
                                            {parent.name} ({parent.relation})
                                        </p>
                                    </div>

                                    <div className="space-y-1">
                                        <span className="block text-[11px] font-bold text-[#475569]">
                                            Alamat Domisili:
                                        </span>

                                        <p className="font-semibold text-[#0f172a]">
                                            {parent.address}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 flex justify-end border-t border-[#d5dce6] pt-3">
                                    <button
                                        type="button"
                                        onClick={handleContactParent}
                                        disabled={!parent.phone}
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-2 text-xs font-bold text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <Phone size={13} />
                                        Hubungi Orang Tua (WhatsApp)
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

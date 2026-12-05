import { useEffect, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import {
  School,
  Calendar,
  Lock,
  Unlock,
  Save,
  CheckCircle2,
  Database,
} from "lucide-react";

interface SchoolProfile {
  [key: string]: string;
  name: string;
  npsn: string;
  akreditasi: string;
  headmaster: string;
  nipHeadmaster: string;
  address: string;
  website: string;
  phone: string;
}

interface PengaturanAdminProps {
  academicYear?: string;
  semester?: "Ganjil" | "Genap";
  globalKktp?: number;
  minAttendanceWarning?: number;
  isGradeEntryLocked?: boolean;
  schoolProfile?: Partial<SchoolProfile>;
}

export default function PengaturanAdminPage({
  academicYear: initialAcademicYear = "",
  semester: initialSemester = "Ganjil",
  globalKktp: initialKktp = 70,
  minAttendanceWarning: initialAttendance = 75,
  isGradeEntryLocked: initialLocked = false,
  schoolProfile: initialProfile = {},
}: PengaturanAdminProps = {}) {
  const page = usePage<{ flash?: { success?: string; error?: string } }>();
  const flash = page.props.flash;

  const [academicYear, setAcademicYear] = useState(initialAcademicYear);
  const [semester, setSemester] = useState<"Ganjil" | "Genap">(initialSemester);
  const [isGradeEntryLocked, setIsGradeEntryLocked] = useState(initialLocked);
  const [globalKKTP, setGlobalKKTP] = useState(initialKktp);
  const [minAttendanceWarning, setMinAttendanceWarning] = useState(initialAttendance);
  const [feedback, setFeedback] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Profil Sekolah
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>({
    name: "",
    npsn: "",
    akreditasi: "",
    headmaster: "",
    nipHeadmaster: "",
    address: "",
    website: "",
    phone: "",
    ...initialProfile,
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

  const handleSaveSettings = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    router.put(
      "/admin/pengaturan",
      {
        academicYear,
        semester,
        globalKktp: globalKKTP,
        minAttendanceWarning,
        isGradeEntryLocked,
        schoolProfile,
      },
      {
        preserveScroll: true,
        onStart: () => setIsSaving(true),
        onFinish: () => setIsSaving(false),
      },
    );
  };

  const handleBackupDatabase = () => {
    setIsSaving(true);
    router.reload({
      onFinish: () => {
        setIsSaving(false);
        setFeedback("Konfigurasi sistem berhasil dimuat ulang.");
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
            Parameter Sistem • Kontrol Pusat
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
            Pengaturan & Konfigurasi Sistem
          </h1>
          <p className="mt-0.5 text-xs text-[#475569]">
            Konfigurasi tahun ajaran, kunci entri nilai rapor, profil lembaga, dan pemeliharaan server.
          </p>
        </div>

        <button
          type="button"
          onClick={handleBackupDatabase}
          disabled={isSaving}
          className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#0f172a] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] transition hover:text-[#0f172a] sm:self-auto disabled:opacity-50"
        >
          <Database size={14} className={isSaving ? "animate-spin" : ""} />
          {isSaving ? "Memuat Ulang..." : "Muat Ulang Konfigurasi"}
        </button>
      </div>

      {/* TOP SUMMARY ARRAY METRICS */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Tahun Ajaran Aktif",
            value: academicYear,
            sub: `Semester ${semester}`,
            colorText: "text-[#0f172a]",
          },
          {
            label: "Status Entri Nilai",
            value: isGradeEntryLocked ? "Terkunci" : "Terbuka",
            sub: isGradeEntryLocked ? "Guru Tidak Dapat Mengubah Nilai" : "Guru Bebas Melakukan Asesmen",
            colorText: isGradeEntryLocked ? "text-[#e11d48]" : "text-[#2563eb]",
            isAlert: isGradeEntryLocked,
          },
          {
            label: "Standar Acuan KKTP",
            value: `${globalKKTP} Poin`,
            sub: "Ambang Batas Nilai Rapor",
            colorText: "text-[#0f172a]",
          },
          {
            label: "Batas Minimum Presensi",
            value: `${minAttendanceWarning}%`,
            sub: "Pemicu Early Warning Wali Kelas",
            colorText: "text-[#2563eb]",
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
            <span className={`text-[10px] ${item.isAlert ? "text-[#e11d48]" : "text-[#64748b]"}`}>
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

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* PANEL 1: PERIODE AKADEMIK & KUNCI NILAI */}
        <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-7 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#d5dce6]">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#dbe8f5] text-[#0f172a]">
              <Calendar size={17} />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#0f172a]">
                Periode Akademik & Batas Waktu Nilai Rapor
              </h2>
              <span className="text-[11px] text-[#475569]">
                Mengatur semester yang sedang berjalan dan penguncian masal nilai rapor.
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-bold text-[#0f172a]">Tahun Ajaran</label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0f172a]">Semester Aktif</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value as "Ganjil" | "Genap")}
                className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
              >
                <option value="Ganjil">Semester Ganjil (1)</option>
                <option value="Genap">Semester Genap (2)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0f172a]">Standar KKTP Minimum</label>
              <input
                type="number"
                value={globalKKTP}
                onChange={(e) => setGlobalKKTP(Number(e.target.value))}
                min="50"
                max="100"
                className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0f172a]">Pemicu Early Warning Presensi (%)</label>
              <input
                type="number"
                value={minAttendanceWarning}
                onChange={(e) => setMinAttendanceWarning(Number(e.target.value))}
                min="50"
                max="95"
                className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                required
              />
            </div>
          </div>

          {/* TOGGLE LOCK RAPOR NILAI */}
          <div className="flex flex-col gap-3 rounded-2xl bg-[#e8ecf2] p-4 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                  isGradeEntryLocked ? "bg-[#fadbd8] text-[#e11d48]" : "bg-[#dbeafe] text-[#2563eb]"
                }`}
              >
                {isGradeEntryLocked ? <Lock size={18} /> : <Unlock size={18} />}
              </span>
              <div>
                <strong className="block text-xs font-bold text-[#0f172a]">
                  Kunci Entri Nilai Asesmen Seluruh Guru (Finalisasi Rapor)
                </strong>
                <span className="text-[11px] text-[#475569]">
                  Saat terkunci, guru pengampu tidak dapat menambah atau mengubah nilai formatif, STS, maupun SAS.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsGradeEntryLocked(!isGradeEntryLocked)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] ${
                isGradeEntryLocked
                  ? "bg-[#e11d48] text-white hover:bg-[#be123c]"
                  : "bg-[#2563eb] text-white hover:bg-[#1d4ed8]"
              }`}
            >
              {isGradeEntryLocked ? "Buka Kunci Entri" : "Kunci Nilai Sekarang"}
            </button>
          </div>
        </div>

        {/* PANEL 2: PROFIL LEMBAGA PENDIDIKAN */}
        <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-7 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#d5dce6]">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#dbe8f5] text-[#0f172a]">
              <School size={17} />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#0f172a]">
                Profil Satuan Pendidikan & Data Kop Surat
              </h2>
              <span className="text-[11px] text-[#475569]">
                Informasi ini ditampilkan pada lembar pratinjau cetak rapor digital dan surat edaran.
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-[#0f172a]">Nama Satuan Pendidikan</label>
              <input
                type="text"
                value={schoolProfile.name}
                onChange={(e) => setSchoolProfile({ ...schoolProfile, name: e.target.value })}
                className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0f172a]">NPSN Resmi</label>
              <input
                type="text"
                value={schoolProfile.npsn}
                onChange={(e) => setSchoolProfile({ ...schoolProfile, npsn: e.target.value })}
                className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0f172a]">Akreditasi Sekolah</label>
              <input
                type="text"
                value={schoolProfile.akreditasi}
                onChange={(e) => setSchoolProfile({ ...schoolProfile, akreditasi: e.target.value })}
                className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0f172a]">Nama Kepala Sekolah</label>
              <input
                type="text"
                value={schoolProfile.headmaster}
                onChange={(e) => setSchoolProfile({ ...schoolProfile, headmaster: e.target.value })}
                className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0f172a]">NIP Kepala Sekolah</label>
              <input
                type="text"
                value={schoolProfile.nipHeadmaster}
                onChange={(e) => setSchoolProfile({ ...schoolProfile, nipHeadmaster: e.target.value })}
                className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0f172a]">Nomor Telepon Kantor</label>
              <input
                type="text"
                value={schoolProfile.phone}
                onChange={(e) => setSchoolProfile({ ...schoolProfile, phone: e.target.value })}
                className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0f172a]">Alamat Lengkap Instansi</label>
            <input
              type="text"
              value={schoolProfile.address}
              onChange={(e) => setSchoolProfile({ ...schoolProfile, address: e.target.value })}
              className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
              required
            />
          </div>
        </div>

        {/* BOTTOM SUBMIT BUTTON */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-6 py-2.5 text-xs font-bold text-white shadow-[3px_3px_7px_#c8cfd8] transition hover:bg-[#1d4ed8] disabled:opacity-50">
            <Save size={14} />
            {isSaving ? "Menyimpan..." : "Simpan Seluruh Pengaturan"}
          </button>
        </div>
      </form>
    </section>
  );
}
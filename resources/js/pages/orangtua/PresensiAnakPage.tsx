import { useState } from "react";
import { useForm } from "@inertiajs/react";
import { CheckCircle2, Plus, Send, X } from "lucide-react";

interface LeaveHistory {
  id: number | string;
  category: string;
  date?: string | null;
  dateRange?: string;
  reason: string;
  documentFile?: string;
  attachmentUrl?: string | null;
  status: string;
}

interface AttendanceStats {
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  totalSessions: number;
  rate: number;
}

interface StudentInfo {
  name: string;
  nisn?: string | null;
  rombel?: string | null;
}

interface PresensiAnakProps {
  studentInfo?: StudentInfo | null;
  attendanceStats?: AttendanceStats;
  dbLeaveRequests?: LeaveHistory[];
}

const emptyStats: AttendanceStats = {
  hadir: 0,
  izin: 0,
  sakit: 0,
  alpa: 0,
  totalSessions: 0,
  rate: 0,
};

export default function PresensiAnakPage({
  studentInfo,
  attendanceStats = emptyStats,
  dbLeaveRequests = [],
}: PresensiAnakProps = {}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState("");

  const { data, setData, post, processing, errors, reset } = useForm({
    category: "Sakit",
    date: new Date().toISOString().slice(0, 10),
    reason: "",
    attachment: null as File | null,
  });

  const handleSubmitLeave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    post("/orang-tua/izin", {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: () => {
        setModalOpen(false);
        setFeedback(
          "Permohonan izin berhasil diajukan dan sedang menunggu verifikasi wali kelas.",
        );
        reset();
        setTimeout(() => setFeedback(""), 4000);
      },
      onError: () => {
        setFeedback("Permohonan gagal dikirim. Periksa kembali data Anda.");
        setTimeout(() => setFeedback(""), 4000);
      },
    });
  };

  const stats = [
    {
      label: "Tingkat Kehadiran",
      value: `${attendanceStats.rate}%`,
      sub: "Akumulasi Semester",
      color: "text-[#2563eb]",
    },
    {
      label: "Hadir",
      value: attendanceStats.hadir,
      sub: "Sesi Tatap Muka",
      color: "text-[#0f172a]",
    },
    {
      label: "Izin",
      value: attendanceStats.izin,
      sub: "Dispensasi Disetujui",
      color: "text-[#475569]",
    },
    {
      label: "Sakit",
      value: attendanceStats.sakit,
      sub: "Surat Dokter",
      color: "text-[#d97706]",
    },
    {
      label: "Alpa",
      value: attendanceStats.alpa,
      sub: "Tanpa Keterangan",
      color: "text-[#ef4444]",
    },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
            {studentInfo?.name ?? "Data anak belum tersedia"}
            {studentInfo?.rombel ? ` • ${studentInfo.rombel}` : ""}
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
            Presensi & Pengajuan Izin
          </h1>
          <p className="mt-0.5 text-xs text-[#475569]">
            Riwayat kehadiran anak dan form permohonan surat izin/sakit
            terverifikasi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#2563eb] px-4 py-2 text-xs font-bold text-white shadow-[3px_3px_7px_#c8cfd8] transition hover:bg-[#1d4ed8] sm:self-auto"
        >
          <Plus size={14} />
          Ajukan Surat Izin / Sakit
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]"
          >
            <span className={`block text-[11px] font-bold ${item.color}`}>
              {item.label}
            </span>
            <strong className={`mt-1 block text-2xl font-black ${item.color}`}>
              {item.value}
            </strong>
            <span className="text-[10px] text-[#475569]">{item.sub}</span>
          </div>
        ))}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#dbeafe] px-4 py-3 text-xs font-semibold text-[#2563eb] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
          <CheckCircle2 size={16} />
          <span>{feedback}</span>
        </div>
      )}

      <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-7">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0f172a] pb-3 border-b border-[#d5dce6]">
          Riwayat Pengajuan Izin / Sakit
        </h2>

        <div className="mt-4 space-y-3">
          {dbLeaveRequests.length === 0 ? (
            <div className="rounded-2xl bg-[#e8ecf2] p-8 text-center shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
              <p className="text-xs font-bold text-[#0f172a]">
                Belum ada pengajuan izin
              </p>
              <p className="mt-1 text-[11px] text-[#64748b]">
                Pengajuan izin atau sakit akan tampil di sini.
              </p>
            </div>
          ) : (
            dbLeaveRequests.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl bg-[#e8ecf2] p-4 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] gap-2 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-xs font-bold text-[#0f172a]">
                      {item.category}
                    </strong>
                    <span className="text-[10px] text-[#64748b]">
                      • {item.dateRange ?? item.date}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                    {item.reason}
                  </p>
                  {item.attachmentUrl && (
                    <a
                      href={item.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block text-[11px] font-semibold text-[#2563eb] hover:underline"
                    >
                      {item.documentFile ?? "Lihat lampiran"}
                    </a>
                  )}
                </div>
                <span
                  className={`self-start rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase sm:self-auto ${
                    item.status === "Disetujui"
                      ? "bg-[#dbeafe] text-[#2563eb]"
                      : item.status === "Ditolak"
                        ? "bg-[#fadbd8] text-[#e11d48]"
                        : "bg-[#fef3c7] text-[#b45309]"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
          <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
              <h3 className="text-base font-extrabold text-[#0f172a]">
                Form Pengajuan Izin Siswa
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmitLeave} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#0f172a]">
                  Kategori Permohonan
                </label>
                <select
                  name="category"
                  value={data.category}
                  onChange={(e) => setData("category", e.target.value)}
                  className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                >
                  <option value="Sakit">Sakit</option>
                  <option value="Izin Dispensasi">Izin Dispensasi</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0f172a]">
                  Tanggal Ketidakhadiran
                </label>
                <input
                  type="date"
                  name="date"
                  value={data.date}
                  onChange={(e) => setData("date", e.target.value)}
                  className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2 text-xs font-bold text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                  required
                />
                {errors.date && (
                  <p className="mt-1 text-[11px] font-semibold text-[#e11d48]">
                    {errors.date}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0f172a]">
                  Alasan / Keterangan
                </label>
                <textarea
                  name="reason"
                  value={data.reason}
                  onChange={(e) => setData("reason", e.target.value)}
                  placeholder="Tuliskan keterangan detail sakit atau permohonan izin..."
                  rows={2}
                  className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                  required
                />
                {errors.reason && (
                  <p className="mt-1 text-[11px] font-semibold text-[#e11d48]">
                    {errors.reason}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0f172a]">
                  Lampiran Surat Bukti (Opsional)
                </label>
                <input
                  type="file"
                  name="attachment"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) =>
                    setData("attachment", e.target.files?.[0] ?? null)
                  }
                  className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2 text-xs text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] outline-none"
                />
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
                  disabled={processing}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send size={13} />
                  {processing ? "Mengirim..." : "Kirim Pengajuan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

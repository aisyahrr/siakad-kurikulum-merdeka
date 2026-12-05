import { useEffect, useState, useMemo } from "react";
import { router, usePage } from "@inertiajs/react";
import {
  Upload,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Trash2,
  Database,
} from "lucide-react";

type ImportTarget = "siswa" | "guru" | "rombel";

interface ParsedRowPreview {
  id: string;
  col1: string; // Nama
  col2: string; // NISN / NIP / Kode
  col3: string; // Rombel / Mapel / Tingkat
  col4: string; // Gender / Status / Wali
  isValid: boolean;
  errorNote?: string;
}

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current.trim());

  return values;
}

export default function ImportDataPage() {
  const page = usePage<{ flash?: { success?: string; error?: string } }>();
  const flash = page.props.flash;

  const [targetType, setTargetType] = useState<ImportTarget>("siswa");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedRowPreview[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState("");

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

  const targetConfigs: Record<
    ImportTarget,
    {
      label: string;
      templateName: string;
      columns: string[];
      sampleData: ParsedRowPreview[];
    }
  > = {
    siswa: {
      label: "Buku Induk Siswa",
      templateName: "template_import_siswa.csv",
      columns: [
        "Nama Lengkap",
        "NISN (10 Digit)",
        "Rombel Sasaran",
        "Jenis Kelamin (L/P)",
      ],
      sampleData: [
        {
          id: "1",
          col1: "Ahmad Rizky Pratama",
          col2: "0064928121",
          col3: "XII MIPA 1",
          col4: "L",
          isValid: true,
        },
        {
          id: "2",
          col2: "0064928122",
          col1: "Bella Safitri",
          col3: "XII MIPA 1",
          col4: "P",
          isValid: true,
        },
        {
          id: "3",
          col1: "Cahyo Utomo",
          col2: "006492",
          col3: "XII MIPA 1",
          col4: "L",
          isValid: false,
          errorNote: "NISN kurang dari 10 digit",
        },
        {
          id: "4",
          col1: "Dinda Kirana",
          col2: "0064928124",
          col3: "XII MIPA 1",
          col4: "P",
          isValid: true,
        },
      ],
    },
    guru: {
      label: "Data Pendidik (Guru)",
      templateName: "template_import_guru.csv",
      columns: [
        "Nama Lengkap & Gelar",
        "NIP (18 Digit)",
        "Mata Pelajaran Utama",
        "Status Kepegawaian",
      ],
      sampleData: [
        {
          id: "1",
          col1: "Rahmat Hidayat, M.Kom",
          col2: "198802142014031002",
          col3: "Informatika",
          col4: "PNS",
          isValid: true,
        },
        {
          id: "2",
          col1: "Nurul Aini, S.Pd",
          col2: "199205112020122005",
          col3: "Sosiologi",
          col4: "PPPK",
          isValid: true,
        },
      ],
    },
    rombel: {
      label: "Rombongan Belajar (Rombel)",
      templateName: "template_import_rombel.csv",
      columns: [
        "Nama Rombel",
        "Tingkat / Fase",
        "Jurusan / Peminatan",
        "Kapasitas Kursi",
      ],
      sampleData: [
        {
          id: "1",
          col1: "XII MIPA 2",
          col2: "Fase F (Kelas 12)",
          col3: "MIPA",
          col4: "36 Siswa",
          isValid: true,
        },
        {
          id: "2",
          col1: "XI IPS 2",
          col2: "Fase F (Kelas 11)",
          col3: "IPS",
          col4: "36 Siswa",
          isValid: true,
        },
      ],
    },
  };

  const currentConfig = targetConfigs[targetType];

  const validCount = useMemo(
    () => parsedRows.filter((r) => r.isValid).length,
    [parsedRows],
  );
  const invalidCount = useMemo(
    () => parsedRows.filter((r) => !r.isValid).length,
    [parsedRows],
  );

  const validateRow = (
    type: ImportTarget,
    col1: string,
    col2: string,
    col3: string,
    col4: string,
  ): string | null => {
    if (!col1) return "Nama wajib diisi";

    if (type === "siswa") {
      if (!/^\d{10}$/.test(col2)) return "NISN harus 10 digit angka";
      if (!col3) return "Rombel wajib diisi";
      if (!["L", "P"].includes(col4.toUpperCase())) return "Gender harus L atau P";
    }

    if (type === "guru") {
      if (!/^\d{8,20}$/.test(col2)) return "NIP harus berupa 8-20 digit angka";
      if (!col3) return "Mata pelajaran wajib diisi";
      if (!["PNS", "PPPK", "HONORER"].includes(col4.toUpperCase())) {
        return "Status harus PNS, PPPK, atau Honorer";
      }
    }

    if (type === "rombel") {
      if (!col2) return "Tingkat / fase wajib diisi";
      if (!col4) return "Kapasitas wajib diisi";
    }

    return null;
  };

  const handleFileUpload = async (file: File) => {
    setSelectedFile(file);
    setIsProcessing(true);

    try {
      const text = await file.text();
      const lines = text
        .replace(/\r\n/g, "\n")
        .split("\n")
        .filter((line) => line.trim() !== "");

      if (lines.length > 0 && /nama/i.test(parseCsvLine(lines[0])[0] ?? "")) {
        lines.shift();
      }

      const rows: ParsedRowPreview[] = lines.map((line, index) => {
        const [col1 = "", col2 = "", col3 = "", col4 = ""] = parseCsvLine(line);
        const error = validateRow(targetType, col1, col2, col3, col4);

        return {
          id: String(index + 1),
          col1,
          col2,
          col3,
          col4,
          isValid: error === null,
          errorNote: error ?? undefined,
        };
      });

      setParsedRows(rows);
      setFeedback(
        `Berkas "${file.name}" berhasil dibaca. ${rows.length} baris terdeteksi.`,
      );
    } catch {
      setParsedRows([]);
      setFeedback("Berkas gagal dibaca. Pastikan format CSV valid.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadTemplate = () => {
    const csvContent = `${currentConfig.columns.join(",")}\n`;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", currentConfig.templateName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCommitImport = () => {
    const validRows = parsedRows
      .filter((row) => row.isValid)
      .map((row) => ({
        col1: row.col1,
        col2: row.col2,
        col3: row.col3,
        col4: row.col4,
      }));

    if (validRows.length === 0) return;

    setIsProcessing(true);

    router.post(
      "/admin/import",
      { target: targetType, rows: validRows },
      {
        preserveScroll: true,
        onSuccess: () => {
          setParsedRows([]);
          setSelectedFile(null);
        },
        onFinish: () => setIsProcessing(false),
      },
    );
  };

  return (
    <section className="space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
            Database Pipeline • Integrasi Berkas Massal
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
            Bulk Import Data Akademik
          </h1>
          <p className="mt-0.5 text-xs text-[#475569]">
            Unggah dan sinkronkan data siswa, guru, serta rombel secara massal
            via format CSV atau Excel.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#0f172a] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] transition hover:text-[#0f172a] sm:self-auto"
        >
          <Download size={14} />
          Unduh Template {currentConfig.label}
        </button>
      </div>

      {/* TOP TARGET SELECTION CARDS */}
      <div className="grid gap-4 sm:grid-cols-3">
        {(["siswa", "guru", "rombel"] as ImportTarget[]).map((type) => {
          const cfg = targetConfigs[type];
          const isSelected = targetType === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => {
                setTargetType(type);
                setSelectedFile(null);
                setParsedRows([]);
              }}
              className={`rounded-2xl p-4 text-left transition-all ${
                isSelected
                  ? "bg-[#2563eb] text-white shadow-[4px_4px_10px_#c8cfd8]"
                  : "bg-[#e8ecf2] text-[#0f172a] shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] hover:-translate-y-0.5"
              }`}
            >
              <div className="flex items-center justify-between">
                <FileSpreadsheet
                  size={22}
                  className={isSelected ? "text-[#93c5fd]" : "text-[#0f172a]"}
                />
                <span
                  className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-[#dbe8f5] text-[#0f172a]"
                  }`}
                >
                  {type}
                </span>
              </div>
              <strong className="mt-3 block text-sm font-extrabold">
                {cfg.label}
              </strong>
              <span
                className={`text-[11px] ${isSelected ? "text-[#94a3b8]" : "text-[#64748b]"}`}
              >
                Format CSV / XLSX Terstruktur
              </span>
            </button>
          );
        })}
      </div>

      {/* FEEDBACK ALERT */}
      {feedback && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#dbeafe] px-4 py-3 text-xs font-semibold text-[#2563eb] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
          <CheckCircle2 size={16} />
          <span>{feedback}</span>
        </div>
      )}

      {/* DRAG & DROP FILE UPLOAD AREA */}
      <div className="rounded-[28px] bg-[#e8ecf2] p-6 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-8">
        <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#c8cfd8] bg-[#e8ecf2] p-8 text-center shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff] cursor-pointer transition hover:border-[#2563eb]">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff]">
            <Upload size={24} />
          </div>
          <strong className="mt-3 text-sm font-extrabold text-[#0f172a]">
            Pilih berkas CSV atau seret ke area ini
          </strong>
          <span className="mt-0.5 text-xs text-[#475569]">
            Target Impor: <b>{currentConfig.label}</b> (Maksimal 5MB per berkas)
          </span>

          <input
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                void handleFileUpload(e.target.files[0]);
              }
            }}
          />
        </label>

        {selectedFile && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#e8ecf2] p-3 shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]">
            <div className="flex min-w-0 items-center gap-2.5">
              <FileText size={18} className="shrink-0 text-[#2563eb]" />
              <div className="min-w-0">
                <strong className="block truncate text-xs font-bold text-[#0f172a]">
                  {selectedFile.name}
                </strong>
                <span className="text-[10px] text-[#475569]">
                  {(selectedFile.size / 1024).toFixed(1)} KB • Siap diproses
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null);
                setParsedRows([]);
              }}
              className="text-[#e11d48] hover:text-[#991b1b]"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>

      {/* PRATINJAU DATA HASIL PARSE */}
      {parsedRows.length > 0 && (
        <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-7 space-y-4">
          <div className="flex flex-col gap-2 pb-4 border-b border-[#d5dce6] sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#0f172a]">
                Pratinjau & Validasi Baris Data ({parsedRows.length} Baris
                Terdeteksi)
              </h2>
              <span className="text-[11px] text-[#475569]">
                Baris bertanda merah wajib diperbaiki di berkas sumber sebelum
                diimpor.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#dbeafe] px-2.5 py-0.5 text-[10px] font-bold text-[#2563eb]">
                {validCount} Siap Impor
              </span>
              {invalidCount > 0 && (
                <span className="rounded-full bg-[#fadbd8] px-2.5 py-0.5 text-[10px] font-bold text-[#e11d48]">
                  {invalidCount} Galat Validasi
                </span>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-[#d5dce6] text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">
                  <th className="py-2.5 px-3">{currentConfig.columns[0]}</th>
                  <th className="py-2.5 px-3">{currentConfig.columns[1]}</th>
                  <th className="py-2.5 px-2 text-center">
                    {currentConfig.columns[2]}
                  </th>
                  <th className="py-2.5 px-2 text-center">
                    {currentConfig.columns[3]}
                  </th>
                  <th className="py-2.5 px-3 text-center">Status Validasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d5dce6] text-xs">
                {parsedRows.map((row) => (
                  <tr
                    key={row.id}
                    className={`transition ${row.isValid ? "hover:bg-white/30" : "bg-[#fadbd8]/40"}`}
                  >
                    <td className="py-3 px-3 font-bold text-[#0f172a]">
                      {row.col1}
                    </td>
                    <td className="py-3 px-3 font-semibold text-[#0f172a]">
                      {row.col2}
                    </td>
                    <td className="py-3 px-2 text-center font-medium text-[#475569]">
                      {row.col3}
                    </td>
                    <td className="py-3 px-2 text-center font-medium text-[#475569]">
                      {row.col4}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {row.isValid ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#dbeafe] px-2 py-0.5 text-[10px] font-bold text-[#2563eb]">
                          <CheckCircle2 size={11} /> Valid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#fadbd8] px-2 py-0.5 text-[10px] font-bold text-[#e11d48]">
                          <AlertTriangle size={11} /> {row.errorNote}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* COMMIT ACTION BUTTONS */}
          <div className="flex flex-col gap-3 border-t border-[#d5dce6] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[11px] text-[#475569]">
              Hanya {validCount} baris valid yang akan dimasukkan ke database.
            </span>

            <button
              type="button"
              disabled={validCount === 0 || isProcessing}
              onClick={handleCommitImport}
              className="inline-flex items-center justify-center gap-1.5 self-start rounded-full bg-[#2563eb] px-6 py-2.5 text-xs font-bold text-white shadow-[3px_3px_7px_#c8cfd8] transition hover:bg-[#1d4ed8] disabled:opacity-50 sm:self-auto"
            >
              <Database size={14} />
              {isProcessing
                ? "Menyimpan ke Database..."
                : `Eksekusi Impor (${validCount} Baris)`}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

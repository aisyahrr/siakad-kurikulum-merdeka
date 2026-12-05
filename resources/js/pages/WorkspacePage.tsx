import { useMemo, useState } from "react";
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Download,
  FileText,
  Info,
  Search,
  Users,
  X,
} from "lucide-react";
import { Card } from "@/Components/ui/Card";
import { workspaceData, type WorkspaceRole } from "@/data/workspace";

type Props = {
  role: WorkspaceRole;
  title: string;
  eyebrow: string;
  description: string;
};
const button =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#2563eb] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1d4ed8]";
const softButton =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#e8ecf2] px-5 py-3 text-sm font-bold text-[#1e293b] shadow-[4px_4px_9px_#c8cfd8,-4px_-4px_9px_#fff]";

export function WorkspacePage({ role, title, eyebrow, description }: Props) {
  const data = workspaceData[role];
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(false);
  const filtered = useMemo(
    () =>
      data.records.filter((item) =>
        Object.values(item)
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [data.records, query],
  );
  const exportData = () => {
    const blob = new Blob(
      [filtered.map((item) => Object.values(item).join(",")).join("\n")],
      { type: "text/csv" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${role}-rekap.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0f172a]">
          {eyebrow}
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0f172a] md:text-4xl">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-base leading-relaxed text-[#475569]">
          {description}
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {data.stats.map(([label, value, note], index) => {
          const Icon = [Users, BarChart3, ClipboardCheck, BookOpen][index];
          return (
            <Card className="!mb-0" key={label}>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-[#dceafa] text-[#2563eb]">
                <Icon size={21} />
              </span>
              <p className="mt-5 text-sm text-[#475569]">{label}</p>
              <strong className="mt-1 block text-3xl text-[#0f172a]">
                {value}
              </strong>
              <small className="text-[#2563eb]">{note}</small>
            </Card>
          );
        })}
      </div>
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">
              Aktivitas dan ringkasan terbaru
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Data dummy siap diganti service API.
            </p>
          </div>
          <div className="flex gap-3">
            <div className="flex items-center gap-2 rounded-2xl bg-[#e8ecf2] px-4 py-3 shadow-inner">
              <Search size={17} />
              <input
                className="w-full bg-transparent outline-none"
                placeholder="Cari data..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <button
              className={button}
              type="button"
              onClick={() => setModal(true)}
            >
              <FileText size={16} />
              Tambah
            </button>
          </div>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="border-b border-[#e8ecf2] text-sm text-[#475569]">
                <th className="pb-3">Nama / Aktivitas</th>
                <th className="pb-3">Konteks</th>
                <th className="pb-3">Keterangan</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr
                  className="border-b border-[#e8ecf2] last:border-0"
                  key={item.name}
                >
                  <td className="py-4 pr-4 font-bold">{item.name}</td>
                  <td>{item.context}</td>
                  <td>{item.detail}</td>
                  <td className="font-bold text-[#0f172a]">{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <p className="py-8 text-center text-[#475569]">
              Data tidak ditemukan.
            </p>
          )}
        </div>
      </Card>
      <Card>
        <div className="flex flex-wrap gap-3">
          <button className={softButton} type="button" onClick={exportData}>
            <Download size={17} />
            Export CSV
          </button>
          <button
            className={softButton}
            type="button"
            onClick={() => window.print()}
          >
            <Info size={17} />
            Print / preview
          </button>
        </div>
      </Card>
      {modal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#2563eb]/35 p-4"
          onClick={() => setModal(false)}
        >
          <div
            className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-[27px] bg-[#e8ecf2] p-6 shadow-[12px_12px_24px_#c8cfd8,-12px_-12px_24px_#ffffff]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex justify-between">
              <h2 className="text-xl font-bold">Tambah data</h2>
              <button type="button" onClick={() => setModal(false)}>
                <X />
              </button>
            </div>
            <input
              className="mt-5 w-full rounded-2xl bg-[#e8ecf2] p-4 outline-none shadow-inner"
              placeholder="Nama aktivitas"
            />
            <button
              className={`${button} mt-5 w-full`}
              type="button"
              onClick={() => setModal(false)}
            >
              Simpan data dummy
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

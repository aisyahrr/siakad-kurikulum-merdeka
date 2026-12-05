import { useEffect } from "react";
import {
  BookOpen,
  BookOpenCheck,
  CheckSquare,
  ChevronRight,
  FileText,
  X,
} from "lucide-react";
import { Card } from "@/Components/ui/Card";
import type { Material, MaterialFilters as MaterialFilterState } from "@/Types/siswa/material.types";

export type MaterialItem = Material;

const inset =
  "rounded-2xl bg-[#e8ecf2] shadow-[inset_3px_3px_8px_#c8cfd8,inset_-3px_-3px_8px_#fff]";
const button =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-5 py-3 text-sm font-bold text-white shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff] transition-all hover:brightness-105 active:scale-[0.98]";

export function MaterialFilters({
  activeType,
  semester,
  subject,
  onTypeChange,
  onSemesterChange,
  onSubjectChange,
}: {
  activeType: MaterialFilterState["type"];
  semester: MaterialFilterState["semester"];
  subject: MaterialFilterState["subject"];
  onTypeChange: (value: MaterialFilterState["type"]) => void;
  onSemesterChange: (value: MaterialFilterState["semester"]) => void;
  onSubjectChange: (value: MaterialFilterState["subject"]) => void;
}) {
  const types: MaterialFilterState["type"][] = ["Semua Materi", "Modul", "Kuis", "Video", "Dokumen"];
  return (
    <div className="flex flex-wrap gap-3">
      {types.map((type) => (
        <button
          className={activeType === type ? button : `${inset} flex cursor-pointer items-center gap-2 px-5 py-3 text-sm font-bold text-[#1e293b]`}
          key={type}
          onClick={() => onTypeChange(type)}
          type="button"
        >
          {type === "Semua Materi" ? <BookOpenCheck size={15} /> : <FileText size={15} />}
          {type}
        </button>
      ))}
      <select className={`${inset} ml-auto cursor-pointer px-5 py-3 text-sm font-bold text-[#1e293b] outline-none`} value={semester} onChange={(event) => onSemesterChange(event.target.value as MaterialFilterState["semester"])}>
        <option>Semester Ganjil</option>
        <option>Semester Genap</option>
      </select>
      <select className={`${inset} cursor-pointer px-5 py-3 text-sm font-bold text-[#1e293b] outline-none`} value={subject} onChange={(event) => onSubjectChange(event.target.value as MaterialFilterState["subject"])}>
        <option>Semua Mata Pelajaran</option>
        <option>MIPA / Peminatan</option>
        <option>Bahasa</option>
        <option>Sosial</option>
      </select>
    </div>
  );
}

export function MaterialCard({ item, onOpen }: { item: MaterialItem; onOpen: (item: MaterialItem, mode: "detail" | "menu") => void }) {
  const { Icon } = item;
  return (
    <Card>
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#dceafa] text-[#2563eb]"><Icon size={21} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex justify-between gap-2"><h3 className="truncate font-bold">{item.subject}</h3><button aria-label={`Menu ${item.subject}`} className="text-xl leading-none" onClick={() => onOpen(item, "menu")} type="button">⋮</button></div>
          <p className="truncate text-xs text-[#475569]">{item.teacher}</p>
        </div>
      </div>
      <div className="mt-5 h-1.5 rounded-full bg-[#e8ecf2]"><div className="h-full w-[78%] rounded-full bg-[#2563eb]" /></div>
      <div className="mt-3 flex justify-between text-xs font-bold text-[#1e293b]"><span><BookOpen size={13} className="mr-1 inline" />{item.modules}</span><span><CheckSquare size={13} className="mr-1 inline" />{item.quizzes}</span><span>{item.progress}</span></div>
      <button className={`${button} mt-3 w-full py-2.5 text-xs`} onClick={() => onOpen(item, "detail")} type="button">Lihat Materi <ChevronRight size={15} /></button>
    </Card>
  );
}

export function MaterialModal({ item, mode, onClose }: { item: MaterialItem | null; mode: "detail" | "menu" | null; onClose: () => void }) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [item, onClose]);
  if (!item || !mode) return null;
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#2563eb]/35 p-4" onClick={onClose}>
    <div className="w-full max-w-lg rounded-[27px] bg-[#e8ecf2] p-6 shadow-[12px_12px_24px_#c8cfd8,-12px_-12px_24px_#ffffff]" onClick={(event) => event.stopPropagation()}>
      <div className="flex items-start justify-between"><div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-full bg-[#dceafa] text-[#2563eb]"><item.Icon size={22} /></span><div><p className="text-xs font-bold uppercase tracking-wider text-[#475569]">{mode === "detail" ? "Detail Materi" : "Menu Materi"}</p><h2 className="text-xl font-bold">{item.subject}</h2></div></div><button aria-label="Tutup modal" onClick={onClose} type="button"><X /></button></div>
      {mode === "detail" ? <><p className="mt-5 text-sm leading-relaxed text-[#475569]">Materi pembelajaran dari {item.teacher}. Tersedia {item.modules.toLowerCase()} dan {item.quizzes.toLowerCase()} untuk semester aktif.</p><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-[#e8ecf2] p-4"><b className="block text-lg">{item.modules}</b><span className="text-xs text-[#475569]">Materi tersedia</span></div><div className="rounded-2xl bg-[#e8ecf2] p-4"><b className="block text-lg">{item.quizzes}</b><span className="text-xs text-[#475569]">Evaluasi</span></div></div><button className={`${button} mt-5 w-full`} onClick={onClose} type="button">Mulai Belajar <ChevronRight size={16} /></button></> : <div className="mt-5 grid gap-3"><button className={`${inset} flex items-center gap-3 p-4 text-left font-bold`} onClick={() => onClose()} type="button"><BookOpen size={18} /> Buka modul pembelajaran</button><button className={`${inset} flex items-center gap-3 p-4 text-left font-bold`} onClick={() => onClose()} type="button"><CheckSquare size={18} /> Kerjakan kuis</button><button className={`${inset} flex items-center gap-3 p-4 text-left font-bold`} onClick={() => onClose()} type="button"><FileText size={18} /> Unduh dokumen</button></div>}
    </div>
  </div>;
}

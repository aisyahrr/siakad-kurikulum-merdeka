import type { ReactNode } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header({
  title,
  description,
  action,
  onAction,
}: {
  title: string;
  description: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563eb]">
          PORTAL GURU
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0f172a] md:text-4xl">
          {title}
        </h1>
        <p className="mt-1 text-[#475569]">{description}</p>
      </div>
      {action && (
        <Button icon={<Plus size={16} />} onClick={onAction} type="button">
          {action}
        </Button>
      )}
    </div>
  );
}
export function Modal({
  title,
  description,
  children,
  onClose,
}: {
  title: string;
  description: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#2563eb]/35 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[27px] bg-[#e8ecf2] p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563eb]">
              PORTAL GURU
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#0f172a]">{title}</h2>
            <p className="mt-1 text-sm text-[#475569]">{description}</p>
          </div>
          <button
            className="grid h-9 w-9 place-items-center rounded-xl bg-[#e8ecf2] text-[#475569] shadow-[4px_4px_8px_#c8cfd8,-4px_-4px_8px_#ffffff] transition-all hover:text-[#2563eb] active:shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]"
            onClick={onClose}
            type="button"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
export const field =
  "mt-1 w-full rounded-2xl bg-[#e8ecf2] p-3 text-sm text-[#0f172a] outline-none shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff] transition-all focus:shadow-[inset_5px_5px_10px_#c8cfd8,inset_-5px_-5px_10px_#ffffff] focus:ring-2 focus:ring-[#2563eb]/30";
export function ModalActions({
  onClose,
  label = "Simpan",
}: {
  onClose: () => void;
  label?: string;
}) {
  return (
    <div className="mt-6 flex justify-end gap-3">
      <Button onClick={onClose} type="button" variant="secondary">
        Batal
      </Button>
      <Button type="submit">{label}</Button>
    </div>
  );
}

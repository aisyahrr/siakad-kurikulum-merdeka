import type { ReactNode } from "react";
import { useState } from "react";
import { Sidebar } from "@/components/navigation/Sidebar";
import { Header } from "@/components/navigation/Header";
import { ToasterListener } from "@/components/toaster-listener";

export function AuthLayout({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="h-dvh overflow-hidden bg-[#e8ecf2] font-sans text-[#0f172a]">
      <ToasterListener />
      {/* SIDEBAR TETAP */}
      <Sidebar
        isOpen={open}
        onClose={() => setOpen(false)}
      />

      {/* MAIN CONTAINER (Diberi padding kiri seukuran lebar Sidebar di desktop) */}
      <div className="flex h-dvh min-w-0 flex-col transition-all duration-300 md:pl-[235px]">
        {/* HEADER TETAP */}
        <div className="z-30 shrink-0">
          <Header
            onOpenSidebar={() => setOpen(true)}
          />
        </div>

        {/* KONTEN SAJA YANG SCROLL */}
        <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
          <div className="mx-auto w-full max-w-[1600px] px-4 pt-2 pb-16 sm:px-6 md:px-8 xl:px-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
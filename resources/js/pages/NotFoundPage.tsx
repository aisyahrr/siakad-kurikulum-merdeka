import { Link } from "@inertiajs/react";
import { Compass, Home } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#e8ecf2] p-4 text-[#0f172a]">
      <div className="w-full max-w-md rounded-[28px] bg-[#e8ecf2] p-8 text-center shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff]">
        <div className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
          <Compass size={40} className="animate-spin-slow" />
        </div>
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#2563eb]">
          Error 404
        </span>
        <h1 className="mt-1 text-2xl font-black text-[#0f172a]">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 text-xs text-[#475569] leading-relaxed">
          Maaf, halaman yang Anda cari tidak tersedia, telah dipindahkan, atau Anda tidak memiliki akses ke alamat tersebut.
        </p>

        <div className="mt-6">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-full bg-[#2563eb] px-6 py-2.5 text-xs font-bold text-white shadow-[3px_3px_7px_#c8cfd8] transition hover:bg-[#1d4ed8]"
          >
            <Home size={14} />
            Kembali ke Halaman Utama
          </Link>
        </div>
      </div>
    </div>
  );
}

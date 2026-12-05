import { Head } from "@inertiajs/react";
import {
    BookOpen,
    Search,
    Download,
    FileText,
    Library,
    BookMarked,
} from "lucide-react";
import { useMemo, useState } from "react";

interface Book {
    id: number;
    title: string;
    author: string;
    category: string;
    file_path: string;
}

interface LibraryProps {
    books?: {
        data: Book[];
        current_page: number;
        last_page: number;
        total: number;
    };
}

export default function LibraryPage({ books }: LibraryProps) {
    const [search, setSearch] = useState("");

    const allBooks = books?.data ?? [];

    const filteredBooks = useMemo(() => {
        const keyword = search.toLowerCase().trim();

        if (!keyword) return allBooks;

        return allBooks.filter((book) =>
            [book.title, book.author, book.category].some((value) =>
                value?.toLowerCase().includes(keyword),
            ),
        );
    }, [allBooks, search]);

    return (
        <>
            <Head title="Perpustakaan Digital - Siswa" />

            <div className="min-h-screen bg-[#e8ecf2]">
                <div className=" mx-auto p-5 md:p-8 space-y-6">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                        <div>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#475569] mb-3">
                                <Library className="w-4 h-4" />
                                Student Library
                            </div>

                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0f172a]">
                                Perpustakaan Digital
                            </h1>

                            <p className="text-sm text-[#475569] mt-2 max-w-xl">
                                Temukan buku referensi, e-book, dan materi
                                literasi untuk mendukung perjalanan belajarmu.
                            </p>
                        </div>

                        {/* Total Collection */}
                        <div className="flex items-center gap-4 rounded-[24px] p-4 bg-[#e8ecf2] shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]">
                            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-[#e8ecf2] shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#fff]">
                                <BookOpen className="w-6 h-6 text-[#2563eb]" />
                            </div>

                            <div>
                                <p className="text-xs text-[#475569]">
                                    Total Koleksi
                                </p>
                                <p className="text-xl font-bold text-[#0f172a]">
                                    {books?.total ?? allBooks.length} Buku
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="rounded-[28px] p-5 md:p-6 bg-[#e8ecf2] shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                            <div>
                                <h2 className="font-bold text-[#0f172a]">
                                    Jelajahi Koleksi
                                </h2>

                                <p className="text-xs text-[#475569] mt-1">
                                    Temukan buku berdasarkan judul, penulis,
                                    atau kategori.
                                </p>
                            </div>

                            <div className="relative w-full md:w-80">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#475569]" />

                                <input
                                    type="text"
                                    placeholder="Cari buku atau pengarang..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full h-12 pl-11 pr-4 rounded-full bg-[#e8ecf2] text-xs text-[#0f172a] placeholder:text-[#94a3b8] border-none outline-none shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff] focus:ring-2 focus:ring-[#2563eb]/20"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Collection */}
                    <div className="space-y-5">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-bold text-[#0f172a]">
                                    Koleksi Buku
                                </h2>

                                <p className="text-xs text-[#475569] mt-1">
                                    Menampilkan {filteredBooks.length} buku
                                </p>
                            </div>

                            <span className="text-xs font-semibold text-[#2563eb] bg-[#e8ecf2] px-4 py-2 rounded-full shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff]">
                                E-Book Library
                            </span>
                        </div>

                        {filteredBooks.length === 0 ? (
                            /* Empty State */
                            <div className="rounded-[28px] bg-[#e8ecf2] p-10 text-center shadow-[inset_4px_4px_10px_#c8cfd8,inset_-4px_-4px_10px_#fff]">
                                <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#e8ecf2] shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#fff]">
                                    <BookOpen className="w-7 h-7 text-[#94a3b8]" />
                                </div>

                                <h3 className="mt-4 text-sm font-bold text-[#0f172a]">
                                    {search
                                        ? "Buku tidak ditemukan"
                                        : "Belum ada buku tersedia"}
                                </h3>

                                <p className="text-xs text-[#475569] mt-2">
                                    {search
                                        ? "Coba kata kunci pencarian lainnya."
                                        : "Koleksi buku digital akan ditampilkan di sini."}
                                </p>

                                {search && (
                                    <button
                                        onClick={() => setSearch("")}
                                        className="mt-5 rounded-full px-4 py-2 text-xs font-bold text-[#2563eb] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] hover:shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff] transition"
                                    >
                                        Hapus pencarian
                                    </button>
                                )}
                            </div>
                        ) : (
                            /* Book Cards */
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                                {filteredBooks.map((book) => (
                                    <article
                                        key={book.id}
                                        className="group flex min-w-0 flex-col justify-between rounded-[28px] bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] hover:-translate-y-1 transition-all duration-300"
                                    >
                                        <div>
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                                                    <BookMarked size={21} />
                                                </div>

                                                <span className="max-w-[145px] truncate rounded-full bg-[#e8ecf2] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#2563eb] shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#fff]">
                                                    {book.category}
                                                </span>
                                            </div>

                                            <h3 className="mt-4 text-base font-bold leading-snug text-[#0f172a] line-clamp-2">
                                                {book.title}
                                            </h3>

                                            <p className="mt-2 text-xs text-[#475569]">
                                                Penulis: {book.author}
                                            </p>
                                        </div>

                                        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#e8ecf2] pt-4">
                                            <div className="flex items-center gap-2 text-xs text-[#475569]">
                                                <FileText size={15} />
                                                PDF Document
                                            </div>

                                            <a
                                                href={book.file_path}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 rounded-full bg-[#e8ecf2] px-4 py-2.5 text-[11px] font-bold text-[#2563eb] shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] hover:shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff] transition-all"
                                            >
                                                <Download size={14} />
                                                Unduh
                                            </a>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

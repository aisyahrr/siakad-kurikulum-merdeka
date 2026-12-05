import { Link, usePage, router } from "@inertiajs/react";
import { GraduationCap, LogOut, X, House } from "lucide-react";
import { toast } from "sonner";

import { roleIcons, roleNavigation } from "@/constants/roleNavigation";
import type { SharedData } from "@/types";

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;
    const roles = auth?.roles ?? [];
    const role = roles[0];
    const { url } = usePage();

    if (!user) {
        return null;
    }

    const navigation = roleNavigation[role] ?? [];

    const isActive = (href: string) => {
        const currentPath = url.split("?")[0];

        return (
            currentPath === href ||
            (href !== `/${role}` && currentPath.startsWith(`${href}/`))
        );
    };

    return (
        <>
            <aside
                className={`fixed top-0 left-0 z-50 flex h-[100dvh] w-[min(82vw,235px)] flex-col rounded-r-[28px] bg-[#e8ecf2] px-4 py-6 font-sans shadow-[8px_0_24px_#c8cfd8] transition-transform duration-300 max-md:-translate-x-full ${
                    isOpen ? "max-md:translate-x-0" : ""
                }`}
            >
                {/* HEADER / LOGO */}
                <div className="flex items-center justify-between px-1.5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#2563eb] text-white shadow-[4px_4px_10px_#c8cfd8,-4px_-4px_10px_#ffffff]">
                            <GraduationCap size={21} strokeWidth={2.3} />
                        </div>

                        <div>
                            <span className="block text-base leading-none font-extrabold tracking-tight text-[#0f172a]">
                                SIAKAD
                            </span>
                            <span className="mt-1 block text-[10px] font-semibold tracking-wider text-[#64748b] uppercase">
                                Academic Portal
                            </span>
                        </div>
                    </div>

                    {/* MOBILE CLOSE BUTTON */}
                    <button
                        type="button"
                        aria-label="Tutup sidebar"
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#e8ecf2] text-[#475569] shadow-[4px_4px_8px_#c8cfd8,-4px_-4px_8px_#ffffff] transition-all hover:text-[#2563eb] active:shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff] md:hidden"
                        onClick={onClose}
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* DIVIDER */}
                <div className="my-5 h-[1px] bg-[#d5dce6]" />

                {/* NAVIGATION */}
                <nav className="scrollbar-hide flex min-h-0 w-full flex-1 flex-col gap-2 overflow-y-auto px-1 py-1">
                    {navigation.map((item) => {
                        const IconComponent = roleIcons[item.icon] ?? House;
                        const active = isActive(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onClose}
                                className={`group flex items-center gap-3.5 rounded-2xl px-3.5 py-3 text-xs font-bold transition-all duration-200 ${
                                    active
                                        ? "bg-[#e8ecf2] text-[#2563eb] shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff]"
                                        : "text-[#475569] hover:text-[#0f172a] hover:shadow-[4px_4px_8px_#c8cfd8,-4px_-4px_8px_#ffffff]"
                                }`}
                            >
                                <IconComponent
                                    size={18}
                                    strokeWidth={active ? 2.3 : 1.9}
                                    className={`shrink-0 transition-colors ${
                                        active
                                            ? "text-[#2563eb]"
                                            : "text-[#64748b] group-hover:text-[#2563eb]"
                                    }`}
                                />

                                <span className="truncate tracking-wide">
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>

                {/* BOTTOM ACTIONS */}
                <div className="mt-auto pt-4">
                    <div className="mb-3 h-[1px] bg-[#d5dce6]" />

                    <button
                        type="button"
                        title="Keluar"
                        className="group flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-[#e8ecf2] px-4 py-3 text-xs font-bold text-rose-600 shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff] transition-all hover:bg-rose-50/40 active:shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff]"
                        onClick={() => {
                            toast.info("Keluar dari aplikasi SIAKAD?", {
                                action: {
                                    label: "Ya, Logout",
                                    onClick: () => router.post("/logout"),
                                },
                            });
                        }}
                    >
                        <LogOut
                            size={17}
                            strokeWidth={2.1}
                            className="shrink-0 transition-transform group-hover:-translate-x-0.5"
                        />

                        <span className="tracking-wide">Logout</span>
                    </button>
                </div>
            </aside>

            {/* MOBILE BACKDROP */}
            {isOpen && (
                <button
                    type="button"
                    aria-label="Tutup sidebar"
                    className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-[2px] md:hidden"
                    onClick={onClose}
                />
            )}
        </>
    );
}

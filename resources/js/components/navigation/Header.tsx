import {
    Bell,
    ChevronDown,
    ChevronUp,
    LogOut,
    Menu,
    Settings,
    ShieldCheck,
    Palette,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link, router, usePage } from "@inertiajs/react";
import { roleLabels } from "../../constants/roleNavigation";
import type { SharedData } from "@/types";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
    onOpenSidebar: () => void;
}

export function Header({ onOpenSidebar }: HeaderProps) {
    const { auth } = usePage<SharedData>().props;
    const [isOpen, setIsOpen] = useState(false);
    const user = auth?.user;

    if (!user) {
        return null;
    }

    // Ambil dari auth.roles[0] (Laravel Inertia), fallback ke user.role jika ada
    const roles = auth?.roles ?? [];
    const role = roles[0] ?? (user as { role?: string }).role ?? "siswa";
    const portalLabel =
        roleLabels[role as keyof typeof roleLabels] ?? roleLabels.siswa;

    const getRoleSubLabel = () => {
        switch (role) {
            case "guru":
                return "Guru Pengampu";
            case "wali-kelas":
                return "Wali Kelas";
            case "admin":
                return "Administrator Sistem";
            case "orangtua":
                return "Orang Tua / Wali";
            case "siswa":
                return "Siswa";
            default:
                return role;
        }
    };

    return (
        <header className="flex h-[72px] items-center justify-between gap-3 bg-[#e8ecf2] px-4 font-sans sm:px-6 md:h-[84px] md:px-8 xl:px-10">
            {/* MOBILE MENU TOGGLE */}
            <button
                type="button"
                aria-label="Buka sidebar"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#e8ecf2] text-[#334155] shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff] transition-all hover:text-[#2563eb] active:shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff] md:hidden"
                onClick={onOpenSidebar}
            >
                <Menu size={20} />
            </button>

            {/* BREADCRUMB (Neumorphic Pill) */}
            <div className="hidden items-center rounded-2xl bg-[#e8ecf2] px-4 py-2 text-xs font-semibold text-[#64748b] shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff] md:flex">
                <span>SIAKAD</span>
                <span className="mx-2.5 text-[#94a3b8]">/</span>
                <span className="font-bold text-[#2563eb]">{portalLabel}</span>
            </div>

            {/* RIGHT CONTROLS */}
            <div className="ml-auto flex min-w-0 items-center gap-3 sm:gap-4">
                {/* NOTIFIKASI */}
                <button
                    type="button"
                    aria-label="Notifikasi"
                    className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#e8ecf2] text-[#475569] shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff] transition-all hover:text-[#2563eb] active:shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff] md:h-11 md:w-11"
                >
                    <Bell size={18} strokeWidth={2} />
                    <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[#e8ecf2]" />
                </button>

                {/* USER CHIP */}
                <DropdownMenu onOpenChange={setIsOpen}>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            className={`flex items-center gap-3 rounded-2xl bg-[#e8ecf2] p-1.5 pr-2 outline-none transition-all md:pr-3.5 ${
                                isOpen
                                    ? "shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff]"
                                    : "shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff] hover:shadow-[6px_6px_12px_#c8cfd8,-6px_-6px_12px_#ffffff] active:shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff]"
                            }`}
                        >
                            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#3b82f6] to-[#2563eb] text-xs font-extrabold text-white shadow-[2px_2px_6px_#c8cfd8] md:h-9 md:w-9 md:text-sm">
                                {user.name?.[0]?.toUpperCase() ?? "U"}
                            </div>

                            <div className="hidden text-left md:block">
                                <p className="text-xs leading-tight font-extrabold text-[#0f172a]">
                                    {user.name}
                                </p>
                                <p className="mt-0.5 text-[11px] font-medium text-[#64748b]">
                                    {getRoleSubLabel()}
                                </p>
                            </div>

                            <div className="hidden text-[#64748b] md:block">
                                {isOpen ? (
                                    <ChevronUp size={15} />
                                ) : (
                                    <ChevronDown size={15} />
                                )}
                            </div>
                        </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="end"
                        sideOffset={10}
                        className="w-60 rounded-3xl border-none bg-[#e8ecf2] p-2 shadow-[12px_12px_24px_#c8cfd8,-12px_-12px_24px_#ffffff]"
                    >
                        <DropdownMenuLabel className="rounded-2xl bg-[#e8ecf2] px-3 py-2.5 shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]">
                            <p className="text-xs font-extrabold text-[#0f172a]">
                                {user.name}
                            </p>
                            <p className="truncate text-[11px] font-normal text-[#64748b]">
                                {user.email}
                            </p>
                        </DropdownMenuLabel>

                        <div className="my-2 h-[1px] bg-[#d5dce6]" />

                        <DropdownMenuItem asChild>
                            <Link
                                href="/settings/profile"
                                className="flex cursor-pointer items-center rounded-xl px-3 py-2 text-xs font-semibold text-[#334155] transition-all focus:bg-[#e8ecf2] focus:text-[#2563eb] focus:shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]"
                            >
                                <Settings className="mr-2.5 h-4 w-4 text-[#64748b]" />
                                Profile
                            </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild>
                            <Link
                                href="/settings/security"
                                className="mt-1 flex cursor-pointer items-center rounded-xl px-3 py-2 text-xs font-semibold text-[#334155] transition-all focus:bg-[#e8ecf2] focus:text-[#2563eb] focus:shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]"
                            >
                                <ShieldCheck className="mr-2.5 h-4 w-4 text-[#64748b]" />
                                Security
                            </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild>
                            <Link
                                href="/settings/appearance"
                                className="mt-1 flex cursor-pointer items-center rounded-xl px-3 py-2 text-xs font-semibold text-[#334155] transition-all focus:bg-[#e8ecf2] focus:text-[#2563eb] focus:shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]"
                            >
                                <Palette className="mr-2.5 h-4 w-4 text-[#64748b]" />
                                Appearance
                            </Link>
                        </DropdownMenuItem>

                        <div className="my-2 h-[1px] bg-[#d5dce6]" />

                        <DropdownMenuItem
                            className="flex cursor-pointer items-center rounded-xl px-3 py-2 text-xs font-bold text-rose-600 transition-all focus:bg-[#e8ecf2] focus:text-rose-600 focus:shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]"
                            onSelect={() => {
                                toast.info("Keluar dari aplikasi SIAKAD?", {
                                    action: {
                                        label: "Ya, Logout",
                                        onClick: () => router.post("/logout"),
                                    },
                                });
                            }}
                        >
                            <LogOut className="mr-2.5 h-4 w-4" />
                            Logout
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}

import { useEffect, useState } from "react";
import { Link, router, useForm, usePage } from "@inertiajs/react";
import {
    UserPlus,
    Search,
    KeyRound,
    CheckCircle2,
    X,
    UserCheck,
    UserX,
    Plus,
    Trash2,
    Pencil,
} from "lucide-react";

type UserRole = "siswa" | "guru" | "wali-kelas" | "orangtua" | "admin";

interface UserAccount {
    id: string;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    identifier: string;
    isActive: boolean;
    lastLogin: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface ManajemenPenggunaProps {
    users?: {
        data: UserAccount[];
        links: PaginationLink[];
        total: number;
    };
    filters?: { search?: string | null; role?: string | null };
    summary?: {
        total: number;
        students: number;
        teachers: number;
        active: number;
    };
}

export default function ManajemenPenggunaPage({
    users,
    filters,
    summary,
}: ManajemenPenggunaProps = {}) {
    const page = usePage<{ flash?: { success?: string; error?: string } }>();
    const flash = page.props.flash;

    const rows = users?.data ?? [];
    const stats = summary ?? {
        total: users?.total ?? 0,
        students: 0,
        teachers: 0,
        active: 0,
    };

    const [searchQuery, setSearchQuery] = useState(filters?.search ?? "");
    const [roleFilter, setRoleFilter] = useState<string>(
        filters?.role ?? "Semua",
    );
    const [modalCreate, setModalCreate] = useState(false);
    const [selectedUserForReset, setSelectedUserForReset] =
        useState<UserAccount | null>(null);
    const [feedback, setFeedback] = useState("");
    const [selectedUserForEdit, setSelectedUserForEdit] =
        useState<UserAccount | null>(null);

    const createForm = useForm({
        name: "",
        email: "",
        password: "",
        role: "siswa" as UserRole,
    });

    const editForm = useForm({
        name: "",
        email: "",
    });

    const resetForm = useForm({
        password: "",
        password_confirmation: "",
    });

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

    const roles = ["Semua", "siswa", "guru", "wali-kelas", "orangtua", "admin"];

    const applyFilters = (search: string, role: string) => {
        router.get(
            "/admin/pengguna",
            {
                search: search || undefined,
                role: role === "Semua" ? undefined : role,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const handleOpenResetModal = (user: UserAccount) => {
        setSelectedUserForReset(user);
        resetForm.reset();
        resetForm.clearErrors();
    };

    const handleSubmitResetPassword = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUserForReset) return;

        resetForm.put(
            `/admin/pengguna/${selectedUserForReset.id}/reset-password`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedUserForReset(null);
                    resetForm.reset();
                },
            },
        );
    };

    const handleCreateUser = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        createForm.post("/admin/pengguna", {
            preserveScroll: true,
            onSuccess: () => {
                setModalCreate(false);
                createForm.reset();
            },
        });
    };
    const handleOpenEditModal = (user: UserAccount) => {
        setSelectedUserForEdit(user);

        editForm.setData({
            name: user.name,
            email: user.email,
        });

        editForm.clearErrors();
    };

    const handleSubmitEdit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!selectedUserForEdit) return;

        editForm.put(`/admin/pengguna/${selectedUserForEdit.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setSelectedUserForEdit(null);
                editForm.reset();
            },
        });
    };

    const handleToggleStatus = (user: UserAccount) => {
        router.patch(
            `/admin/pengguna/${user.id}/toggle-status`,
            {},
            { preserveScroll: true },
        );
    };

    const handleDeleteUser = (user: UserAccount) => {
        if (
            !window.confirm(
                `Hapus akun ${user.name}? Tindakan ini tidak dapat dibatalkan.`,
            )
        ) {
            return;
        }

        router.delete(`/admin/pengguna/${user.id}`, { preserveScroll: true });
    };

    return (
        <section className="space-y-6">
            {/* HEADER SECTION */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        Otoritas Pengguna • Multi-Aktor SIAKAD
                    </span>
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
                        Manajemen Pengguna & Kredensial
                    </h1>
                    <p className="mt-0.5 text-xs text-[#475569]">
                        Kelola hak akses, status keaktifan akun, dan kredensial
                        seluruh aktor dalam sistem.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setModalCreate(true)}
                    className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#2563eb] px-4 py-2 text-xs font-bold text-white shadow-[3px_3px_7px_#c8cfd8] transition hover:bg-[#1d4ed8] sm:self-auto"
                >
                    <UserPlus size={14} />
                    Tambah Pengguna Baru
                </button>
            </div>

            {/* TOP SUMMARY ARRAY METRICS */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    {
                        label: "Total Seluruh Akun",
                        value: stats.total,
                        sub: "Terdaftar di Sistem",
                        colorText: "text-[#0f172a]",
                    },
                    {
                        label: "Akun Siswa",
                        value: stats.students,
                        sub: "Peserta Didik Aktif",
                        colorText: "text-[#0f172a]",
                    },
                    {
                        label: "Guru & Wali Kelas",
                        value: stats.teachers,
                        sub: "Tenaga Pengajar",
                        colorText: "text-[#2563eb]",
                    },
                    {
                        label: "Akun Status Aktif",
                        value: stats.active,
                        sub: "Dapat Mengakses Portal",
                        colorText: "text-[#2563eb]",
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-2xl bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]"
                    >
                        <span
                            className={`block text-[11px] font-bold ${item.colorText}`}
                        >
                            {item.label}
                        </span>
                        <strong
                            className={`mt-1 block text-2xl font-black ${item.colorText}`}
                        >
                            {item.value}
                        </strong>
                        <span className="text-[10px] text-[#64748b]">
                            {item.sub}
                        </span>
                    </div>
                ))}
            </div>

            {/* FEEDBACK ALERT */}
            {feedback && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#dbeafe] px-4 py-3 text-xs font-semibold text-[#2563eb] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]">
                    <CheckCircle2 size={16} />
                    <span>{feedback}</span>
                </div>
            )}

            {/* FILTER & SEARCH BAR */}
            <div className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-1 items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2.5 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                        <Search size={16} className="text-[#475569]" />
                        <input
                            type="text"
                            placeholder="Cari berdasarkan nama, username, email, atau NIP/NISN... (Enter)"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    applyFilters(searchQuery, roleFilter);
                                }
                            }}
                            className="w-full bg-transparent text-xs text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
                        />
                    </div>
                </div>

                {/* ROLE FILTER PILLS */}
                <div className="flex flex-wrap items-center gap-1.5">
                    {roles.map((r) => (
                        <button
                            key={r}
                            type="button"
                            onClick={() => {
                                setRoleFilter(r);
                                applyFilters(searchQuery, r);
                            }}
                            className={`rounded-full px-3.5 py-1 text-[11px] font-bold capitalize transition ${
                                roleFilter === r
                                    ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                    : "bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] hover:text-[#0f172a]"
                            }`}
                        >
                            {r === "wali-kelas"
                                ? "Wali Kelas"
                                : r === "orangtua"
                                  ? "Orang Tua"
                                  : r}
                        </button>
                    ))}
                </div>
            </div>

            {/* TABLE CONTAINER */}
            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff] sm:p-7">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left">
                        <thead>
                            <tr className="border-b border-[#d5dce6] text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">
                                <th className="py-3 px-3">Nama & Identitas</th>
                                <th className="py-3 px-3">Username & Email</th>
                                <th className="py-3 px-2 text-center">
                                    Peran (Role)
                                </th>
                                <th className="py-3 px-2 text-center">
                                    Status
                                </th>
                                <th className="py-3 px-2 text-center">
                                    Aktivitas Terakhir
                                </th>
                                <th className="py-3 px-3 text-center">
                                    Aksi Cepat
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#d5dce6] text-xs">
                            {rows.map((u) => (
                                <tr
                                    key={u.id}
                                    className="transition hover:bg-white/30"
                                >
                                    {/* NAMA & NISN/NIP */}
                                    <td className="py-3.5 px-3">
                                        <strong className="block font-bold text-[#0f172a]">
                                            {u.name}
                                        </strong>
                                        <span className="text-[10px] text-[#64748b]">
                                            {u.identifier}
                                        </span>
                                    </td>

                                    {/* USERNAME & EMAIL */}
                                    <td className="py-3.5 px-3">
                                        <span className="block font-semibold text-[#0f172a]">
                                            @{u.username}
                                        </span>
                                        <span className="text-[10px] text-[#475569]">
                                            {u.email}
                                        </span>
                                    </td>

                                    {/* ROLE BADGE */}
                                    <td className="py-3.5 px-2 text-center">
                                        <span
                                            className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                                u.role === "admin"
                                                    ? "bg-[#2563eb] text-white"
                                                    : u.role === "wali-kelas"
                                                      ? "bg-[#2563eb] text-white"
                                                      : u.role === "guru"
                                                        ? "bg-[#dbe8f5] text-[#0f172a]"
                                                        : u.role === "orangtua"
                                                          ? "bg-[#fef3c7] text-[#92400e]"
                                                          : "bg-[#d5dce6] text-[#475569]"
                                            }`}
                                        >
                                            {u.role === "orangtua"
                                                ? "Orang Tua"
                                                : u.role === "wali-kelas"
                                                  ? "Wali Kelas"
                                                  : u.role}
                                        </span>
                                    </td>

                                    {/* STATUS PILL */}
                                    <td className="py-3.5 px-2 text-center">
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase ${
                                                u.isActive
                                                    ? "bg-[#dbeafe] text-[#2563eb]"
                                                    : "bg-[#fadbd8] text-[#e11d48]"
                                            }`}
                                        >
                                            {u.isActive ? "Aktif" : "Nonaktif"}
                                        </span>
                                    </td>

                                    {/* LAST LOGIN */}
                                    <td className="py-3.5 px-2 text-center text-[11px] text-[#475569]">
                                        {u.lastLogin}
                                    </td>

                                    {/* AKSI TOMBOL */}
                                    <td className="py-3.5 px-3 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleOpenResetModal(u)
                                                }
                                                title="Reset Password"
                                                className="grid h-7 w-7 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[2px_2px_4px_#c8cfd8,-2px_-2px_4px_#fff] hover:text-[#2563eb]"
                                            >
                                                <KeyRound size={13} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleOpenEditModal(u)
                                                }
                                                title="Edit Pengguna"
                                                className="grid h-7 w-7 place-items-center rounded-full bg-[#e8ecf2] text-[#0f172a] shadow-[2px_2px_4px_#c8cfd8,-2px_-2px_4px_#fff] hover:text-[#2563eb]"
                                            >
                                                <Pencil size={13} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleToggleStatus(u)
                                                }
                                                title={
                                                    u.isActive
                                                        ? "Nonaktifkan Akun"
                                                        : "Aktifkan Akun"
                                                }
                                                className={`grid h-7 w-7 place-items-center rounded-full bg-[#e8ecf2] shadow-[2px_2px_4px_#c8cfd8,-2px_-2px_4px_#fff] ${
                                                    u.isActive
                                                        ? "text-[#e11d48] hover:bg-[#fadbd8]"
                                                        : "text-[#2563eb] hover:bg-[#dbeafe]"
                                                }`}
                                            >
                                                {u.isActive ? (
                                                    <UserX size={13} />
                                                ) : (
                                                    <UserCheck size={13} />
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteUser(u)
                                                }
                                                title="Hapus Akun"
                                                className="grid h-7 w-7 place-items-center rounded-full bg-[#e8ecf2] text-[#e11d48] shadow-[2px_2px_4px_#c8cfd8,-2px_-2px_4px_#fff] hover:bg-[#fadbd8]"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {rows.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="py-6 text-center text-xs text-[#64748b]"
                                    >
                                        Tidak ada pengguna yang cocok dengan
                                        filter.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}
                {users && users.links.length > 3 && (
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 border-t border-[#d5dce6] pt-4">
                        {users.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    preserveScroll
                                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                                        link.active
                                            ? "bg-[#2563eb] text-white"
                                            : "bg-[#e8ecf2] text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff]"
                                    }`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ) : (
                                <span
                                    key={index}
                                    className="rounded-full bg-[#e8ecf2] px-3 py-1 text-[11px] font-bold text-[#94a3b8]"
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ),
                        )}
                    </div>
                )}
            </div>

            {/* MODAL RESET PASSWORD */}
            {selectedUserForReset && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
                        <h3 className="text-base font-extrabold text-[#0f172a]">
                            Reset Password
                        </h3>
                        <p className="text-xs text-[#475569] mb-4">
                            Set password baru untuk {selectedUserForReset.name}
                        </p>
                        <form
                            onSubmit={handleSubmitResetPassword}
                            className="space-y-3"
                        >
                            <input
                                type="password"
                                placeholder="Password Baru"
                                value={resetForm.data.password}
                                onChange={(e) =>
                                    resetForm.setData(
                                        "password",
                                        e.target.value,
                                    )
                                }
                                className="w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs outline-none"
                                required
                            />
                            {resetForm.errors.password && (
                                <span className="block text-[10px] font-semibold text-[#e11d48]">
                                    {resetForm.errors.password}
                                </span>
                            )}
                            <input
                                type="password"
                                placeholder="Konfirmasi Password"
                                value={resetForm.data.password_confirmation}
                                onChange={(e) =>
                                    resetForm.setData(
                                        "password_confirmation",
                                        e.target.value,
                                    )
                                }
                                className="w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs outline-none"
                                required
                            />
                            <div className="flex justify-end gap-2 mt-4">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setSelectedUserForReset(null)
                                    }
                                    className="rounded-full px-4 py-2 text-xs bg-[#e8ecf2] shadow"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={resetForm.processing}
                                    className="rounded-full px-4 py-2 text-xs bg-[#2563eb] text-white shadow disabled:opacity-50"
                                >
                                    Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* MODAL EDIT PENGGUNA */}
            {selectedUserForEdit && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase text-[#475569]">
                                    Pengaturan Akun
                                </span>
                                <h3 className="text-base font-extrabold text-[#0f172a]">
                                    Edit Data Pengguna
                                </h3>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedUserForEdit(null)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmitEdit}
                            className="mt-4 space-y-4"
                        >
                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Nama Lengkap
                                </label>
                                <input
                                    value={editForm.data.name}
                                    onChange={(e) =>
                                        editForm.setData("name", e.target.value)
                                    }
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs outline-none"
                                    required
                                />
                                {editForm.errors.name && (
                                    <span className="text-[10px] font-semibold text-[#e11d48]">
                                        {editForm.errors.name}
                                    </span>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={editForm.data.email}
                                    onChange={(e) =>
                                        editForm.setData(
                                            "email",
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs outline-none"
                                    required
                                />
                                {editForm.errors.email && (
                                    <span className="text-[10px] font-semibold text-[#e11d48]">
                                        {editForm.errors.email}
                                    </span>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 border-t border-[#d5dce6] pt-3">
                                <button
                                    type="button"
                                    onClick={() => setSelectedUserForEdit(null)}
                                    className="rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#475569] shadow"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow disabled:opacity-50"
                                >
                                    Simpan Perubahan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* MODAL TAMBAH PENGGUNA */}
            {modalCreate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
                    <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-[32px] bg-[#e8ecf2] p-6 ">
                        <div className="flex items-center justify-between border-b border-[#d5dce6] pb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase text-[#475569]">
                                    Registrasi Akun Baru
                                </span>
                                <h3 className="text-base font-extrabold text-[#0f172a]">
                                    Tambah Pengguna Baru
                                </h3>
                            </div>

                            <button
                                type="button"
                                onClick={() => setModalCreate(false)}
                                className="grid h-8 w-8 place-items-center rounded-full bg-[#e8ecf2] text-[#475569] shadow"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleCreateUser}
                            className="mt-4 space-y-4"
                        >
                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Nama Lengkap
                                </label>
                                <input
                                    type="text"
                                    placeholder="Nama lengkap pengguna"
                                    value={createForm.data.name}
                                    onChange={(e) =>
                                        createForm.setData(
                                            "name",
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff] outline-none"
                                    required
                                />
                                {createForm.errors.name && (
                                    <span className="text-[10px] font-semibold text-[#e11d48]">
                                        {createForm.errors.name}
                                    </span>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    placeholder="nama@sekolah.sch.id"
                                    value={createForm.data.email}
                                    onChange={(e) =>
                                        createForm.setData(
                                            "email",
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff] outline-none"
                                    required
                                />
                                {createForm.errors.email && (
                                    <span className="text-[10px] font-semibold text-[#e11d48]">
                                        {createForm.errors.email}
                                    </span>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    placeholder="Minimal 8 karakter"
                                    value={createForm.data.password}
                                    onChange={(e) =>
                                        createForm.setData(
                                            "password",
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff] outline-none"
                                    required
                                />
                                {createForm.errors.password && (
                                    <span className="text-[10px] font-semibold text-[#e11d48]">
                                        {createForm.errors.password}
                                    </span>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-[#0f172a]">
                                    Peran (Role)
                                </label>
                                <select
                                    value={createForm.data.role}
                                    onChange={(e) =>
                                        createForm.setData(
                                            "role",
                                            e.target.value as UserRole,
                                        )
                                    }
                                    className="mt-1 w-full rounded-2xl bg-[#e8ecf2] p-2.5 text-xs shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff] outline-none"
                                >
                                    <option value="siswa">Siswa</option>
                                    <option value="guru">Guru</option>
                                    <option value="wali-kelas">
                                        Wali Kelas
                                    </option>
                                    <option value="orangtua">Orang Tua</option>
                                    <option value="admin">Admin</option>
                                </select>
                                {createForm.errors.role && (
                                    <span className="text-[10px] font-semibold text-[#e11d48]">
                                        {createForm.errors.role}
                                    </span>
                                )}
                            </div>

                            <p className="text-[11px] text-[#64748b]">
                                Nomor identitas (NISN/NIP/NIK) akan dibuat
                                otomatis secara acak saat akun disimpan.
                            </p>

                            <div className="flex justify-end gap-2 border-t border-[#d5dce6] pt-3">
                                <button
                                    type="button"
                                    onClick={() => setModalCreate(false)}
                                    className="rounded-full bg-[#e8ecf2] px-4 py-2 text-xs font-bold text-[#475569] shadow"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#2563eb] px-5 py-2 text-xs font-bold text-white shadow disabled:opacity-50"
                                >
                                    <Plus size={14} />
                                    Simpan Pengguna
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}

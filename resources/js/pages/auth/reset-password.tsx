import { Head, useForm } from "@inertiajs/react";
import { KeyRound, Mail } from "lucide-react";

interface ResetPasswordProps {
    email?: string;
    token?: string;
    passwordRules?: string;
}

export default function ResetPasswordPage({
    email = "",
    token = "",
    passwordRules,
}: ResetPasswordProps = {}) {
    const form = useForm({
        token,
        email,
        password: "",
        password_confirmation: "",
    });

    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        form.post("/reset-password");
    };

    return (
        <div className="space-y-5 font-sans">
            <Head title="Reset Password" />

            <div>
                <h1 className="text-xl font-extrabold text-[#0f172a]">
                    Reset Password
                </h1>
                <p className="mt-1 text-xs font-medium text-[#64748b]">
                    Buat password baru untuk akun Anda.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#334155]">
                        Alamat Email
                    </label>
                    <div className="flex items-center gap-2.5 rounded-2xl bg-[#e8ecf2] px-3.5 py-3 shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff] transition-all focus-within:ring-2 focus-within:ring-[#2563eb]/30">
                        <Mail size={16} className="shrink-0 text-[#64748b]" />
                        <input
                            type="email"
                            value={form.data.email}
                            onChange={(e) =>
                                form.setData("email", e.target.value)
                            }
                            className="w-full bg-transparent text-xs font-medium text-[#0f172a] placeholder-[#94a3b8] outline-none"
                            placeholder="nama@siakad.test"
                            required
                        />
                    </div>
                    {form.errors.email && (
                        <span className="mt-1.5 block text-[11px] font-semibold text-[#e11d48]">
                            {form.errors.email}
                        </span>
                    )}
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#334155]">
                        Password Baru
                    </label>
                    <div className="flex items-center gap-2.5 rounded-2xl bg-[#e8ecf2] px-3.5 py-3 shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff] transition-all focus-within:ring-2 focus-within:ring-[#2563eb]/30">
                        <KeyRound
                            size={16}
                            className="shrink-0 text-[#64748b]"
                        />
                        <input
                            type="password"
                            value={form.data.password}
                            onChange={(e) =>
                                form.setData("password", e.target.value)
                            }
                            className="w-full bg-transparent text-xs font-medium text-[#0f172a] placeholder-[#94a3b8] outline-none"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    {form.errors.password && (
                        <span className="mt-1.5 block text-[11px] font-semibold text-[#e11d48]">
                            {form.errors.password}
                        </span>
                    )}
                    {passwordRules && (
                        <span className="mt-1.5 block text-[11px] text-[#64748b]">
                            {passwordRules}
                        </span>
                    )}
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#334155]">
                        Konfirmasi Password Baru
                    </label>
                    <div className="flex items-center gap-2.5 rounded-2xl bg-[#e8ecf2] px-3.5 py-3 shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff] transition-all focus-within:ring-2 focus-within:ring-[#2563eb]/30">
                        <KeyRound
                            size={16}
                            className="shrink-0 text-[#64748b]"
                        />
                        <input
                            type="password"
                            value={form.data.password_confirmation}
                            onChange={(e) =>
                                form.setData(
                                    "password_confirmation",
                                    e.target.value,
                                )
                            }
                            className="w-full bg-transparent text-xs font-medium text-[#0f172a] placeholder-[#94a3b8] outline-none"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    {form.errors.password_confirmation && (
                        <span className="mt-1.5 block text-[11px] font-semibold text-[#e11d48]">
                            {form.errors.password_confirmation}
                        </span>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={form.processing}
                    className="mt-1 w-full rounded-2xl bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-4 py-3 text-xs font-bold text-white shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#ffffff] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
                >
                    {form.processing ? "Menyimpan..." : "Simpan Password Baru"}
                </button>
            </form>
        </div>
    );
}

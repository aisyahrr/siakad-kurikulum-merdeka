import { useForm } from "@inertiajs/react";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import logo from "@/assets/Icon.png";

export default function LoginPage() {
    const { data, setData, post, processing, errors } = useForm({
        email: "",
        password: "",
    });

    const [show, setShow] = useState(false);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        post("/login");
    };

    return (
        <main className="grid min-h-screen place-items-center bg-[#e8ecf2] p-4 sm:p-6 font-sans">
            {/* Neumorphic Login Card */}
            <div className="w-full max-w-[440px] rounded-[34px] bg-[#e8ecf2] p-7 sm:p-9 shadow-[14px_14px_28px_#c8cfd8,-14px_-14px_28px_#ffffff]">
                {/* Brand Header */}
                <div className="mb-7 flex items-center gap-3.5">
                    <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#e8ecf2] p-2.5 shadow-[6px_6px_12px_#c8cfd8,-6px_-6px_12px_#ffffff]">
                        <img
                            src={logo}
                            alt="Icon"
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <div>
                        <b className="block text-base font-extrabold tracking-wide text-[#1e293b]">
                            JEGUK HIGH SCHOOL
                        </b>
                        <small className="block text-xs font-medium text-[#64748b]">
                            Portal Akademik Terpadu
                        </small>
                    </div>
                </div>

                {/* Form Login */}
                <form onSubmit={submit} className="w-full">
                    <h1 className="text-2xl font-extrabold text-[#0f172a]">
                        Masuk ke akun Anda
                    </h1>
                    <p className="mt-1.5 mb-6 text-sm text-[#64748b]">
                        Masukkan kredensial akademik untuk melanjutkan.
                    </p>

                    {/* Email Field */}
                    <label className="mb-5 block text-sm font-semibold text-[#334155]">
                        Email Akademik
                        <input
                            className="mt-2 w-full rounded-2xl border-0 bg-[#e8ecf2] px-4 py-3.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] shadow-[inset_5px_5px_10px_#c8cfd8,inset_-5px_-5px_10px_#ffffff] outline-none transition-all focus:shadow-[inset_6px_6px_12px_#c8cfd8,inset_-6px_-6px_12px_#ffffff] focus:ring-2 focus:ring-[#2563eb]/30"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            type="email"
                            placeholder="nama@siakad.test"
                            required
                        />
                    </label>

                    {errors.email && (
                        <p className="-mt-3 mb-4 text-xs font-medium text-rose-500">
                            {errors.email}
                        </p>
                    )}

                    {/* Password Field */}
                    <label className="mb-2 block text-sm font-semibold text-[#334155]">
                        Password
                        <div className="relative mt-2">
                            <input
                                className="w-full rounded-2xl border-0 bg-[#e8ecf2] px-4 py-3.5 pr-12 text-sm text-[#0f172a] placeholder:text-[#94a3b8] shadow-[inset_5px_5px_10px_#c8cfd8,inset_-5px_-5px_10px_#ffffff] outline-none transition-all focus:shadow-[inset_6px_6px_12px_#c8cfd8,inset_-6px_-6px_12px_#ffffff] focus:ring-2 focus:ring-[#2563eb]/30"
                                value={data.password}
                                onChange={(e) =>
                                    setData("password", e.target.value)
                                }
                                type={show ? "text" : "password"}
                                placeholder="••••••••"
                                required
                            />

                            <button
                                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl bg-[#e8ecf2] text-[#475569] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] transition hover:text-[#2563eb] active:shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#ffffff]"
                                type="button"
                                onClick={() => setShow(!show)}
                                title={
                                    show
                                        ? "Sembunyikan password"
                                        : "Lihat password"
                                }
                            >
                                {show ? (
                                    <EyeOff size={16} />
                                ) : (
                                    <Eye size={16} />
                                )}
                            </button>
                        </div>
                    </label>

                    {errors.password && (
                        <p className="mt-1 mb-2 text-xs font-medium text-rose-500">
                            {errors.password}
                        </p>
                    )}

                    <div className="mt-3 mb-6 flex justify-end">
                        <a
                            href="/forgot-password"
                            className="text-xs font-semibold text-[#2563eb] hover:underline"
                        >
                            Lupa Password?
                        </a>
                    </div>

                    {/* Submit Button */}
                    <button
                        className="w-full rounded-2xl bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-5 py-3.5 text-sm font-bold text-white shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#ffffff] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-70"
                        type="submit"
                        disabled={processing}
                    >
                        {processing ? "Memproses..." : "Masuk ke Sistem"}
                    </button>
                </form>
            </div>
        </main>
    );
}

import { Head, Link, useForm, usePage } from "@inertiajs/react";
import {
    Mail,
    KeyRound,
    Lock,
    ArrowLeft,
    CheckCircle2,
    EyeOff,
    Eye,
} from "lucide-react";
import { useState, useEffect } from "react";
import logo from "@/assets/Icon.png";

interface PageProps {
    status?: string | null;
    email?: string | null;
    step?: number | null;
    demo_otp?: string | null;
    errors: Record<string, string>;
}

export default function ForgotPasswordPage() {
    const pageProps = usePage().props as unknown as PageProps;

    const [step, setStep] = useState<number>(pageProps.step || 1);
    const [email, setEmail] = useState<string>(pageProps.email || "");
    const [otp, setOtp] = useState<string>("");
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (pageProps.step) {
            setStep(pageProps.step);
        }
        if (pageProps.email) {
            setEmail(pageProps.email);
        }
    }, [pageProps]);

    const sendOtpForm = useForm({
        email: email,
    });

    const verifyOtpForm = useForm({
        email: email,
        otp: "",
    });

    const resetPasswordForm = useForm({
        email: email,
        otp: "",
        password: "",
        password_confirmation: "",
    });

    const handleSendOtp = (e: React.FormEvent) => {
        e.preventDefault();
        sendOtpForm.post("/forgot-password/send-otp", {
            onSuccess: () => {
                setStep(2);
            },
        });
    };

    const handleVerifyOtp = (e: React.FormEvent) => {
        e.preventDefault();
        verifyOtpForm.setData("email", email);
        verifyOtpForm.setData("otp", otp);
        verifyOtpForm.post("/forgot-password/verify-otp", {
            onSuccess: () => {
                setStep(3);
            },
        });
    };

    const handleResetPassword = (e: React.FormEvent) => {
        e.preventDefault();
        resetPasswordForm.setData("email", email);
        resetPasswordForm.setData("otp", otp);
        resetPasswordForm.post("/forgot-password/reset");
    };

    return (
        <main className="grid min-h-screen place-items-center bg-[#e8ecf2] p-4 font-sans">
            <Head title="Lupa Password - JEGUK HIGH SCHOOL" />

            {/* Centered Neumorphic Card */}
            <div className="w-full max-w-[460px] rounded-[34px] bg-[#e8ecf2] p-7 sm:p-9 shadow-[14px_14px_28px_#c8cfd8,-14px_-14px_28px_#ffffff]">
                {/* Top Bar: Brand + Step Indicator */}
                <div className="mb-6 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e8ecf2] p-2 shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff]">
                            <img
                                src={logo}
                                alt="Icon"
                                className="h-full w-full object-contain"
                            />
                        </div>
                        <div>
                            <b className="block text-sm font-extrabold tracking-wide text-[#1e293b]">
                                JEGUK HIGH SCHOOL
                            </b>
                            <small className="block text-xs font-medium text-[#64748b]">
                                Recovery Akses Akun
                            </small>
                        </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-[#e8ecf2] px-3 py-1 text-[11px] font-bold text-[#2563eb] shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]">
                        {step}/3
                    </span>
                </div>

                {/* Status Alert */}
                {pageProps.status && (
                    <div className="mb-5 flex items-start gap-2.5 rounded-2xl bg-[#e8ecf2] p-3.5 text-xs font-semibold text-emerald-700 shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]">
                        <CheckCircle2
                            size={16}
                            className="mt-0.5 shrink-0 text-emerald-600"
                        />
                        <span>{pageProps.status}</span>
                    </div>
                )}

                {/* STEP 1: Input Email */}
                {step === 1 && (
                    <form onSubmit={handleSendOtp} className="w-full">
                        <h1 className="text-2xl font-extrabold text-[#0f172a]">
                            Lupa Password
                        </h1>
                        <p className="mt-1.5 mb-6 text-sm text-[#64748b]">
                            Kami akan mengirimkan kode OTP ke email akademik
                            Anda untuk verifikasi.
                        </p>

                        <label className="mb-5 block text-sm font-semibold text-[#334155]">
                            Email Akademik
                            <div className="mt-2 flex items-center gap-3 rounded-2xl bg-[#e8ecf2] px-4 py-3.5 shadow-[inset_5px_5px_10px_#c8cfd8,inset_-5px_-5px_10px_#ffffff] transition-all focus-within:ring-2 focus-within:ring-[#2563eb]/30">
                                <Mail
                                    size={18}
                                    className="shrink-0 text-[#64748b]"
                                />
                                <input
                                    type="email"
                                    value={sendOtpForm.data.email}
                                    onChange={(e) => {
                                        sendOtpForm.setData(
                                            "email",
                                            e.target.value,
                                        );
                                        setEmail(e.target.value);
                                    }}
                                    className="w-full bg-transparent text-sm text-[#0f172a] placeholder:text-[#94a3b8] outline-none"
                                    placeholder="nama@siakad.test"
                                    required
                                />
                            </div>
                        </label>

                        {(sendOtpForm.errors.email ||
                            pageProps.errors?.email) && (
                            <p className="-mt-3 mb-4 text-xs font-medium text-rose-500">
                                {sendOtpForm.errors.email ||
                                    pageProps.errors?.email}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={sendOtpForm.processing}
                            className="w-full rounded-2xl bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-5 py-3.5 text-sm font-bold text-white shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#ffffff] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-70"
                        >
                            {sendOtpForm.processing
                                ? "Mengirim OTP..."
                                : "Kirim Kode OTP"}
                        </button>
                    </form>
                )}

                {/* STEP 2: Input OTP */}
                {step === 2 && (
                    <form onSubmit={handleVerifyOtp} className="w-full">
                        <h1 className="text-2xl font-extrabold text-[#0f172a]">
                            Verifikasi OTP
                        </h1>
                        <p className="mt-1.5 mb-5 text-sm text-[#64748b]">
                            Masukkan 6 digit kode yang dikirim ke{" "}
                            <b className="text-[#0f172a]">{email}</b>.
                        </p>

                        {pageProps.demo_otp && (
                            <div className="mb-5 rounded-2xl bg-[#e8ecf2] p-3 text-center text-xs font-semibold text-amber-700 shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]">
                                Demo Local OTP:{" "}
                                <b className="font-extrabold tracking-wider">
                                    {pageProps.demo_otp}
                                </b>
                            </div>
                        )}

                        <label className="mb-5 block text-sm font-semibold text-[#334155]">
                            Kode OTP 6-Digit
                            <div className="mt-2 flex items-center gap-3 rounded-2xl bg-[#e8ecf2] px-4 py-3.5 shadow-[inset_5px_5px_10px_#c8cfd8,inset_-5px_-5px_10px_#ffffff] transition-all focus-within:ring-2 focus-within:ring-[#2563eb]/30">
                                <KeyRound
                                    size={18}
                                    className="shrink-0 text-[#64748b]"
                                />
                                <input
                                    type="text"
                                    maxLength={6}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    className="w-full bg-transparent text-center text-lg font-extrabold tracking-[0.5em] text-[#0f172a] placeholder:text-[#94a3b8] outline-none"
                                    placeholder="000000"
                                    required
                                />
                            </div>
                        </label>

                        {(verifyOtpForm.errors.otp ||
                            pageProps.errors?.otp) && (
                            <p className="-mt-3 mb-4 text-xs font-medium text-rose-500">
                                {verifyOtpForm.errors.otp ||
                                    pageProps.errors?.otp}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={verifyOtpForm.processing}
                            className="w-full rounded-2xl bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-5 py-3.5 text-sm font-bold text-white shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#ffffff] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-70"
                        >
                            {verifyOtpForm.processing
                                ? "Memverifikasi..."
                                : "Verifikasi OTP"}
                        </button>

                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="mt-4 w-full rounded-2xl bg-[#e8ecf2] py-2.5 text-xs font-bold text-[#475569] shadow-[4px_4px_8px_#c8cfd8,-4px_-4px_8px_#ffffff] transition-all hover:text-[#2563eb] active:shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]"
                        >
                            Ganti Email / Kirim Ulang
                        </button>
                    </form>
                )}

                {/* STEP 3: Reset Password */}
                {step === 3 && (
                    <form onSubmit={handleResetPassword} className="w-full">
                        <h1 className="text-2xl font-extrabold text-[#0f172a]">
                            Password Baru
                        </h1>
                        <p className="mt-1.5 mb-6 text-sm text-[#64748b]">
                            Gunakan kombinasi huruf, angka, dan simbol untuk
                            keamanan akun Anda.
                        </p>

                        <label className="mb-4 block text-sm font-semibold text-[#334155]">
                            Password Baru
                            <div className="relative mt-2 flex items-center rounded-2xl bg-[#e8ecf2] shadow-[inset_5px_5px_10px_#c8cfd8,inset_-5px_-5px_10px_#ffffff] transition-all focus-within:ring-2 focus-within:ring-[#2563eb]/30">
                                <Lock
                                    size={18}
                                    className="ml-4 shrink-0 text-[#64748b]"
                                />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={resetPasswordForm.data.password}
                                    onChange={(e) =>
                                        resetPasswordForm.setData(
                                            "password",
                                            e.target.value,
                                        )
                                    }
                                    className="w-full border-0 bg-transparent py-3.5 pr-12 pl-3 text-sm text-[#0f172a] placeholder:text-[#94a3b8] outline-none"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-3 flex h-8 w-8 items-center justify-center rounded-xl bg-[#e8ecf2] text-[#475569] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] transition hover:text-[#2563eb] active:shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#ffffff]"
                                    title={
                                        showPassword
                                            ? "Sembunyikan password"
                                            : "Lihat password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={16} />
                                    ) : (
                                        <Eye size={16} />
                                    )}
                                </button>
                            </div>
                        </label>

                        <label className="mb-5 block text-sm font-semibold text-[#334155]">
                            Konfirmasi Password
                            <div className="mt-2 flex items-center rounded-2xl bg-[#e8ecf2] shadow-[inset_5px_5px_10px_#c8cfd8,inset_-5px_-5px_10px_#ffffff] transition-all focus-within:ring-2 focus-within:ring-[#2563eb]/30">
                                <Lock
                                    size={18}
                                    className="ml-4 shrink-0 text-[#64748b]"
                                />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={
                                        resetPasswordForm.data
                                            .password_confirmation
                                    }
                                    onChange={(e) =>
                                        resetPasswordForm.setData(
                                            "password_confirmation",
                                            e.target.value,
                                        )
                                    }
                                    className="w-full border-0 bg-transparent px-3 py-3.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] outline-none"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </label>

                        {(resetPasswordForm.errors.password ||
                            resetPasswordForm.errors.password_confirmation) && (
                            <p className="-mt-3 mb-4 text-xs font-medium text-rose-500">
                                {resetPasswordForm.errors.password ||
                                    resetPasswordForm.errors
                                        .password_confirmation}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={resetPasswordForm.processing}
                            className="w-full rounded-2xl bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-5 py-3.5 text-sm font-bold text-white shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#ffffff] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-70"
                        >
                            {resetPasswordForm.processing
                                ? "Menyimpan..."
                                : "Simpan Password Baru"}
                        </button>
                    </form>
                )}

                {/* Footer Back to Login */}
                <div className="mt-6 border-t border-[#d5dce6] pt-4 text-center">
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-2 text-xs font-bold text-[#475569] transition hover:text-[#2563eb]"
                    >
                        <ArrowLeft size={14} /> Kembali ke halaman Login
                    </Link>
                </div>
            </div>
        </main>
    );
}

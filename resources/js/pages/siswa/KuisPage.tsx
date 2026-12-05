import { useState } from "react";
import { router } from "@inertiajs/react";
import {
    ClipboardCheck,
    Clock,
    Search,
    CheckCircle2,
    X,
    Send,
    Award,
} from "lucide-react";
import { toast } from "sonner";
import { PageTitle } from "@/components/ui/page-title";

interface QuizOption {
    id: number;
    option_text: string;
}

interface QuizQuestion {
    id: number;
    type: "mcq" | "essay";
    question_text: string;
    points: number;
    options: QuizOption[];
}

interface QuizSubmissionAnswer {
    quiz_question_id: number;
    quiz_option_id: number | null;
    answer_text: string | null;
    score: number | null;
    is_correct: boolean | null;
    feedback: string | null;
}

interface QuizSubmission {
    id: number;
    score: number | null;
    status: string;
    submitted_at?: string | null;
    answers?: QuizSubmissionAnswer[];
}

interface QuizItem {
    id: number;
    title: string;
    description?: string | null;
    type: string;
    type_label?: string;
    duration: number | null;
    passing_score?: number | null;
    availability?: "upcoming" | "open" | "closed";
    show_result_immediately?: boolean;
    start_time?: string | null;
    end_time?: string | null;
    subject?: { id: number; name: string } | null;
    school_class?: { id: number; name: string } | null;
    questions?: QuizQuestion[];
    my_submission?: QuizSubmission | null;
}

interface KuisPageProps {
    dbQuizzes?: QuizItem[];
}

export default function KuisPage({ dbQuizzes = [] }: KuisPageProps = {}) {
    const [search, setSearch] = useState("");
    const [activeQuiz, setActiveQuiz] = useState<QuizItem | null>(null);
    const [answers, setAnswers] = useState<Record<number, { option_id?: number; essay_answer?: string }>>({});
    const [submitting, setSubmitting] = useState(false);

    const openQuiz = (quiz: QuizItem) => {
        setActiveQuiz(quiz);
        const initialAnswers: Record<number, { option_id?: number; essay_answer?: string }> = {};
        quiz.questions?.forEach((q) => {
            initialAnswers[q.id] = q.type === "mcq" ? {} : { essay_answer: "" };
        });
        setAnswers(initialAnswers);
    };

    const submitQuiz = () => {
        if (!activeQuiz) return;
        
        toast.info("Kumpulkan jawaban sekarang? Jawaban tidak dapat diubah setelah dikirim.", {
            action: {
                label: "Ya, Kumpulkan",
                onClick: () => {
                    const payloadAnswers = Object.entries(answers).map(([qId, ans]) => ({
                        question_id: Number(qId),
                        option_id: ans.option_id ?? null,
                        essay_answer: ans.essay_answer ?? null,
                    }));

                    setSubmitting(true);
                    router.post(
                        `/siswa/kuis/${activeQuiz.id}/submit`,
                        { answers: payloadAnswers },
                        {
                            preserveScroll: true,
                            onSuccess: () => {
                                setActiveQuiz(null);
                                setSubmitting(false);
                            },
                            onError: () => setSubmitting(false),
                        },
                    );
                },
            },
        });
    };

    const filtered = dbQuizzes.filter((quiz) => {
        const query = search.toLowerCase();
        return (
            quiz.title.toLowerCase().includes(query) ||
            (quiz.subject?.name ?? "").toLowerCase().includes(query)
        );
    });

    const completedCount = dbQuizzes.filter((q) => q.my_submission).length;

    return (
        <div className="space-y-6">
            <PageTitle
                eyebrow="ASESMEN & EVALUASI"
                title="Kuis & Ujian Online"
                description="Kerjakan kuis formatif dan ujian sumatif mata pelajaran sesuai jadwal kelas Anda."
            />

            <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#e8ecf2] text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                            <ClipboardCheck size={24} />
                        </span>
                        <div>
                            <h2 className="text-base font-extrabold tracking-tight text-[#0f172a]">
                                Status Asesmen Anda
                            </h2>
                            <p className="mt-0.5 text-xs text-[#475569]">
                                {completedCount} dari {dbQuizzes.length} kuis telah diselesaikan.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-1 items-center gap-2.5 rounded-full bg-[#e8ecf2] px-4 py-2.5 shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                <Search size={16} className="text-[#475569]" />
                <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cari kuis atau mata pelajaran..."
                    className="w-full bg-transparent text-xs text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
                />
            </div>

            {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-[28px] bg-[#e8ecf2] py-14 text-center shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
                    <ClipboardCheck size={36} className="text-[#94a3b8]" />
                    <h3 className="mt-3 text-sm font-bold text-[#0f172a]">
                        Belum ada kuis tersedia
                    </h3>
                    <p className="mt-0.5 text-xs text-[#64748b]">
                        Kuis baru akan muncul di sini ketika diterbitkan oleh guru.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filtered.map((quiz) => {
                        const submitted = Boolean(quiz.my_submission);
                        const mcqCount = quiz.questions?.filter((q) => q.type === "mcq").length ?? 0;
                        const essayCount = quiz.questions?.filter((q) => q.type === "essay").length ?? 0;
                        const canStart =
                            submitted ||
                            quiz.availability === undefined ||
                            quiz.availability === "open";

                        return (
                            <article
                                key={quiz.id}
                                className="flex flex-col justify-between rounded-[28px] bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] sm:p-6"
                            >
                                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                    <div className="flex items-start gap-4">
                                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#e8ecf2] text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                                            <ClipboardCheck size={22} />
                                        </span>
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded-full bg-[#dbe8f5] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#0f172a]">
                                                    {quiz.subject?.name ?? "Mata Pelajaran"}
                                                </span>
                                                <span className="rounded-full bg-[#d5dce6] px-2 py-0.5 text-[10px] font-bold uppercase text-[#475569]">
                                                    {quiz.type_label ?? quiz.type}
                                                </span>
                                            </div>
                                            <h3 className="text-base font-extrabold tracking-tight text-[#0f172a]">
                                                {quiz.title}
                                            </h3>
                                            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#475569]">
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock size={12} className="text-[#0f172a]" />
                                                    Durasi: {quiz.duration ?? "-"} Menit
                                                </span>
                                                <span>&bull;</span>
                                                <span>
                                                    {mcqCount} Pilihan Ganda &middot; {essayCount} Esei
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        {submitted ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#dbeafe] px-3.5 py-1 text-xs font-extrabold text-[#2563eb]">
                                                <CheckCircle2 size={14} /> Selesai &middot;{" "}
                                                {quiz.my_submission?.score !== null &&
                                                quiz.my_submission?.score !== undefined
                                                    ? `Skor: ${quiz.my_submission.score}`
                                                    : "Menunggu Koreksi"}
                                            </span>
                                        ) : quiz.availability === "upcoming" ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#d5dce6] px-3 py-1 text-xs font-extrabold text-[#475569]">
                                                Belum Dibuka
                                            </span>
                                        ) : quiz.availability === "closed" ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#fadbd8] px-3 py-1 text-xs font-extrabold text-[#e11d48]">
                                                Sudah Ditutup
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-3 py-1 text-xs font-extrabold text-[#b45309]">
                                                Belum Dikerjakan
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center justify-end border-t border-[#d5dce6] pt-3.5">
                                    <button
                                        type="button"
                                        onClick={() => openQuiz(quiz)}
                                        disabled={!canStart}
                                        className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_6px_#c8cfd8] transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                            submitted
                                                ? "bg-[#2563eb] hover:bg-[#1d4ed8]"
                                                : "bg-[#2563eb] hover:bg-[#1d4ed8]"
                                        }`}
                                    >
                                        <Award size={14} />
                                        {submitted ? "Lihat Hasil / Detail" : "Kerjakan Kuis"}
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {activeQuiz && (
                <div
                    className="fixed inset-0 z-50 grid place-items-center bg-[#2563eb]/35 p-4"
                    onClick={() => {
                        if (!activeQuiz.my_submission) {
                            if (!window.confirm("Tutup kuis? Jawaban belum dikumpulkan.")) return;
                        }
                        setActiveQuiz(null);
                    }}
                >
                    <div
                        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-3xl flex-col rounded-[32px] bg-[#e8ecf2] p-6 shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-[#d5dce6] pb-4">
                            <div>
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#2563eb]">
                                    {activeQuiz.subject?.name} &middot;{" "}
                                    {activeQuiz.type_label ?? activeQuiz.type}
                                </span>
                                <h2 className="text-xl font-bold text-[#0f172a]">
                                    {activeQuiz.title}
                                </h2>
                                <p className="text-xs text-[#475569]">
                                    Durasi: {activeQuiz.duration ?? "-"} Menit &middot;{" "}
                                    {activeQuiz.questions?.length ?? 0} Butir Soal
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveQuiz(null)}
                                className="rounded-full p-2 hover:bg-[#e8ecf2]"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="mt-4 flex-1 space-y-6 overflow-y-auto pr-2">
                            {activeQuiz.my_submission && (
                                <div className="rounded-2xl bg-[#dbeafe] p-4 text-xs font-semibold text-[#2563eb]">
                                    Anda telah mengumpulkan kuis ini.
                                    {activeQuiz.my_submission.score !== null &&
                                    activeQuiz.my_submission.score !== undefined ? (
                                        <> Skor Akhir: {activeQuiz.my_submission.score}/100.</>
                                    ) : (
                                        <> Nilai sedang menunggu koreksi guru.</>
                                    )}
                                    {activeQuiz.my_submission.status === "submitted" && (
                                        <p className="mt-1 font-normal">
                                            Sebagian jawaban essay belum dikoreksi.
                                        </p>
                                    )}
                                    {activeQuiz.my_submission.answers?.some(
                                        (answer) => answer.feedback,
                                    ) && (
                                        <div className="mt-2 space-y-1 font-normal">
                                            {activeQuiz.my_submission.answers
                                                ?.filter((answer) => answer.feedback)
                                                .map((answer) => (
                                                    <p key={answer.quiz_question_id}>
                                                        Feedback Guru: "{answer.feedback}"
                                                    </p>
                                                ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeQuiz.questions?.map((question, index) => (
                                <div
                                    key={question.id}
                                    className="rounded-2xl bg-[#e8ecf2] p-4 shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-extrabold text-[#0f172a]">
                                            Soal #{index + 1} ({question.type.toUpperCase()})
                                        </span>
                                        <span className="text-[11px] font-bold text-[#475569]">
                                            Bobot: {question.points} Poin
                                        </span>
                                    </div>
                                    <p className="mt-2 text-xs font-bold leading-relaxed text-[#0f172a]">
                                        {question.question_text}
                                    </p>

                                    {question.type === "mcq" ? (
                                        <div className="mt-3 space-y-2">
                                            {question.options.map((option) => {
                                                const selected =
                                                    answers[question.id]?.option_id === option.id;
                                                return (
                                                    <label
                                                        key={option.id}
                                                        className={`flex items-center gap-2.5 rounded-xl p-2.5 text-xs font-semibold transition ${
                                                            selected
                                                                ? "bg-[#2563eb] text-white shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff]"
                                                                : "bg-[#e8ecf2] text-[#0f172a] hover:bg-white/50"
                                                        } ${activeQuiz.my_submission ? "pointer-events-none opacity-80" : "cursor-pointer"}`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name={`q-${question.id}`}
                                                            checked={selected}
                                                            disabled={Boolean(activeQuiz.my_submission)}
                                                            onChange={() =>
                                                                setAnswers((prev) => ({
                                                                    ...prev,
                                                                    [question.id]: {
                                                                        ...prev[question.id],
                                                                        option_id: option.id,
                                                                    },
                                                                }))
                                                            }
                                                            className="accent-[#2563eb]"
                                                        />
                                                        <span>{option.option_text}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="mt-3">
                                            <textarea
                                                disabled={Boolean(activeQuiz.my_submission)}
                                                value={answers[question.id]?.essay_answer ?? ""}
                                                onChange={(e) =>
                                                    setAnswers((prev) => ({
                                                        ...prev,
                                                        [question.id]: {
                                                            ...prev[question.id],
                                                            essay_answer: e.target.value,
                                                        },
                                                    }))
                                                }
                                                placeholder="Tuliskan jawaban essay Anda di sini..."
                                                className="min-h-24 w-full rounded-xl bg-[#e8ecf2] p-3 text-xs text-[#0f172a] outline-none disabled:opacity-80"
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {!activeQuiz.my_submission && (
                            <div className="mt-5 flex items-center justify-end gap-3 border-t border-[#d5dce6] pt-4">
                                <button
                                    type="button"
                                    onClick={() => setActiveQuiz(null)}
                                    className="rounded-full px-4 py-2 text-xs font-bold text-[#475569] hover:bg-[#e8ecf2]"
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    onClick={submitQuiz}
                                    disabled={submitting}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-6 py-2 text-xs font-bold text-white shadow-[2px_2px_6px_#c8cfd8] transition hover:bg-[#1d4ed8] disabled:opacity-50"
                                >
                                    <Send size={14} />
                                    {submitting ? "Mengirim..." : "Kumpulkan Jawaban"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

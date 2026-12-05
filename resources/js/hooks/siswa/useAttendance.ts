import { useState, useEffect, useMemo, useCallback } from "react";
import { router, usePage } from "@inertiajs/react";

interface BackendAttendance {
    id: number | string;
    date: string;
    subject: string;
    status: string;
    notes?: string | null;
}

interface LeaveRequestItem {
    id: number | string;
    category: string;
    date?: string | null;
    dateRange?: string;
    reason: string;
    documentFile?: string;
    attachmentUrl?: string | null;
    status: string;
}

interface AttendancePageProps {
    dbAttendances?: BackendAttendance[];
    dbLeaveRequests?: LeaveRequestItem[];
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    error?: string;
}

export interface LeaveRequestPayload {
    category: string;
    date: string;
    reason: string;
    attachment?: File | null;
}

export interface AttendanceRecordItem {
    id: string | number;
    date: string;
    detail: string;
    time: string;
    activity: string;
    status: "Hadir" | "Izin" | "Sakit" | "Alpa" | "Terlambat";
    type: "present" | "permission";
}

const STATUS_LABELS: Record<string, AttendanceRecordItem["status"]> = {
    present: "Hadir",
    late: "Terlambat",
    permission: "Izin",
    sick: "Sakit",
    absent: "Alpa",

    // Antisipasi jika backend masih menyimpan format lama
    Hadir: "Hadir",
    Izin: "Izin",
    Sakit: "Sakit",
    Alpa: "Alpa",
    Terlambat: "Terlambat",
};

const formatMonth = (date: string | null | undefined) => {
    if (!date) return "";

    // Ambil bagian tanggal saja untuk menghindari masalah timezone
    const dateOnly = String(date).substring(0, 10);
    const parsedDate = new Date(`${dateOnly}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
        return "";
    }

    return new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric",
    }).format(parsedDate);
};

export function useAttendance() {
    const { props } = usePage();
    const pageProps = props as unknown as AttendancePageProps;

    const dbAttendances = pageProps.dbAttendances ?? [];
    const leaveRequests = pageProps.dbLeaveRequests ?? [];

    const [selectedMonth, setSelectedMonth] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [feedback, setFeedback] = useState(pageProps.flash?.success ?? "");
    const [processing, setProcessing] = useState(false);

    // Transform data dari database
    const studentAttendance = useMemo<AttendanceRecordItem[]>(() => {
        return dbAttendances
            .filter((record) => {
                if (!record.date) return false;

                const parsedDate = new Date(
                    `${String(record.date).substring(0, 10)}T00:00:00`,
                );

                return !Number.isNaN(parsedDate.getTime());
            })
            .map((record) => {
                const status = STATUS_LABELS[record.status] ?? "Alpa";

                return {
                    id: record.id,
                    date: String(record.date).substring(0, 10),
                    detail: record.notes || "-",
                    time: "-",
                    activity: record.subject || "-",
                    status,
                    type:
                        status === "Hadir" || status === "Terlambat"
                            ? "present"
                            : "permission",
                };
            });
    }, [dbAttendances]);

    // Filter bulan tersedia berdasarkan data database
    const monthFilters = useMemo(() => {
        const months = Array.from(
            new Set(studentAttendance.map((item) => formatMonth(item.date))),
        );

        return months;
    }, [studentAttendance]);

    // Pilih bulan terbaru secara otomatis
    useEffect(() => {
        if (monthFilters.length === 0) {
            setSelectedMonth("");
            return;
        }

        if (!monthFilters.includes(selectedMonth)) {
            setSelectedMonth(monthFilters[0]);
        }
    }, [monthFilters, selectedMonth]);

    // Filter riwayat berdasarkan bulan
    const records = useMemo(() => {
        if (!selectedMonth) return studentAttendance;

        return studentAttendance.filter(
            (item) => formatMonth(item.date) === selectedMonth,
        );
    }, [studentAttendance, selectedMonth]);

    // Statistik keseluruhan berdasarkan database
    const summaryCounts = useMemo(() => {
        return studentAttendance.reduce(
            (acc, item) => {
                if (item.status === "Hadir" || item.status === "Terlambat") {
                    acc.present += 1;
                } else if (item.status === "Izin") {
                    acc.permission += 1;
                } else if (item.status === "Sakit") {
                    acc.sick += 1;
                } else if (item.status === "Alpa") {
                    acc.absent += 1;
                }

                return acc;
            },
            {
                present: 0,
                permission: 0,
                sick: 0,
                absent: 0,
            },
        );
    }, [studentAttendance]);

    // Metrik kehadiran
    const metrics = useMemo(() => {
        const total = studentAttendance.length;

        const rate =
            total > 0
                ? Math.round((summaryCounts.present / total) * 1000) / 10
                : 0;

        const maxAllowance = 10;
        const nonPresentTotal = summaryCounts.permission + summaryCounts.sick;

        return {
            rate,
            total,
            maxAllowance,
            remainingDays: Math.max(0, maxAllowance - nonPresentTotal),
        };
    }, [studentAttendance, summaryCounts]);

    // Kirim pengajuan izin / sakit ke backend
    const submitLeaveRequest = useCallback((payload: LeaveRequestPayload) => {
        setProcessing(true);

        router.post(
            "/siswa/izin",
            {
                category: payload.category,
                date: payload.date,
                reason: payload.reason,
                attachment: payload.attachment ?? null,
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setIsModalOpen(false);
                    setFeedback(
                        "Pengajuan berhasil dikirim dan menunggu verifikasi wali kelas.",
                    );
                    setTimeout(() => setFeedback(""), 4000);
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    setFeedback(
                        firstError ??
                            "Pengajuan gagal dikirim. Periksa kembali data Anda.",
                    );
                    setTimeout(() => setFeedback(""), 4000);
                },
                onFinish: () => setProcessing(false),
            },
        );
    }, []);

    return {
        selectedMonth,
        setSelectedMonth,
        monthFilters,
        summaryCounts,
        metrics,
        records,
        leaveRequests,
        isModalOpen,
        setIsModalOpen,
        feedback,
        processing,
        submitLeaveRequest,
        error: pageProps.error,
    };
}

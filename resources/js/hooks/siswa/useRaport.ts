import { useState, useMemo, useCallback } from "react";
import { usePage } from "@inertiajs/react";

export interface ReportHistoryItem {
    code: string;
    semester: string;
    badge: string;
    detail: string;
    average: string;
    rank: string;
    rankTotal: string;
    attendance: string;
}

interface StudentReportProps {
    student?: {
        id: number;
        nisn?: string;
        user?: {
            name?: string;
            email?: string;
            profile_photo_url?: string;
        };
    };
    reportCard?: {
        id: number;
        gpa?: number | string;
        attendance_present?: number | string;
        rank?: number | null;
        notes?: string | null;
        teacher_notes?: string | null;
        status?: string;
        school_class?: {
            name?: string;
        };
        homeroom_assignment?: {
            teacher?: {
                user?: {
                    name?: string;
                };
            };
        };
        homeroom_teacher?: {
            user?: {
                name?: string;
            };
        };
    } | null;
    currentClass?: {
        name?: string;
    } | null;
    dbGrades?: {
        id: number;
        score: number | string;
        assessment?: {
            teaching_assignment?: {
                subject?: {
                    name?: string;
                };
            };
        };
    }[];
    reportHistory?: ReportHistoryItem[];
    activeYear?: {
        name?: string;
        year?: string;
        academic_year?: string;
    } | null;
}

export function useStudentReport() {
    const { props } = usePage();
    const pageProps = props as unknown as StudentReportProps;

    const [activeTab, setActiveTab] = useState<"current" | "archive">(
        "current",
    );
    const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
    const [isQrModalOpen, setIsQrModalOpen] = useState(false);
    const [previewReport, setPreviewReport] =
        useState<ReportHistoryItem | null>(null);

    const dbStudent = pageProps.student;
    const reportCard = pageProps.reportCard;
    const grades = pageProps.dbGrades ?? [];

    const averageGrade = useMemo(() => {
        if (grades.length === 0) return 0;

        const total = grades.reduce(
            (sum, grade) => sum + Number(grade.score || 0),
            0,
        );

        return Number((total / grades.length).toFixed(1));
    }, [grades]);

    // Normalisasi data agar sesuai dengan struktur ReportPage.

    const student = {
        name: dbStudent?.user?.name ?? "-",
        nisn: dbStudent?.nisn ?? "-",
        className: pageProps.currentClass?.name ?? "-",
        gpa: Number(reportCard?.attendance_present ?? 0), // Memperbaiki field gpa ke field yang tersedia di migrasi
        rank: reportCard?.rank ?? "-",
        homeroomTeacher: reportCard?.homeroom_assignment?.teacher?.user?.name ?? "-",
        reportStatus: reportCard?.status ?? "Belum diterbitkan",
        notes: reportCard?.teacher_notes ?? "-",
    };

    const reportHistory = useMemo(() => {
        return [...(pageProps.reportHistory ?? [])].sort((a, b) => {
            const codeA = Number(a.code);
            const codeB = Number(b.code);

            return sortOrder === "desc" ? codeB - codeA : codeA - codeB;
        });
    }, [pageProps.reportHistory, sortOrder]);

    const toggleSortOrder = useCallback(() => {
        setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    }, []);

    const handlePrint = useCallback(() => {
        window.print();
    }, []);

    return {
        student,
        reportCard,
        grades,
        activeYear: pageProps.activeYear ?? null,
        activeTab,
        setActiveTab,
        sortOrder,
        toggleSortOrder,
        reportHistory,
        isQrModalOpen,
        setIsQrModalOpen,
        previewReport,
        setPreviewReport,
        handlePrint,
    };
}

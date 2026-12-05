import { useState, useEffect, useMemo, useCallback } from "react";
import { usePage } from "@inertiajs/react";

import {
    saveTeacherGrades,
    createAssessment,
    updateAssessment,
    deleteAssessment,
    type AssessmentType,
    type AssessmentPayload,
    type TeacherAssignmentOption,
    type AssessmentData,
    type GradeInput,
} from "@/services/teacher-grade.service";
import { useTeacherGrades } from "@/hooks/guru/useTeacherGrade";

interface PageProps {
    assignments: TeacherAssignmentOption[];
    [key: string]: any;
}

interface InputScores {
    assignment: number | null;
    midterm: number | null;
    final: number | null;
}

export interface StudentGradeRow {
    studentId: string;
    studentName: string;
    nisn: string;
    assignment: number | null;
    midterm: number | null;
    final: number | null;
    finalScore: number | null;
    letter: "A" | "B" | "C" | "D" | null;
    isPassed: boolean | null;
}

export function useTeacherGradeBook() {
    const { assignments } = usePage<PageProps>().props;

    const [assignmentId, setAssignmentId] = useState(assignments[0]?.id ?? "");
    const [searchStudent, setSearchStudent] = useState("");
    const [feedback, setFeedback] = useState("");
    const [inputRows, setInputRows] = useState<Record<string, InputScores>>({});
    const [saving, setSaving] = useState(false);
    const [assessmentBusy, setAssessmentBusy] = useState(false);

    const selectedAssignment = useMemo(
        () => assignments.find((item) => item.id === assignmentId),
        [assignments, assignmentId],
    );

    const { students, assessments, allAssessments, loading, error, refetch } =
        useTeacherGrades(assignmentId);

    const assessmentMap = useMemo(() => {
        return Object.fromEntries(
            assessments.map((assessment: AssessmentData) => [assessment.type, assessment]),
        ) as Record<AssessmentType, (typeof assessments)[number] | undefined>;
    }, [assessments]);

    useEffect(() => {
        if (loading) return;

        const initial: Record<string, InputScores> = {};

        students.forEach((student) => {
            initial[student.id] = {
                assignment:
                    assessmentMap.assignment?.grades[student.id]?.score ?? null,
                midterm:
                    assessmentMap.midterm?.grades[student.id]?.score ?? null,
                final: assessmentMap.final?.grades[student.id]?.score ?? null,
            };
        });

        setInputRows(initial);
    }, [students, assessmentMap, loading, assignmentId]);

    const rows = useMemo<StudentGradeRow[]>(() => {
        return students.map((student) => {
            const scores = inputRows[student.id] ?? {
                assignment: null,
                midterm: null,
                final: null,
            };

            const complete =
                scores.assignment !== null &&
                scores.midterm !== null &&
                scores.final !== null;

            const finalScore = complete
                ? Math.round(
                      scores.assignment! * 0.4 +
                          scores.midterm! * 0.3 +
                          scores.final! * 0.3,
                  )
                : null;

            let letter: StudentGradeRow["letter"] = null;

            if (finalScore !== null) {
                if (finalScore >= 90) letter = "A";
                else if (finalScore >= 80) letter = "B";
                else if (finalScore >= 70) letter = "C";
                else letter = "D";
            }

            return {
                studentId: student.id,
                studentName: student.name,
                nisn: student.nisn,
                ...scores,
                finalScore,
                letter,
                isPassed: finalScore === null ? null : finalScore >= 70,
            };
        });
    }, [students, inputRows]);

    const handleInputChange = useCallback(
        (studentId: string, field: keyof InputScores, value: string) => {
            const numValue =
                value.trim() === ""
                    ? null
                    : Math.min(100, Math.max(0, Number(value)));

            if (numValue !== null && !Number.isFinite(numValue)) return;

            setInputRows((previous) => ({
                ...previous,
                [studentId]: {
                    ...(previous[studentId] ?? {
                        assignment: null,
                        midterm: null,
                        final: null,
                    }),
                    [field]: numValue,
                },
            }));
        },
        [],
    );

    const handleSaveAll = useCallback(async () => {
        if (!assignmentId || saving || !students.length) return;

        const missingAssessments = (
            ["assignment", "midterm", "final"] as AssessmentType[]
        ).filter((type) => !assessmentMap[type]?.available);

        if (missingAssessments.length) {
            setFeedback(
                "Asesmen Formatif, STS, dan SAS harus dibuat terlebih dahulu.",
            );
            return;
        }

        const grades: GradeInput[] = rows.flatMap((row) => [
            {
                student_id: row.studentId,
                assessment_id: assessmentMap.assignment?.id!,
                score: row.assignment,
            },
            {
                student_id: row.studentId,
                assessment_id: assessmentMap.midterm?.id!,
                score: row.midterm,
            },
            {
                student_id: row.studentId,
                assessment_id: assessmentMap.final?.id!,
                score: row.final,
            },
        ]).filter((g) => g.score !== null && g.assessment_id !== null);

        setSaving(true);
        setFeedback("");

        try {
            const message = await saveTeacherGrades(assignmentId, grades);
            setFeedback(message);
        } catch (err: any) {
            setFeedback(
                err?.response?.data?.message ??
                    "Gagal menyimpan nilai. Periksa koneksi dan data asesmen.",
            );
        } finally {
            setSaving(false);
        }
    }, [assignmentId, saving, students.length, assessmentMap, rows]);

    const handleCreateAssessment = useCallback(
        async (payload: AssessmentPayload) => {
            if (!assignmentId) {
                throw new Error("Pilih penugasan mengajar terlebih dahulu.");
            }

            setAssessmentBusy(true);
            setFeedback("");

            try {
                const message = await createAssessment(assignmentId, payload);
                setFeedback(message);
                refetch();

                return message;
            } finally {
                setAssessmentBusy(false);
            }
        },
        [assignmentId, refetch],
    );

    const handleUpdateAssessment = useCallback(
        async (assessmentId: number, payload: AssessmentPayload) => {
            setAssessmentBusy(true);
            setFeedback("");

            try {
                const message = await updateAssessment(assessmentId, payload);
                setFeedback(message);
                refetch();

                return message;
            } finally {
                setAssessmentBusy(false);
            }
        },
        [refetch],
    );

    const handleDeleteAssessment = useCallback(
        async (assessmentId: number) => {
            setAssessmentBusy(true);
            setFeedback("");

            try {
                const message = await deleteAssessment(assessmentId);
                setFeedback(message);
                refetch();

                return message;
            } finally {
                setAssessmentBusy(false);
            }
        },
        [refetch],
    );

    const filteredRows = useMemo(() => {
        const keyword = searchStudent.toLowerCase();

        return rows.filter(
            (row) =>
                row.studentName.toLowerCase().includes(keyword) ||
                row.nisn.toLowerCase().includes(keyword),
        );
    }, [rows, searchStudent]);

    const handleExportCSV = useCallback(() => {
        if (!rows.length || !selectedAssignment) return;

        const headers = [
            "No",
            "Nama Siswa",
            "NISN",
            "Formatif",
            "STS",
            "SAS",
            "Nilai Akhir",
            "Predikat",
            "Status KKTP",
        ];

        const escapeCSV = (value: string | number | null) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`;

        const content = rows.map((row, index) =>
            [
                index + 1,
                row.studentName,
                row.nisn,
                row.assignment,
                row.midterm,
                row.final,
                row.finalScore,
                row.letter,
                row.isPassed === null
                    ? "Belum Lengkap"
                    : row.isPassed
                      ? "Tuntas"
                      : "Remedial",
            ]
                .map(escapeCSV)
                .join(","),
        );

        const csv = [headers.map(escapeCSV).join(","), ...content].join("\n");
        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `Rekap_Nilai_${selectedAssignment.rombelName}.csv`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    }, [rows, selectedAssignment]);

    return {
        assignments,
        assignmentId,
        setAssignmentId,
        selectedAssignment,
        searchStudent,
        setSearchStudent,
        feedback,
        rows,
        filteredRows,
        allAssessments,
        loading,
        error,
        saving,
        assessmentBusy,
        handleInputChange,
        handleSaveAll,
        handleCreateAssessment,
        handleUpdateAssessment,
        handleDeleteAssessment,
        handleExportCSV,
    };
}

import axios from "axios";

export interface TeacherAssignmentOption {
    id: string;
    subjectId: string;
    subjectName: string;
    rombelId: string;
    rombelName: string;
}

export interface TeacherGradeStudent {
    id: string;
    name: string;
    nisn: string;
}

export type AssessmentType = "assignment" | "midterm" | "final";

export type AssessmentKind =
    | "assignment"
    | "quiz"
    | "midterm"
    | "final"
    | "project"
    | "practical";

export interface AssessmentGrade {
    score: number;
    feedback: string | null;
}

export interface AssessmentData {
    type: AssessmentType;
    id: number | null;
    title: string | null;
    weight: number;
    available: boolean;
    grades: Record<string, AssessmentGrade>;
}

export interface AssessmentRecord {
    id: number;
    type: AssessmentKind;
    title: string;
    description: string | null;
    max_score: number;
    weight: number;
    assessment_date: string | null;
    deadline: string | null;
    is_published: boolean;
}

export interface AssessmentPayload {
    title: string;
    type: AssessmentKind;
    description?: string | null;
    max_score?: number;
    weight?: number;
    assessment_date?: string | null;
    deadline?: string | null;
    is_published?: boolean;
}

export interface TeacherGradeBookData {
    students: TeacherGradeStudent[];
    assessments: AssessmentData[];
    allAssessments: AssessmentRecord[];
}

export interface GradeInput {
    student_id: string;
    assessment_id: number;
    score: number | null;
}

// Internal backend assessment structure
interface BackendAssessment {
    id: number;
    type: AssessmentKind;
    title: string | null;
    description?: string | null;
    max_score: number;
    weight: number;
    assessment_date: string | null;
    deadline?: string | null;
    is_published?: boolean;
    grades: Record<string, { score: number; feedback: string | null }>;
}

interface BackendGradeBookResponse {
    students: { id: string; name: string; nisn: string }[];
    assessments: BackendAssessment[];
}

const CATEGORY_BY_TYPE: Record<AssessmentKind, AssessmentType> = {
    assignment: "assignment",
    quiz: "assignment",
    project: "assignment",
    practical: "assignment",
    midterm: "midterm",
    final: "final",
};

export async function getTeacherGradeBook(
    assignmentId: string,
): Promise<TeacherGradeBookData> {
    const { data } = await axios.get<BackendGradeBookResponse>(
        `/guru/nilai/${assignmentId}/data`,
    );

    const assessmentsByCategory = data.assessments.reduce(
        (acc, assessment) => {
            const category = CATEGORY_BY_TYPE[assessment.type] ?? "assignment";
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(assessment);
            return acc;
        },
        {} as Record<AssessmentType, BackendAssessment[]>,
    );

    const categories: AssessmentType[] = ["assignment", "midterm", "final"];

    const assessments: AssessmentData[] = categories.map((category) => {
        const categoryAssessments = assessmentsByCategory[category] ?? [];
        const available = categoryAssessments.length > 0;

        const primary = available
            ? categoryAssessments.reduce((latest, current) =>
                  new Date(current.assessment_date ?? 0) >
                  new Date(latest.assessment_date ?? 0)
                      ? current
                      : latest,
              )
            : null;

        // Rata-rata seluruh asesmen pada kategori yang sama.
        // Nilai yang belum ada tidak dihitung sebagai 0.
        const totals = new Map<string, { sum: number; count: number }>();
        const feedback = new Map<string, string | null>();

        for (const assessment of categoryAssessments) {
            for (const [studentId, grade] of Object.entries(assessment.grades)) {
                if (grade.score === null || grade.score === undefined) continue;

                const current = totals.get(studentId) ?? { sum: 0, count: 0 };
                current.sum += grade.score;
                current.count += 1;
                totals.set(studentId, current);

                if (grade.feedback) {
                    feedback.set(studentId, grade.feedback);
                }
            }
        }

        const mergedGrades: Record<string, AssessmentGrade> = {};
        for (const [studentId, total] of totals.entries()) {
            mergedGrades[studentId] = {
                score: Math.round((total.sum / total.count) * 100) / 100,
                feedback: feedback.get(studentId) ?? null,
            };
        }

        return {
            type: category,
            id: primary?.id ?? null,
            title: primary?.title ?? null,
            weight:
                primary?.weight ??
                (category === "assignment" ? 0.4 : 0.3),
            available,
            grades: mergedGrades,
        };
    });

    const allAssessments: AssessmentRecord[] = data.assessments.map(
        (assessment) => ({
            id: assessment.id,
            type: assessment.type,
            title: assessment.title ?? "-",
            description: assessment.description ?? null,
            max_score: assessment.max_score,
            weight: assessment.weight,
            assessment_date: assessment.assessment_date,
            deadline: assessment.deadline ?? null,
            is_published: Boolean(assessment.is_published),
        }),
    );

    return {
        students: data.students.map((student) => ({
            id: student.id,
            name: student.name,
            nisn: student.nisn,
        })),
        assessments,
        allAssessments,
    };
}

export async function saveTeacherGrades(
    assignmentId: string,
    grades: GradeInput[],
): Promise<string> {
    const { data } = await axios.post<{ message: string }>(
        `/guru/nilai/${assignmentId}`,
        { grades },
    );

    return data.message;
}

export async function createAssessment(
    assignmentId: string,
    payload: AssessmentPayload,
): Promise<string> {
    const { data } = await axios.post<{ message: string }>(
        `/guru/nilai/${assignmentId}/asesmen`,
        payload,
    );

    return data.message;
}

export async function updateAssessment(
    assessmentId: number,
    payload: AssessmentPayload,
): Promise<string> {
    const { data } = await axios.put<{ message: string }>(
        `/guru/nilai/asesmen/${assessmentId}`,
        payload,
    );

    return data.message;
}

export async function deleteAssessment(assessmentId: number): Promise<string> {
    const { data } = await axios.delete<{ message: string }>(
        `/guru/nilai/asesmen/${assessmentId}`,
    );

    return data.message;
}

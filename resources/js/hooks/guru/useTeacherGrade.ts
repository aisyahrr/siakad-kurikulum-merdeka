import { useCallback, useEffect, useState } from "react";
import {
    getTeacherGradeBook,
    type TeacherGradeBookData,
} from "@/services/teacher-grade.service";

export function useTeacherGrades(assignmentId: string) {
    const [data, setData] = useState<TeacherGradeBookData>({
        students: [],
        assessments: [],
        allAssessments: [],
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [reloadToken, setReloadToken] = useState(0);

    const refetch = useCallback(() => {
        setReloadToken((token) => token + 1);
    }, []);

    useEffect(() => {
        if (!assignmentId) {
            setData({ students: [], assessments: [], allAssessments: [] });
            return;
        }

        let cancelled = false;

        async function load() {
            setLoading(true);
            setError("");
            setData({ students: [], assessments: [], allAssessments: [] });

            try {
                const result = await getTeacherGradeBook(assignmentId);

                if (!cancelled) setData(result);
            } catch {
                if (!cancelled) {
                    setError("Gagal mengambil data nilai dari server.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        load();

        return () => {
            cancelled = true;
        };
    }, [assignmentId, reloadToken]);

    return { ...data, loading, error, refetch };
}

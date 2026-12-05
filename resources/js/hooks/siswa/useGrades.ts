import { useState, useMemo, useCallback } from "react";
import { usePage } from "@inertiajs/react";

export interface GradeItem {
  id: number | string;
  subject: string;
  category: "MIPA / Peminatan" | "Wajib Nasional" | "Muatan Lokal";
  teacher: string;
  score: number;
  letter: string;
  classAverage: number;
  completion: number;
  assignment: number;
  midterm: number;
  final: number;
  icon: "calculator" | "physics" | "chemistry" | "biology" | "english" | "indonesia" | "book";
}

export const CATEGORIES = [
  "Semua Mapel",
  "MIPA / Peminatan",
  "Wajib Nasional",
  "Muatan Lokal",
] as const;

export type CategoryFilter = (typeof CATEGORIES)[number];

interface PageProps {
  dbGrades?: GradeItem[];
  [key: string]: unknown;
}

export function useGrades() {
  const { dbGrades = [] } = usePage<PageProps>().props;

  const [semester, setSemester] = useState<"Ganjil" | "Genap">("Ganjil");
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("Semua Mapel");

  const grades = useMemo<GradeItem[]>(() => dbGrades, [dbGrades]);

  // Filter berdasarkan kategori tab
  const filteredGrades = useMemo(() => {
    if (selectedCategory === "Semua Mapel") return grades;
    return grades.filter((g) => g.category === selectedCategory);
  }, [grades, selectedCategory]);

  // Statistik agregat
  const stats = useMemo(() => {
    if (grades.length === 0) {
      return {
        gpa: 0,
        highest: { score: 0, subject: "-" },
        lowest: { score: 0, subject: "-" },
        totalSubjects: 0,
        cumlaudeProgress: 0,
      };
    }

    const totalScore = grades.reduce((acc, curr) => acc + curr.score, 0);
    const gpa = Math.round((totalScore / grades.length) * 10) / 10;

    let highest = grades[0];
    let lowest = grades[0];

    grades.forEach((g) => {
      if (g.score > highest.score) highest = g;
      if (g.score < lowest.score) lowest = g;
    });

    const cumlaudeTarget = 90.0;
    const cumlaudeProgress = Math.min(Math.round((gpa / cumlaudeTarget) * 1000) / 10, 100);

    return {
      gpa,
      highest: { score: highest.score, subject: highest.subject },
      lowest: { score: lowest.score, subject: lowest.subject },
      totalSubjects: grades.length,
      cumlaudeProgress,
    };
  }, [grades]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  return {
    semester,
    setSemester,
    selectedCategory,
    setSelectedCategory,
    categories: CATEGORIES,
    filteredGrades,
    stats,
    handlePrint,
  };
}

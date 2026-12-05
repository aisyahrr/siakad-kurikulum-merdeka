import { useState, useMemo, useCallback } from "react";
import { usePage } from "@inertiajs/react";

export interface ScheduleItem {
  id: string | number;
  day: string;
  time: string;
  duration: string;
  session: string;
  subject: string;
  topic: string;
  teacher: string;
  room: string;
  sks: number;
  type: string;
  typeColor: string;
  icon: string;
}

export const DAYS = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const;
export type DayType = (typeof DAYS)[number];

interface DbSchedule {
  id: number | string;
  day: string;
  time: string;
  subjectName: string;
  topic: string;
  teacher: { user: { name: string } } | null;
  room: string;
  sks: number;
  subject_id: number | string;
}

export function useSchedule(
  initialDay: DayType = "Rabu",
) {
  const { props } = usePage<{ dbSchedules?: DbSchedule[] }>();
  const dbSchedules = props.dbSchedules || [];

  const [selectedDay, setSelectedDay] = useState<DayType>(initialDay);
  const [isSynced, setIsSynced] = useState<boolean>(() => {
    return localStorage.getItem("siakad-calendar-synced") === "true";
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [showCalendar, setShowCalendar] = useState<boolean>(false);

  // Map backend schedules to ScheduleItem
  const allSchedules = useMemo<ScheduleItem[]>(() => {
    return dbSchedules.map((item, index) => ({
      id: item.id,
      day: item.day,
      time: item.time,
      duration: "Durasi: 90 Menit",
      session: `Sesi ${String(index + 1).padStart(2, "0")}`,
      subject: item.subjectName,
      topic: item.topic,
      teacher: item.teacher?.user?.name ?? "Guru",
      room: item.room,
      sks: item.sks,
      type: "Pembelajaran",
      typeColor: "blue",
      icon: "book",
    }));
  }, [dbSchedules]);

  // Filter jadwal hari aktif
  const daySchedules = useMemo(() => {
    const target = selectedDay.trim().toLowerCase();
    return allSchedules.filter((item) => item.day.trim().toLowerCase() === target);
  }, [allSchedules, selectedDay]);

  // Kalkulasi Total SKS hari aktif
  const totalSks = useMemo(() => {
    return daySchedules.reduce((total, item) => total + item.sks, 0);
  }, [daySchedules]);

  // Kalkulasi Total Waktu Belajar (Regex & Minute Conversion)
  const totalStudyTime = useMemo(() => {
    let totalMinutes = 0;

    daySchedules.forEach((item) => {
      const match = item.time.match(
        /(\d{1,2}):(\d{2})\s*–\s*(\d{1,2}):(\d{2})/,
      );
      if (!match) return;

      const [, startHour, startMinute, endHour, endMinute] = match;
      const start = Number(startHour) * 60 + Number(startMinute);
      const end = Number(endHour) * 60 + Number(endMinute);

      if (end > start) {
        totalMinutes += end - start;
      }
    });

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours === 0) return `${minutes} Menit`;
    if (minutes === 0) return `${hours} Jam`;
    return `${hours} Jam ${minutes} Menit`;
  }, [daySchedules]);

  // Jumlah sesi praktikum
  const practicalSessions = useMemo(() => {
    return daySchedules.filter((item) =>
      item.type.toLowerCase().includes("praktikum"),
    ).length;
  }, [daySchedules]);

  // Sync Calendar Handler
  const handleSyncCalendar = useCallback(() => {
    setIsSyncing(true);
    setTimeout(() => {
      localStorage.setItem("siakad-calendar-synced", "true");
      setIsSynced(true);
      setIsSyncing(false);
    }, 700);
  }, []);

  // PDF Print Handler
  const handleDownloadPDF = useCallback(() => {
    window.print();
  }, []);

  return {
    days: DAYS,
    selectedDay,
    setSelectedDay,
    allSchedules,
    daySchedules,
    totalSks,
    totalStudyTime,
    practicalSessions,
    isSynced,
    isSyncing,
    showCalendar,
    setShowCalendar,
    handleSyncCalendar,
    handleDownloadPDF,
  };
}

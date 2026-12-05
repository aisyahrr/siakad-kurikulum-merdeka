import { useState } from "react";
import { Link } from "@inertiajs/react";
import {
  CalendarDays,
  Clock,
  MapPin,
  ClipboardCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Header } from "./shared";

interface ScheduleItem {
  id: string;
  day: string;
  time: string;
  subjectId: string;
  teacherId: string;
  rombelId: string;
  room: string;
  topic: string;
  sks: number;
  subjectName?: string;
  rombelName?: string;
}

interface JadwalGuruPageProps {
  dbSchedules?: ScheduleItem[];
}

export default function JadwalGuruPage({ dbSchedules }: JadwalGuruPageProps = {}) {
  const [selectedDay, setSelectedDay] = useState("Semua");
  const days = ["Semua", "Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

  const teacherSchedules = dbSchedules ?? [];

  const filteredItems = teacherSchedules.filter(
    (item) => selectedDay === "Semua" || item.day === selectedDay,
  );

  return (
    <section className="space-y-6">
      {/* HEADER SECTION */}
      <Header
        title="Jadwal Mengajar"
        description="Jadwal berdasarkan mata pelajaran dan rombel yang menjadi tanggung jawab Anda."
      />

      {/* FILTER HARI & QUICK COUNTER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* DAY FILTER PILLS */}
        <div className="flex flex-wrap items-center gap-1.5">
          {days.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`rounded-full px-4 py-1.5 text-[11px] font-bold transition shadow-[3px_3px_7px_#c8cfd8,-3px_-3px_7px_#fff] ${
                selectedDay === day
                  ? "bg-[#2563eb] text-white"
                  : "bg-[#e8ecf2] text-[#475569] hover:text-[#0f172a]"
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* METRICS PILL */}
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#e8ecf2] px-4 py-1.5 text-xs font-semibold text-[#475569] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
          <Sparkles size={14} className="text-[#0f172a]" />
          Total{" "}
          <strong className="text-[#0f172a]">
            {teacherSchedules.length} Sesi
          </strong>{" "}
          Terjadwal
        </span>
      </div>

      {/* GRID KARTU JADWAL */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredItems.map((item) => {
          const subjectName =
            item.subjectName ?? "Mata Pelajaran";
          const rombelName =
            item.rombelName ?? "Kelas";

          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-[28px] bg-[#e8ecf2] p-5 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] transition-all duration-200 hover:-translate-y-0.5"
            >
              <div>
                {/* TOP ROW: DAY, TIME, & CLASS BADGE */}
                <div className="flex items-start justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3 py-1 text-[11px] font-bold text-[#2563eb] shadow-[inset_1px_1px_2px_#c8cfd8,inset_-1px_-1px_2px_#fff]">
                    <Clock size={12} />
                    <span>
                      {item.day} • {item.time}
                    </span>
                  </div>

                  <span className="rounded-full bg-[#dbe8f5] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#0f172a]">
                    {rombelName}
                  </span>
                </div>

                {/* SUBJECT TITLE */}
                <div className="mt-3.5">
                  <h2 className="text-base font-extrabold leading-snug tracking-tight text-[#0f172a]">
                    {subjectName}
                  </h2>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#475569]">
                    <MapPin size={12} className="text-[#0f172a]" />
                    <span>{item.room}</span>
                  </div>
                </div>

                {/* TOPIC INSET BOX */}
                <div className="mt-4 rounded-2xl bg-[#e8ecf2] p-3 text-xs leading-relaxed text-[#475569] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                    Topik Bahasan Sesi
                  </span>
                  <p className="mt-0.5 font-semibold text-[#0f172a]">
                    {item.topic ||
                      "Materi instruksional dan pendalaman konsep kurikulum."}
                  </p>
                </div>
              </div>

              {/* CARD ACTIONS FOOTER */}
              <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#d5dce6] pt-3.5">
                <Link
                  href="/guru/presensi"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ecf2] px-3.5 py-1.5 text-[11px] font-bold text-[#475569] shadow-[2px_2px_5px_#c8cfd8,-2px_-2px_5px_#fff] transition hover:text-[#0f172a]"
                >
                  <ClipboardCheck size={13} />
                  Presensi Sesi
                </Link>

                <Link
                  href="/guru/pertemuan"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-[2px_2px_5px_#c8cfd8] transition hover:bg-[#1d4ed8]"
                >
                  Buka Modul
                  <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* EMPTY STATE */}
      {filteredItems.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-[28px] bg-[#e8ecf2] py-14 text-center shadow-[inset_2px_2px_5px_#c8cfd8,inset_-2px_-2px_5px_#fff]">
          <CalendarDays size={36} className="text-[#94a3b8]" />
          <h3 className="mt-3 text-sm font-bold text-[#0f172a]">
            Tidak ada jadwal mengajar pada hari {selectedDay}
          </h3>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Pilih hari lain atau klik tab "Semua" untuk melihat seluruh agenda
            mingguan.
          </p>
        </div>
      )}
    </section>
  );
}

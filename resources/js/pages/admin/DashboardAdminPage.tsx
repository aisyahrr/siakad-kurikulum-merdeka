import { Head, Link } from "@inertiajs/react";
import {
  Users,
  GraduationCap,
  BookOpen,
  UserPlus,
  Upload,
  Settings,
  Server,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface DashboardAdminProps {
  metrics?: {
    totalStudents: number;
    totalTeachers: number;
    totalClasses: number;
    totalUsers: number;
    pendingPayments: number;
    unpaidAmount: number;
  };
  activeYear?: { name: string; semester: string } | null;
  activities?: Array<{
    id: string;
    user: string;
    role: string;
    action: string;
    timestamp: string;
    ip?: string | null;
  }>;
}

export default function DashboardAdminPage({
  metrics,
  activeYear,
  activities = [],
}: DashboardAdminProps = {}) {
  const systemMetrics = {
    totalStudents: metrics?.totalStudents ?? 0,
    totalTeachers: metrics?.totalTeachers ?? 0,
    totalClasses: metrics?.totalClasses ?? 0,
    pendingPayments: metrics?.pendingPayments ?? 0,
    unpaidAmount: metrics?.unpaidAmount ?? 0,
  };

  const auditLogs = activities;

  return (
    <section className="space-y-6">
      <Head title="Dashboard Admin | SMK Jeguk Korea" />
      {/* HEADER SECTION */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
            {activeYear
              ? `Tahun Ajaran Aktif ${activeYear.name} • Semester ${activeYear.semester}`
              : "Belum ada tahun ajaran aktif"}
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0f172a]">
            Pusat Kendali Administrator
          </h1>
          <p className="mt-0.5 text-xs text-[#475569]">
            Pantau ketersediaan sistem, audit operasional akun, dan kelola seluruh master data akademik.
          </p>
        </div>
      </div>

      {/* TOP SUMMARY ARRAY METRICS */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Siswa Terdaftar",
            value: systemMetrics.totalStudents.toLocaleString(),
            sub: `${systemMetrics.totalClasses} Rombel Aktif`,
            icon: Users,
            colorText: "text-[#0f172a]",
          },
          {
            label: "Tenaga Pendidik (Guru)",
            value: systemMetrics.totalTeachers,
            sub: "Semua Mapel Terakreditasi",
            icon: GraduationCap,
            colorText: "text-[#2563eb]",
          },
          {
            label: "Rombongan Belajar",
            value: systemMetrics.totalClasses,
            sub: "Fase E & Fase F (Kurikulum Merdeka)",
            icon: BookOpen,
            colorText: "text-[#0f172a]",
          },
          {
            label: "Tagihan Menunggu Pembayaran",
            value: systemMetrics.pendingPayments,
            sub: `Total Rp ${systemMetrics.unpaidAmount.toLocaleString("id-ID")}`,
            icon: Server,
            colorText: "text-[#2563eb]",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center gap-3.5 rounded-2xl bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff]"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#e8ecf2] text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                <Icon size={20} strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <span className="block text-[11px] font-semibold text-[#475569]">
                  {item.label}
                </span>
                <strong className={`block text-2xl font-black ${item.colorText}`}>
                  {item.value}
                </strong>
                <span className="text-[10px] text-[#78888e]">{item.sub}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* DUA KOLOM: SHORTCUT NAVIGASI & AUDIT LOGS */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr] items-start">
        {/* KOLOM KIRI: SHORTCUT MENU ADMIN */}
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold text-[#0f172a]">Aksi Cepat Administrator</h2>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                title: "Manajemen Akun",
                desc: "Kelola credential dan akses multi-aktor",
                to: "/admin/pengguna",
                icon: Users,
              },
              {
                title: "Master Kurikulum",
                desc: "Konfigurasi mapel, jam, dan rombel",
                to: "/admin/master-data",
                icon: BookOpen,
              },
              {
                title: "Import Database",
                desc: "Integrasi berkas batch CSV/Excel",
                to: "/admin/import",
                icon: Upload,
              },
              {
                title: "Aturan Semester",
                desc: "Kunci nilai rapor & tahun ajaran",
                to: "/admin/pengaturan",
                icon: Settings,
              },
            ].map((shortcut) => {
              const Icon = shortcut.icon;
              return (
                <Link
                  key={shortcut.title}
                  href={shortcut.to}
                  className="flex flex-col justify-between rounded-2xl bg-[#e8ecf2] p-4 shadow-[5px_5px_12px_#c8cfd8,-5px_-5px_12px_#fff] transition hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e8ecf2] text-[#0f172a] shadow-[inset_1.5px_1.5px_3px_#c8cfd8,inset_-1.5px_-1.5px_3px_#fff]">
                      <Icon size={17} />
                    </span>
                    <ArrowRight size={14} className="text-[#475569]" />
                  </div>
                  <div className="mt-3">
                    <strong className="block text-xs font-bold text-[#0f172a]">
                      {shortcut.title}
                    </strong>
                    <span className="text-[10px] text-[#475569]">{shortcut.desc}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* KOLOM KANAN: SYSTEM AUDIT LOGS */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#0f172a]">
              Log Audit & Aktivitas Sistem Terbaru
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2563eb]">
              <Sparkles size={12} /> Realtime
            </span>
          </div>

          <div className="rounded-[28px] bg-[#e8ecf2] p-5 shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#fff]">
            <div className="divide-y divide-[#d5dce6]">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <strong className="truncate text-xs font-bold text-[#0f172a]">{log.user}</strong>
                      <span className="rounded-full bg-[#dbe8f5] px-2 py-0.2 text-[9px] font-extrabold uppercase text-[#0f172a]">
                        {log.role}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#64748b]">{log.timestamp}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#475569] leading-relaxed">{log.action}</p>
                  {log.ip && (
                    <span className="text-[10px] text-[#8fa0a6]">IP Client: {log.ip}</span>
                  )}
                </div>
              ))}
              {auditLogs.length === 0 && (
                <p className="py-6 text-center text-xs text-[#64748b]">
                  Belum ada aktivitas tercatat.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
import {
    BarChart3,
    BookOpen,
    CalendarDays,
    ClipboardCheck,
    Clock,
    CreditCard,
    FileText,
    GraduationCap,
    House,
    Layers,
    Megaphone,
    Settings,
    Upload,
    UserRound,
    Users,
} from "lucide-react";

export const roleIcons = {
    BarChart3,
    BookOpen,
    CalendarDays,
    ClipboardCheck,
    Clock,
    CreditCard,
    FileText,
    GraduationCap,
    House,
    Layers,
    Megaphone,
    Settings,
    Upload,
    Users,
    UserRound,
};

export type RoleIconName = keyof typeof roleIcons;

export type RoleNavigationItem = {
    label: string;
    href: string;
    icon: RoleIconName;
};

export const roleNavigation: Record<string, RoleNavigationItem[]> = {
    admin: [
        { label: "Dashboard", href: "/admin", icon: "House" },
        { label: "Pengguna", href: "/admin/pengguna", icon: "Users" },
        {
            label: "Guru & Siswa",
            href: "/admin/data-akademik",
            icon: "GraduationCap",
        },
        { label: "Import Data", href: "/admin/import", icon: "Upload" },
        {
            label: "Tahun Ajaran",
            href: "/admin/tahun-ajaran",
            icon: "CalendarDays",
        },
        {
            label: "Kelas & Mapel",
            href: "/admin/master-data",
            icon: "BookOpen",
        },
        {
            label: "Jadwal Pelajaran",
            href: "/admin/jadwal-pelajaran",
            icon: "CalendarDays",
        },
        {
            label: "Presensi Guru",
            href: "/admin/presensi-guru",
            icon: "Clock",
        },
        {
            label: "Keuangan",
            href: "/admin/keuangan",
            icon: "CreditCard",
        },
    ],

    guru: [
        { label: "Dashboard Guru", href: "/guru", icon: "House" },
        { label: "Portal Wali Kelas", href: "/wali-kelas", icon: "Users" },
        {
            label: "Mata Pelajaran",
            href: "/guru/mata-pelajaran",
            icon: "BookOpen",
        },
        { label: "Pertemuan", href: "/guru/pertemuan", icon: "Layers" },
        { label: "Materi Ajar", href: "/guru/materi", icon: "FileText" },
        { label: "Kuis & Ujian", href: "/guru/kuis", icon: "ClipboardCheck" },
        { label: "Presensi", href: "/guru/presensi", icon: "ClipboardCheck" },
        { label: "Nilai", href: "/guru/nilai", icon: "BarChart3" },
        { label: "Pengumuman", href: "/guru/pengumuman", icon: "Megaphone" },
    ],

    "wali-kelas": [
        { label: "Dashboard Wali Kelas", href: "/wali-kelas", icon: "House" },
        { label: "Portal Guru Pengampu", href: "/guru", icon: "BookOpen" },
        {
            label: "Siswa Binaan",
            href: "/wali-kelas/dossier",
            icon: "Users",
        },
        {
            label: "Presensi",
            href: "/wali-kelas/presensi",
            icon: "ClipboardCheck",
        },
        {
            label: "Nilai Kelas",
            href: "/wali-kelas/rekap-nilai",
            icon: "BarChart3",
        },
        {
            label: "Bimbingan",
            href: "/wali-kelas/bimbingan",
            icon: "UserRound",
        },
        {
            label: "Pengumuman",
            href: "/wali-kelas/pengumuman",
            icon: "Megaphone",
        },
    ],

    siswa: [
        { label: "Dashboard", href: "/siswa", icon: "House" },
        { label: "Jadwal", href: "/siswa/schedule", icon: "CalendarDays" },
        {
            label: "Materi",
            href: "/siswa/materi",
            icon: "GraduationCap",
        },
        { label: "Library", href: "/siswa/library", icon: "BookOpen" },
        { label: "Kuis Online", href: "/siswa/kuis", icon: "ClipboardCheck" },
        { label: "Nilai", href: "/siswa/nilai", icon: "ClipboardCheck" },
        { label: "Presensi", href: "/siswa/presensi", icon: "Clock" },
        { label: "Rapor Digital", href: "/siswa/rapor", icon: "FileText" },
        { label: "Pengumuman", href: "/siswa/pengumuman", icon: "Megaphone" },
        { label: "Profil", href: "/siswa/profil", icon: "UserRound" },
    ],

    orangtua: [
        { label: "Dashboard", href: "/orang-tua", icon: "House" },
        {
            label: "Nilai Anak",
            href: "/orang-tua/nilai",
            icon: "BarChart3",
        },
        {
            label: "Presensi",
            href: "/orang-tua/presensi",
            icon: "ClipboardCheck",
        },
        {
            label: "Keuangan",
            href: "/orang-tua/keuangan",
            icon: "CreditCard",
        },
        {
            label: "Pengumuman",
            href: "/orang-tua/pengumuman",
            icon: "Megaphone",
        },
    ],
};

export const roleLabels: Record<string, string> = {
    admin: "Portal Administrator",
    guru: "Portal Guru",
    "wali-kelas": "Portal Wali Kelas",
    siswa: "Portal Akademik Siswa",
    orangtua: "Portal Orang Tua",
};
<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Announcement;
use App\Models\Payment;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Inertia\Inertia;

class AdminDashboardController extends Controller
{
    public function index()
    {
        $activeYear = AcademicYear::with('semesters')
            ->where('is_active', true)
            ->first();

        $activities = Announcement::with('creator')
            ->latest()
            ->take(5)
            ->get()
            ->map(fn(Announcement $announcement) => [
                'id' => 'announcement-' . $announcement->id,
                'user' => $announcement->creator?->name ?? 'Sistem',
                'role' => 'Pengumuman',
                'action' => $announcement->title,
                'timestamp' => $announcement->created_at?->diffForHumans() ?? '-',
                'ip' => null,
            ])
            ->values();

        $pendingPayments = Payment::where('status', 'pending');

        return Inertia::render('admin/DashboardAdminPage', [
            'metrics' => [
                'totalStudents' => Student::count(),
                'totalTeachers' => Teacher::count(),
                'totalClasses' => SchoolClass::count(),
                'totalUsers' => User::count(),
                'pendingPayments' => (clone $pendingPayments)->count(),
                'unpaidAmount' => (float) (clone $pendingPayments)->sum('amount'),
            ],

            'activeYear' => $activeYear ? [
                'name' => $activeYear->name,
                'semester' => $activeYear->semesters
                    ->where('is_active', true)
                    ->first()?->name,
            ] : null,

            'activities' => $activities,
        ]);
    }
}

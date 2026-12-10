<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ReportController;
use App\Models\Report;
use App\Models\ReportStatusHistory;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    /**
     * Tampilkan halaman Dashboard Administrator & Petugas DrainWatch.
     */
    public function index(Request $request): Response
    {
        $baseQuery = Report::query();

        // Statistik laporan berdasarkan status
        $stats = [
            'total' => (clone $baseQuery)->count(),
            'menunggu' => (clone $baseQuery)->where('status', 'menunggu')->count(),
            'diverifikasi' => (clone $baseQuery)->where('status', 'diverifikasi')->count(),
            'diproses' => (clone $baseQuery)->where('status', 'diproses')->count(),
            'selesai' => (clone $baseQuery)->where('status', 'selesai')->count(),
            'ditolak' => (clone $baseQuery)->where('status', 'ditolak')->count(),
        ];

        // Distribusi laporan berdasarkan kategori permasalahan
        $categoryBreakdown = [];
        foreach (ReportController::CATEGORIES as $category) {
            $count = (clone $baseQuery)->where('category', $category)->count();
            $categoryBreakdown[] = [
                'category' => $category,
                'count' => $count,
                'percentage' => $stats['total'] > 0 ? round(($count / $stats['total']) * 100, 1) : 0,
            ];
        }

        // Daftar 8 laporan terbaru masyarakat beserta informasi pelapor
        $recentReports = Report::with('user')
            ->latest()
            ->take(8)
            ->get()
            ->map(fn (Report $report) => [
                'id' => $report->id,
                'title' => $report->title,
                'category' => $report->category,
                'description' => $report->description,
                'photo_url' => $report->photo_url,
                'latitude' => $report->latitude,
                'longitude' => $report->longitude,
                'location_address' => $report->location_address,
                'status' => $report->status,
                'created_at' => $report->created_at?->toISOString() ?? now()->toISOString(),
                'created_at_human' => $report->created_at?->diffForHumans() ?? '',
                'created_at_formatted' => $report->created_at?->format('d M Y, H:i') ?? '',
                'reporter' => [
                    'id' => $report->user->id,
                    'name' => $report->user->name,
                    'email' => $report->user->email,
                ],
            ]);

        // Total partisipasi masyarakat
        $totalCitizens = User::where('role', 'masyarakat')->count();

        // Tingkat penyelesaian laporan (%)
        $resolutionRate = $stats['total'] > 0
            ? round(($stats['selesai'] / $stats['total']) * 100, 1)
            : 0;

        // Titik sebaran GIS seluruh laporan untuk Peta Pusat Kendali
        $mapReports = Report::with('user')
            ->latest()
            ->get()
            ->map(fn (Report $report) => [
                'id' => $report->id,
                'title' => $report->title,
                'category' => $report->category,
                'latitude' => $report->latitude,
                'longitude' => $report->longitude,
                'location_address' => $report->location_address,
                'status' => $report->status,
                'created_at_human' => $report->created_at?->diffForHumans() ?? '',
                'reporter_name' => $report->user->name,
            ]);

        // Antrean pekerjaan yang membutuhkan verifikasi segera (oldest pending first)
        $attentionReports = Report::with('user')
            ->where('status', 'menunggu')
            ->oldest()
            ->take(5)
            ->get()
            ->map(fn (Report $report) => [
                'id' => $report->id,
                'title' => $report->title,
                'category' => $report->category,
                'location_address' => $report->location_address,
                'latitude' => $report->latitude,
                'longitude' => $report->longitude,
                'created_at_human' => $report->created_at?->diffForHumans() ?? '',
                'reporter_name' => $report->user->name,
            ]);

        // Log aktivitas penanganan laporan terkini
        $recentActivities = ReportStatusHistory::with(['report', 'user'])
            ->latest()
            ->take(6)
            ->get()
            ->filter(fn (ReportStatusHistory $history) => $history->report !== null)
            ->values()
            ->map(fn (ReportStatusHistory $history) => [
                'id' => $history->id,
                'report_id' => $history->report_id,
                'report_title' => $history->report->title,
                'previous_status' => $history->previous_status,
                'new_status' => $history->new_status,
                'notes' => $history->notes,
                'actor_name' => $history->user?->name ?? 'Sistem',
                'created_at_human' => $history->created_at?->diffForHumans() ?? '',
            ]);

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
            'categoryBreakdown' => $categoryBreakdown,
            'recentReports' => $recentReports,
            'mapReports' => $mapReports,
            'attentionReports' => $attentionReports,
            'recentActivities' => $recentActivities,
            'totalCitizens' => $totalCitizens,
            'resolutionRate' => $resolutionRate,
        ]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\TeamInvitation;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $email = strtolower($user->email);

        $pendingInvitations = TeamInvitation::query()
            ->with(['inviter', 'team'])
            ->whereRaw('LOWER(email) = ?', [$email])
            ->whereNull('accepted_at')
            ->where(fn ($query) => $query
                ->whereNull('expires_at')
                ->orWhere('expires_at', '>=', now()))
            ->latest()
            ->get()
            ->map(fn (TeamInvitation $invitation) => [
                'code' => $invitation->code,
                'inviterName' => $invitation->inviter->name,
                'team' => [
                    'name' => $invitation->team->name,
                    'slug' => $invitation->team->slug,
                ],
            ]);

        // Ringkasan statistik laporan milik pengguna yang sedang login
        $reportsQuery = $user->reports();

        $stats = [
            'total' => (clone $reportsQuery)->count(),
            'menunggu' => (clone $reportsQuery)->where('status', 'menunggu')->count(),
            'diverifikasi' => (clone $reportsQuery)->where('status', 'diverifikasi')->count(),
            'diproses' => (clone $reportsQuery)->where('status', 'diproses')->count(),
            'selesai' => (clone $reportsQuery)->where('status', 'selesai')->count(),
            'ditolak' => (clone $reportsQuery)->where('status', 'ditolak')->count(),
        ];

        // Daftar laporan terbaru milik pengguna
        $recentReports = $user->reports()
            ->latest()
            ->take(10)
            ->get()
            ->map(fn ($report) => [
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
            ]);

        // Titik koordinat laporan milik pengguna untuk peta GIS dashboard
        $mapReports = $user->reports()
            ->latest()
            ->get(['id', 'title', 'category', 'latitude', 'longitude', 'location_address', 'status', 'created_at'])
            ->map(fn ($report) => [
                'id' => $report->id,
                'title' => $report->title,
                'category' => $report->category,
                'latitude' => $report->latitude,
                'longitude' => $report->longitude,
                'location_address' => $report->location_address,
                'status' => $report->status,
                'created_at_human' => $report->created_at?->diffForHumans() ?? '',
            ]);

        return Inertia::render('dashboard', [
            'pendingInvitations' => $pendingInvitations,
            'stats' => $stats,
            'recentReports' => $recentReports,
            'mapReports' => $mapReports,
            'flash' => [
                'success' => $request->hasSession() ? $request->session()->get('success') : null,
                'error' => $request->hasSession() ? $request->session()->get('error') : null,
            ],
        ]);
    }
}

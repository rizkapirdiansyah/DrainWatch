<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminReportController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ReportController;
use App\Models\Report;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Middleware\EnsureTeamMembership;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    $totalReports = Report::count();
    $resolvedReports = Report::where('status', 'selesai')->count();
    $activeReports = Report::whereIn('status', ['menunggu', 'diverifikasi', 'diproses'])->count();

    $publicMapReports = Report::query()
        ->latest()
        ->take(24)
        ->get(['id', 'title', 'category', 'latitude', 'longitude', 'location_address', 'status', 'created_at'])
        ->map(fn (Report $report) => [
            'id' => $report->id,
            'title' => $report->title,
            'category' => $report->category,
            'latitude' => $report->latitude,
            'longitude' => $report->longitude,
            'location_address' => $report->location_address,
            'status' => $report->status,
            'created_at_human' => $report->created_at?->diffForHumans() ?? '',
        ]);

    return inertia('welcome', [
        'publicStats' => [
            'total' => $totalReports,
            'selesai' => $resolvedReports,
            'aktif' => $activeReports,
        ],
        'publicMapReports' => $publicMapReports,
    ]);
})->name('home');

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'admin'])
    ->group(function () {
        Route::get('dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');
        Route::get('reports', [AdminReportController::class, 'index'])->name('reports.index');
        Route::get('reports/{report}', [AdminReportController::class, 'show'])->name('reports.show');
        Route::patch('reports/{report}/status', [AdminReportController::class, 'updateStatus'])->name('reports.update-status');
        Route::post('reports/{report}/completion-proof', [AdminReportController::class, 'updateCompletionProof'])->name('reports.update-proof');
    });

Route::prefix('{current_team}')
    ->where(['current_team' => '^(?!admin$|reports$|settings$|login$|register$|logout$|email$|user$|forgot-password$|reset-password$|two-factor-challenge$|invitations$|passkeys$).*'])
    ->middleware(['auth', 'verified', EnsureTeamMembership::class])
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');
    });

Route::middleware(['auth'])->group(function () {
    Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
    Route::get('reports/create', [ReportController::class, 'create'])->name('reports.create');
    Route::post('reports', [ReportController::class, 'store'])->name('reports.store');
    Route::get('reports/{report}', [ReportController::class, 'show'])->name('reports.show');
    Route::post('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
    Route::delete('invitations/{invitation}', [TeamInvitationController::class, 'decline'])->name('invitations.decline');
});

require __DIR__.'/settings.php';

<?php

namespace Tests\Feature;

use App\Models\Report;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DrainWatchReportFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_page_exposes_real_public_stats_and_map_points(): void
    {
        $citizen = User::factory()->create(['role' => 'masyarakat']);
        $report = $citizen->reports()->create([
            'title' => 'Saluran Tersumbat Jalan Antasari',
            'category' => 'Saluran tersumbat',
            'description' => 'Terjadi sumbatan sampah di gorong-gorong depan ruko.',
            'latitude' => -5.4012,
            'longitude' => 105.2711,
            'location_address' => 'Jl. P. Antasari',
        ]);
        $report->status = 'selesai';
        $report->save();

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome')
                ->where('publicStats.total', 1)
                ->where('publicStats.selesai', 1)
                ->has('publicMapReports', 1)
            );
    }

    public function test_citizen_can_submit_filter_and_view_own_report_only(): void
    {
        Storage::fake('public');

        $citizen = User::factory()->create([
            'role' => 'masyarakat',
            'email_verified_at' => now(),
        ]);
        $otherCitizen = User::factory()->create([
            'role' => 'masyarakat',
            'email_verified_at' => now(),
        ]);

        // Submit report
        $initialPhoto = UploadedFile::fake()->image('initial-drain.jpg', 640, 480);

        $response = $this->actingAs($citizen)->post('/reports', [
            'title' => 'Drainase Amblas Dekat Pasar',
            'category' => 'Saluran rusak',
            'description' => 'Dinding beton retak dan berpotensi longsor saat hujan deras.',
            'latitude' => -5.4297,
            'longitude' => 105.2625,
            'location_address' => 'Jl. Raden Intan',
            'photo' => $initialPhoto,
        ]);

        $response->assertRedirect();

        $report = Report::firstOrFail();
        $this->assertEquals('menunggu', $report->status);
        $this->assertNotNull($report->photo);
        Storage::disk('public')->assertExists($report->photo);

        // Filter by category and status on /reports
        $this->actingAs($citizen)
            ->get('/reports?status=menunggu&category=Saluran+rusak&search=Amblas')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('reports/index')
                ->has('reports.data', 1)
                ->where('filters.category', 'Saluran rusak')
            );

        // Other citizen receives 403
        $this->actingAs($otherCitizen)
            ->get("/reports/{$report->id}")
            ->assertForbidden();

        // Citizen cannot access admin endpoints
        $this->actingAs($citizen)->get('/admin/dashboard')->assertForbidden();
        $this->actingAs($citizen)->get('/admin/reports')->assertForbidden();
        $this->actingAs($citizen)->patch("/admin/reports/{$report->id}/status", [
            'status' => 'diverifikasi',
        ])->assertForbidden();
        $this->actingAs($citizen)->post("/admin/reports/{$report->id}/completion-proof", [
            'notes' => 'Coba manipulasi',
            'proof_photo' => UploadedFile::fake()->image('hack.png'),
        ])->assertForbidden();
    }

    public function test_admin_completion_requires_valid_proof_photo_and_preserves_before_after_evidence(): void
    {
        Storage::fake('public');

        $citizen = User::factory()->create(['role' => 'masyarakat']);
        $admin = User::factory()->create(['role' => 'admin']);

        $initialFile = UploadedFile::fake()->image('sebelum.jpg', 800, 600);
        $initialPath = $initialFile->store('reports', 'public');

        $report = $citizen->reports()->create([
            'title' => 'Sedimentasi Parit Way Halim',
            'category' => 'Sedimentasi',
            'description' => 'Endapan lumpur setinggi 40 cm menyumbat aliran.',
            'photo' => $initialPath,
            'latitude' => -5.3881,
            'longitude' => 105.2764,
            'location_address' => 'Way Halim Permai',
        ]);
        $report->status = 'menunggu';
        $report->save();

        // Transition menunggu -> diverifikasi -> diproses
        $this->actingAs($admin)->patch("/admin/reports/{$report->id}/status", [
            'status' => 'diverifikasi',
            'notes' => 'Terverifikasi valid oleh tim lapangan.',
        ])->assertRedirect();

        $this->actingAs($admin)->patch("/admin/reports/{$report->id}/status", [
            'status' => 'diproses',
            'notes' => 'Regu pengerukan diterjunkan ke lokasi.',
        ])->assertRedirect();

        // Reject transition to 'selesai' WITHOUT proof_photo
        $this->actingAs($admin)
            ->patch("/admin/reports/{$report->id}/status", [
                'status' => 'selesai',
                'notes' => 'Sudah dibersihkan.',
            ])
            ->assertSessionHasErrors(['proof_photo']);

        $this->assertEquals('diproses', $report->fresh()->status);

        // Reject transition to 'selesai' WITH non-image MIME type
        $badFile = UploadedFile::fake()->create('payload.txt', 10, 'text/plain');
        $this->actingAs($admin)
            ->patch("/admin/reports/{$report->id}/status", [
                'status' => 'selesai',
                'notes' => 'Sudah dibersihkan.',
                'proof_photo' => $badFile,
            ])
            ->assertSessionHasErrors(['proof_photo']);

        $this->assertEquals('diproses', $report->fresh()->status);

        // Complete with valid proof image (using _method=patch multipart like Inertia forceFormData)
        $proofImage = UploadedFile::fake()->image('sesudah.png', 1024, 768);
        $this->actingAs($admin)
            ->post("/admin/reports/{$report->id}/status", [
                '_method' => 'patch',
                'status' => 'selesai',
                'notes' => 'Pengerukan sedimen tuntas dan aliran kembali lancar.',
                'proof_photo' => $proofImage,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $fresh = $report->fresh();
        $this->assertEquals('selesai', $fresh->status);
        $this->assertEquals($initialPath, $fresh->photo); // Original citizen photo untouched
        $this->assertNotNull($fresh->completion_photo);
        $this->assertNotEquals($fresh->photo, $fresh->completion_photo);
        $this->assertEquals($admin->id, $fresh->completed_by);
        $this->assertNotNull($fresh->completed_at);
        Storage::disk('public')->assertExists($fresh->completion_photo);

        // Cannot transition out of final 'selesai'
        $this->actingAs($admin)
            ->patch("/admin/reports/{$report->id}/status", [
                'status' => 'diproses',
                'notes' => 'Buka lagi',
            ])
            ->assertSessionHasErrors(['status']);

        // Citizen sees before/after proof on show page
        $this->actingAs($citizen)
            ->get("/reports/{$report->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('reports/show')
                ->where('report.status', 'selesai')
                ->where('report.completion_notes', 'Pengerukan sedimen tuntas dan aliran kembali lancar.')
                ->where('report.completed_by_name', $admin->name)
                ->has('report.photo_url')
                ->has('report.completion_photo_url')
            );

        // Admin updates documentation cleanly & creates audit history record
        $updatedProof = UploadedFile::fake()->image('sesudah-revisi.webp', 800, 600);
        $this->actingAs($admin)
            ->post("/admin/reports/{$report->id}/completion-proof", [
                'notes' => 'Foto tambahan sudut hilir pasca pembersihan.',
                'proof_photo' => $updatedProof,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertEquals(4, $fresh->statusHistories()->count());
        $latestHistory = $fresh->statusHistories()->first();
        $this->assertStringContainsString('[Pembaruan Dokumentasi Perbaikan]', (string) $latestHistory->notes);
        $this->assertNotNull($latestHistory->proof_photo);
    }

    public function test_legacy_completed_report_without_proof_photo_displays_safely(): void
    {
        $citizen = User::factory()->create(['role' => 'masyarakat']);
        $legacyReport = $citizen->reports()->create([
            'title' => 'Laporan Lama Sebelum Fitur Bukti',
            'category' => 'Lainnya',
            'description' => 'Diselesaikan sebelum migrasi foto bukti.',
            'latitude' => -5.42,
            'longitude' => 105.26,
        ]);
        $legacyReport->status = 'selesai';
        $legacyReport->save();

        $this->actingAs($citizen)
            ->get("/reports/{$legacyReport->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('reports/show')
                ->where('report.status', 'selesai')
                ->where('report.completion_photo_url', null)
            );
    }
}

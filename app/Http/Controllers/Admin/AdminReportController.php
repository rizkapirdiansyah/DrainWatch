<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ReportController;
use App\Models\Report;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AdminReportController extends Controller
{
    /**
     * Peta transisi status yang sah sesuai SOP penanganan drainase.
     *
     * @var array<string, array<string>>
     */
    public const VALID_TRANSITIONS = [
        'menunggu' => ['diverifikasi', 'ditolak'],
        'diverifikasi' => ['diproses', 'ditolak'],
        'diproses' => ['selesai', 'diverifikasi', 'ditolak'],
        'selesai' => [], // Status final tuntas
        'ditolak' => ['diverifikasi'], // Dibuka kembali untuk verifikasi ulang
    ];
    /**
     * Tampilkan seluruh daftar laporan pengaduan masyarakat.
     */
    public function index(Request $request): Response
    {
        $baseQuery = Report::query();

        // Hitung statistik untuk filter badge
        $counts = [
            'semua' => (clone $baseQuery)->count(),
            'menunggu' => (clone $baseQuery)->where('status', 'menunggu')->count(),
            'diverifikasi' => (clone $baseQuery)->where('status', 'diverifikasi')->count(),
            'diproses' => (clone $baseQuery)->where('status', 'diproses')->count(),
            'selesai' => (clone $baseQuery)->where('status', 'selesai')->count(),
            'ditolak' => (clone $baseQuery)->where('status', 'ditolak')->count(),
        ];

        $query = Report::with('user')->latest();

        // Filter Status
        $selectedStatus = $request->query('status');
        if ($selectedStatus && in_array($selectedStatus, ['menunggu', 'diverifikasi', 'diproses', 'selesai', 'ditolak'], true)) {
            $query->where('status', $selectedStatus);
        }

        // Filter Kategori
        $selectedCategory = $request->query('category');
        if ($selectedCategory && in_array($selectedCategory, ReportController::CATEGORIES, true)) {
            $query->where('category', $selectedCategory);
        }

        // Filter Pencarian (Judul, deskripsi, alamat, atau nama pelapor)
        $search = $request->query('search');
        if ($search && trim($search) !== '') {
            $searchTerm = trim($search);
            $query->where(function ($q) use ($searchTerm) {
                $q->where('title', 'like', '%'.$searchTerm.'%')
                    ->orWhere('description', 'like', '%'.$searchTerm.'%')
                    ->orWhere('location_address', 'like', '%'.$searchTerm.'%')
                    ->orWhereHas('user', function ($uq) use ($searchTerm) {
                        $uq->where('name', 'like', '%'.$searchTerm.'%')
                            ->orWhere('email', 'like', '%'.$searchTerm.'%');
                    });
            });
        }

        $reports = $query->paginate(10)->withQueryString()->through(fn (Report $report) => [
            'id' => $report->id,
            'title' => $report->title,
            'category' => $report->category,
            'description' => $report->description,
            'photo_url' => $report->photo_url,
            'completion_photo_url' => $report->completion_photo_url,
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

        return Inertia::render('admin/reports/index', [
            'reports' => $reports,
            'counts' => $counts,
            'categories' => ReportController::CATEGORIES,
            'filters' => [
                'status' => $selectedStatus ?? 'semua',
                'category' => $selectedCategory ?? 'semua',
                'search' => $search ?? '',
            ],
        ]);
    }

    /**
     * Tampilkan detail laporan pengaduan beserta riwayat penanganannya.
     */
    public function show(Request $request, Report $report): Response
    {
        $report->load([
            'user',
            'completedBy',
            'statusHistories.user',
        ]);

        $histories = $report->statusHistories->map(fn ($history) => [
            'id' => $history->id,
            'previous_status' => $history->previous_status,
            'new_status' => $history->new_status,
            'notes' => $history->notes,
            'proof_photo_url' => $history->proof_photo_url,
            'created_at' => $history->created_at?->toISOString() ?? now()->toISOString(),
            'created_at_human' => $history->created_at?->diffForHumans() ?? '',
            'created_at_formatted' => $history->created_at?->format('d M Y, H:i') ?? '',
            'officer_name' => $history->user?->name ?? 'Petugas Teknis',
        ]);

        return Inertia::render('admin/reports/show', [
            'report' => [
                'id' => $report->id,
                'title' => $report->title,
                'category' => $report->category,
                'description' => $report->description,
                'photo_url' => $report->photo_url,
            'completion_photo_url' => $report->completion_photo_url,
                'completion_photo_url' => $report->completion_photo_url,
                'completion_notes' => $report->completion_notes,
                'completed_at' => $report->completed_at?->toISOString(),
                'completed_at_formatted' => $report->completed_at?->format('d M Y, H:i'),
                'completed_by_name' => $report->completedBy?->name,
                'latitude' => $report->latitude,
                'longitude' => $report->longitude,
                'location_address' => $report->location_address,
                'status' => $report->status,
                'created_at' => $report->created_at?->toISOString() ?? now()->toISOString(),
                'updated_at' => $report->updated_at?->toISOString() ?? now()->toISOString(),
                'created_at_human' => $report->created_at?->diffForHumans() ?? '',
                'created_at_formatted' => $report->created_at?->format('d M Y, H:i') ?? '',
                'updated_at_formatted' => $report->updated_at?->format('d M Y, H:i') ?? '',
                'reporter' => [
                    'id' => $report->user->id,
                    'name' => $report->user->name,
                    'email' => $report->user->email,
                ],
                'status_histories' => $histories,
            ],
            'categories' => ReportController::CATEGORIES,
        ]);
    }

    /**
     * Perbarui status penanganan laporan dan simpan ke riwayat dengan database transaction.
     */
    public function updateStatus(Request $request, Report $report): RedirectResponse
    {
        Gate::forUser($request->user())->authorize('update', $report);

        $targetStatus = $request->input('status');
        $requiresNotes = in_array($targetStatus, ['ditolak', 'selesai'], true);
        $requiresProofPhoto = $targetStatus === 'selesai';

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:menunggu,diverifikasi,diproses,selesai,ditolak'],
            'notes' => [
                $requiresNotes ? 'required' : 'nullable',
                'string',
                'max:2000',
            ],
            'proof_photo' => [
                $requiresProofPhoto ? 'required' : 'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],
        ], [
            'status.required' => 'Status laporan wajib dipilih.',
            'status.in' => 'Status laporan yang dipilih tidak valid.',
            'notes.required' => $targetStatus === 'selesai'
                ? 'Catatan hasil perbaikan wajib diisi sebagai dokumentasi penyelesaian.'
                : 'Alasan penolakan laporan wajib diisi agar masyarakat mendapatkan kejelasan.',
            'notes.max' => 'Catatan penanganan maksimal 2000 karakter.',
            'proof_photo.required' => 'Foto bukti hasil perbaikan wajib diunggah sebelum menyelesaikan laporan.',
            'proof_photo.image' => 'Foto bukti hasil perbaikan harus berupa file gambar yang valid.',
            'proof_photo.mimes' => 'Format foto bukti yang didukung hanya JPG, JPEG, PNG, atau WEBP.',
            'proof_photo.max' => 'Ukuran foto bukti hasil perbaikan maksimal 5 MB.',
        ]);

        $oldStatus = $report->status;
        $newStatus = $validated['status'];
        $notes = isset($validated['notes']) ? trim((string) $validated['notes']) : null;
        if ($notes === '') {
            $notes = null;
        }

        // Validasi 1: Status tidak boleh sama persis (mencegah duplikasi / histori palsu)
        if ($newStatus === $oldStatus) {
            throw ValidationException::withMessages([
                'status' => 'Status yang dipilih sama dengan status laporan saat ini. Tidak ada perubahan status yang dicatat.',
            ]);
        }

        // Validasi 2: Laporan yang sudah 'selesai' tidak dapat diubah kembali
        if ($oldStatus === 'selesai') {
            throw ValidationException::withMessages([
                'status' => 'Laporan yang telah berstatus Selesai Diperbaiki tidak dapat diubah statusnya lagi karena pekerjaan telah tuntas.',
            ]);
        }

        // Validasi 3: Memastikan transisi status mengikuti SOP alur kerja
        $allowedNextStatuses = self::VALID_TRANSITIONS[$oldStatus] ?? [];
        if (! in_array($newStatus, $allowedNextStatuses, true)) {
            $allowedLabels = implode(', ', array_map(fn ($s) => ucfirst($s), $allowedNextStatuses));
            throw ValidationException::withMessages([
                'status' => "Perubahan status dari '{$oldStatus}' langsung ke '{$newStatus}' tidak diperbolehkan. Transisi yang valid: {$allowedLabels}.",
            ]);
        }

        $proofPath = null;
        if ($request->hasFile('proof_photo')) {
            $proofPath = $request->file('proof_photo')->store('report-proofs', 'public');
            if (! $proofPath) {
                throw ValidationException::withMessages([
                    'proof_photo' => 'Gagal menyimpan file foto bukti perbaikan ke server. Silakan coba lagi.',
                ]);
            }
        }

        // Gunakan database transaction untuk memastikan konsistensi pembaruan status, bukti foto, dan riwayat
        try {
            DB::transaction(function () use ($report, $request, $oldStatus, $newStatus, $notes, $proofPath) {
                $report->status = $newStatus;
                if ($newStatus === 'selesai') {
                    $report->completion_photo = $proofPath;
                    $report->completion_notes = $notes;
                    $report->completed_by = $request->user()->id;
                    $report->completed_at = now();
                }
                $report->save();

                $report->statusHistories()->create([
                    'user_id' => $request->user()->id,
                    'previous_status' => $oldStatus,
                    'new_status' => $newStatus,
                    'notes' => $notes,
                    'proof_photo' => $proofPath,
                ]);
            });
        } catch (\Throwable $e) {
            if ($proofPath) {
                Storage::disk('public')->delete($proofPath);
            }
            throw $e;
        }

        $statusLabels = [
            'menunggu' => 'Menunggu Verifikasi',
            'diverifikasi' => 'Telah Diverifikasi',
            'diproses' => 'Sedang Diproses',
            'selesai' => 'Selesai Diperbaiki',
            'ditolak' => 'Ditolak',
        ];

        $label = $statusLabels[$newStatus] ?? $newStatus;

        return back()->with('success', "Status laporan berhasil diperbarui menjadi '{$label}'.");
    }

    /**
     * Perbarui atau lengkapi dokumentasi foto bukti perbaikan untuk laporan yang telah selesai
     * sambil tetap mencatat riwayat audit perubahan dokumentasi.
     */
    public function updateCompletionProof(Request $request, Report $report): RedirectResponse
    {
        Gate::forUser($request->user())->authorize('update', $report);

        if ($report->status !== 'selesai') {
            throw ValidationException::withMessages([
                'proof_photo' => 'Dokumentasi penyelesaian hanya dapat diperbarui setelah laporan berstatus Selesai Diperbaiki.',
            ]);
        }

        $validated = $request->validate([
            'proof_photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'notes' => ['required', 'string', 'max:2000'],
        ], [
            'proof_photo.required' => 'Foto bukti hasil perbaikan wajib dipilih.',
            'proof_photo.image' => 'File bukti perbaikan harus berupa gambar yang valid.',
            'proof_photo.mimes' => 'Format foto bukti yang didukung hanya JPG, JPEG, PNG, atau WEBP.',
            'proof_photo.max' => 'Ukuran foto bukti hasil perbaikan maksimal 5 MB.',
            'notes.required' => 'Catatan pembaruan dokumentasi wajib diisi.',
            'notes.max' => 'Catatan maksimal 2000 karakter.',
        ]);

        $notes = trim((string) $validated['notes']);
        $proofPath = $request->file('proof_photo')->store('report-proofs', 'public');
        if (! $proofPath) {
            throw ValidationException::withMessages([
                'proof_photo' => 'Gagal menyimpan file foto bukti perbaikan ke server.',
            ]);
        }

        try {
            DB::transaction(function () use ($report, $request, $notes, $proofPath) {
                $report->completion_photo = $proofPath;
                $report->completion_notes = $notes;
                $report->completed_by = $request->user()->id;
                $report->completed_at = now();
                $report->save();

                $report->statusHistories()->create([
                    'user_id' => $request->user()->id,
                    'previous_status' => 'selesai',
                    'new_status' => 'selesai',
                    'notes' => '[Pembaruan Dokumentasi Perbaikan] '.$notes,
                    'proof_photo' => $proofPath,
                ]);
            });
        } catch (\Throwable $e) {
            Storage::disk('public')->delete($proofPath);
            throw $e;
        }

        return back()->with('success', 'Dokumentasi foto bukti hasil perbaikan berhasil diperbarui dan dicatat dalam riwayat.');
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Report;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    /**
     * Daftar kategori permasalahan drainase standar.
     *
     * @var array<string>
     */
    public const CATEGORIES = [
        'Saluran tersumbat',
        'Sedimentasi',
        'Saluran rusak',
        'Luapan air atau banjir',
        'Lainnya',
    ];

    /**
     * Tampilkan daftar riwayat laporan milik pengguna yang sedang login.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $baseQuery = $user->reports();

        // Hitung statistik untuk filter tabs
        $counts = [
            'semua' => (clone $baseQuery)->count(),
            'menunggu' => (clone $baseQuery)->where('status', 'menunggu')->count(),
            'diverifikasi' => (clone $baseQuery)->where('status', 'diverifikasi')->count(),
            'diproses' => (clone $baseQuery)->where('status', 'diproses')->count(),
            'selesai' => (clone $baseQuery)->where('status', 'selesai')->count(),
            'ditolak' => (clone $baseQuery)->where('status', 'ditolak')->count(),
        ];

        $query = (clone $baseQuery)->latest();

        // Filter status jika dipilih dan bukan 'semua'
        $selectedStatus = $request->query('status');
        if ($selectedStatus && in_array($selectedStatus, ['menunggu', 'diverifikasi', 'diproses', 'selesai', 'ditolak'], true)) {
            $query->where('status', $selectedStatus);
        }

        // Filter Kategori jika dipilih dan bukan 'semua'
        $selectedCategory = $request->query('category');
        if ($selectedCategory && in_array($selectedCategory, self::CATEGORIES, true)) {
            $query->where('category', $selectedCategory);
        }

        // Pencarian berdasarkan judul atau lokasi laporan
        $search = $request->query('search');
        if ($search && trim($search) !== '') {
            $term = trim($search);
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', '%'.$term.'%')
                    ->orWhere('location_address', 'like', '%'.$term.'%');
            });
        }

        $reports = $query->paginate(9)->withQueryString()->through(fn ($report) => [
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
        ]);

        return Inertia::render('reports/index', [
            'reports' => $reports,
            'counts' => $counts,
            'categories' => self::CATEGORIES,
            'filters' => [
                'status' => $selectedStatus ?? 'semua',
                'category' => $selectedCategory ?? 'semua',
                'search' => $search ?? '',
            ],
        ]);
    }

    /**
     * Tampilkan detail laporan pengaduan drainase.
     */
    public function show(Request $request, Report $report): Response
    {
        // Otorisasi: Pengguna hanya boleh melihat laporan miliknya sendiri (atau admin)
        if (! $request->user()->isAdmin() && $report->user_id !== $request->user()->id) {
            abort(403, 'Anda tidak memiliki hak akses untuk melihat laporan ini.');
        }

        $report->load(['statusHistories.user', 'completedBy']);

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

        return Inertia::render('reports/show', [
            'report' => [
                'id' => $report->id,
                'title' => $report->title,
                'category' => $report->category,
                'description' => $report->description,
                'photo_url' => $report->photo_url,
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
                'status_histories' => $histories,
            ],
        ]);
    }

    /**
     * Tampilkan formulir pembuatan laporan pengaduan drainase.
     */
    public function create(): Response
    {
        return Inertia::render('reports/create', [
            'categories' => self::CATEGORIES,
        ]);
    }

    /**
     * Simpan laporan baru ke database.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'in:'.implode(',', self::CATEGORIES)],
            'description' => ['required', 'string', 'max:3000'],
            'photo' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'location_address' => ['nullable', 'string', 'max:500'],
        ], [
            'title.required' => 'Judul laporan wajib diisi.',
            'title.max' => 'Judul laporan maksimal 255 karakter.',
            'category.required' => 'Kategori permasalahan wajib dipilih.',
            'category.in' => 'Kategori permasalahan yang dipilih tidak valid.',
            'description.required' => 'Deskripsi permasalahan drainase wajib diisi.',
            'photo.image' => 'File bukti harus berupa gambar.',
            'photo.mimes' => 'Format foto yang didukung: JPEG, PNG, JPG, atau WebP.',
            'photo.max' => 'Ukuran foto maksimal adalah 5MB.',
            'latitude.required' => 'Titik koordinat latitude wajib ditentukan pada peta.',
            'longitude.required' => 'Titik koordinat longitude wajib ditentukan pada peta.',
        ]);

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('reports', 'public');
        }

        $report = $request->user()->reports()->make([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'description' => $validated['description'],
            'photo' => $photoPath,
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'location_address' => $validated['location_address'] ?? null,
        ]);
        $report->status = 'menunggu';
        $report->save();

        $user = $request->user();
        $redirectUrl = $user->currentTeam
            ? route('dashboard', $user->currentTeam->slug)
            : '/';

        return redirect($redirectUrl)->with('success', 'Laporan drainase berhasil dikirim dan sedang menunggu verifikasi.');
    }
}

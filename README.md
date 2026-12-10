# DrainWatch — Sistem Pengaduan & Pemantauan Drainase Perkotaan

DrainWatch adalah platform berbasis web untuk memfasilitasi pelaporan kondisi saluran drainase rusak, tersumbat, atau meluap oleh masyarakat kepada dinas/petugas teknis terkait secara transparan, berbasis data geospasial presisi, dan akuntabel.

---

## 1. Deskripsi Masalah & Tujuan Aplikasi

### Permasalahan

- Saluran drainase yang tersumbat sampah, sedimentasi lumpur tebal, atau struktur fisik yang rusak kerap menjadi penyebab utama genangan dan banjir saat musim penghujan di kawasan perkotaan.
- Pelaporan konvensional seringkali tidak menyertakan koordinat titik lokasi yang akurat, menyulitkan petugas survei lapangan untuk menemukan lokasi pasti permasalahan.
- Masyarakat sering tidak mendapatkan kepastian atau transparansi terkait perkembangan penanganan atas laporan yang telah mereka sampaikan.

### Tujuan

- Menyediakan saluran pengaduan publik yang mudah digunakan warga melalui antarmuka peta interaktif OpenStreetMap untuk menentukan titik koordinat latitude dan longitude secara presisi.
- Mendukung dokumentasi visual kondisi lapangan melalui pengunggahan foto bukti.
- Memberikan transparansi alur kerja (_tracking timeline_) mulai dari penerimaan laporan, verifikasi, pengerjaan fisik di lapangan, hingga tuntas diperbaiki.
- Membantu dinas teknis mengelola, memfilter, dan menindaklanjuti pengaduan secara terpusat dengan Standar Operasional Prosedur (SOP) status yang ketat.

---

## 2. Fitur Utama Aplikasi

### A. Fitur Masyarakat (Warga)

1. **Autentikasi & Profil**: Pendaftaran akun warga, verifikasi email, login, dan pengelolaan profil.
2. **Dashboard Warga**: Ringkasan statistik jumlah laporan pribadi, status penanganan terkini, dan akses cepat ke riwayat pengaduan.
3. **Formulir Buat Laporan**:
    - Pemilihan kategori permasalahan drainase:
        - Saluran tersumbat
        - Sedimentasi
        - Saluran rusak
        - Luapan air atau banjir
        - Lainnya
    - Judul dan deskripsi detail permasalahan.
    - Peta interaktif Leaflet / OpenStreetMap dengan kemampuan:
        - Klik peta untuk memilih titik koordinat.
        - Menggeser (_drag_) marker dengan pembaruan koordinat real-time.
        - Fitur deteksi lokasi GPS perangkat.
        - Reset titik lokasi.
    - Unggah foto bukti kondisi drainase (validasi tipe file JPG/JPEG/PNG, batas ukuran maks 5 MB).
4. **Riwayat & Detail Pengaduan**:
    - Daftar riwayat pengaduan dengan filter status dan pencarian judul.
    - Tampilan detail laporan: foto kondisi, koordinat geografis, tautan navigasi ke Google Maps / OSM.
    - **Timeline Status Real-time**: Memantau tahapan penanganan secara transparan beserta catatan resmi dan nama petugas yang menindaklanjuti.
5. **Keamanan Akses Data**: Pengguna hanya dapat mengakses laporan miliknya sendiri (terproteksi otorisasi backend).

### B. Fitur Administrator / Petugas Teknis

1. **Dashboard Statistik Admin**:
    - Ringkasan metrik total laporan masuk, laporan menunggu verifikasi, diverifikasi, sedang diproses di lapangan, selesai, dan ditolak.
2. **Manajemen Pengaduan Seluruh Warga**:
    - Tabel terpusat pengaduan masyarakat.
    - Filter multikriteria: berdasarkan status dan kategori drainase.
    - Pencarian berdasarkan judul pengaduan dan nama pelapor.
    - Penomoran halaman (_pagination_).
3. **Detail & Tindak Lanjut Penanganan**:
    - Informasi lengkap pelapor (nama dan email terdaftar).
    - Pratinjau foto dan peta lokasi titik masalah.
    - Formulir pembaruan status berbasis SOP transisi:
        - `menunggu` $\rightarrow$ `diverifikasi` atau `ditolak`
        - `diverifikasi` $\rightarrow$ `diproses` atau `ditolak`
        - `diproses` $\rightarrow$ `selesai`, `diverifikasi`, atau `ditolak`
        - `ditolak` $\rightarrow$ `diverifikasi` (pembukaan kembali dengan alasan teknis)
        - `selesai` $\rightarrow$ **Status Final (Terkunci)**
    - Validasi alasan penolakan: Penolakan laporan wajib menyertakan catatan resmi.
    - Riwayat catatan tindak lanjut tercatat secara kronologis dalam basis data atomik (`DB::transaction`).

---

## 3. Teknologi yang Digunakan

- **Backend**: Laravel 12 / 13 (PHP 8.2+)
- **Frontend SPA**: React 19 dengan Inertia.js v3
- **Bahasa Pemrograman**: TypeScript & PHP
- **Styling**: Tailwind CSS v4 & Lucide Icons (desain Hallmark)
- **Pemetaan Geospasial**: Leaflet.js & OpenStreetMap
- **Database**: MySQL 8.0+
- **Build Tool**: Vite & Rolldown

---

## 4. Persyaratan Instalasi

Pastikan lingkungan lokal telah terpasang:

- PHP >= 8.2 (dengan ekstensi `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `curl`)
- Composer >= 2.x
- Node.js >= 20.x dan npm
- MySQL Server >= 8.0 (atau via Laragon / XAMPP)

---

## 5. Panduan Instalasi & Menjalankan Aplikasi

### 1. Kloning Repositori

```bash
git clone https://github.com/username/drainwatch.git
cd drainwatch
```

### 2. Instalasi Dependensi Backend & Frontend

```bash
composer install
npm install
```

### 3. Konfigurasi Lingkungan (`.env`)

Salin berkas `.env.example` ke `.env`:

```bash
cp .env.example .env
php artisan key:generate
```

Sesuaikan konfigurasi koneksi database MySQL pada berkas `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=drainwatch
DB_USERNAME=root
DB_PASSWORD=
```

Pastikan tautan penyimpanan publik aktif agar foto laporan dapat diakses:

```bash
php artisan storage:link
```

### 4. Eksekusi Migrasi Database

Jalankan migrasi skema tabel (User, Report, ReportStatusHistory):

```bash
php artisan migrate
```

### 5. Konfigurasi Akun Administrator Secara Aman

DrainWatch menyediakan perintah Artisan bawaan untuk mengonfigurasi akun administrator dengan hashing standar industri tanpa risiko eksposur kata sandi plaintext:

```bash
# Menjadikan user sebagai admin dan mengatur kata sandi secara rahasia:
php artisan drainwatch:manage-admin admin@drainwatch.id
```

Perintah di atas akan meminta kata sandi baru secara interaktif dan tersembunyi (_hidden secret input_), memvalidasi kecocokan konfirmasi, serta menolak kata sandi umum yang tidak aman.

Untuk mengunci akun admin dari login kata sandi (menggunakan token hash acak 32-karakter):

```bash
php artisan drainwatch:manage-admin admin@drainwatch.id --lock
```

### 6. Menjalankan Server Pengembangan

Jalankan server Laravel dan Vite asset compiler:

```bash
# Terminal 1: Laravel Backend
php artisan serve

# Terminal 2: Vite Dev Server
npm run dev
```

Aplikasi dapat diakses melalui peramban di `http://127.0.0.1:8000` (atau `http://drainwatch.test` jika menggunakan Laragon Virtual Host).

---

## 6. Struktur Direktori Utama

```text
drainwatch/
├── app/
│   ├── Actions/Fortify/          # Logika registrasi & sanitasi role
│   ├── Console/Commands/         # Perintah CLI (drainwatch:manage-admin)
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Admin/            # AdminDashboardController & AdminReportController
│   │   │   ├── DashboardController.php
│   │   │   └── ReportController.php
│   │   └── Middleware/           # EnsureAdmin & HandleInertiaRequests
│   ├── Models/                   # User, Report, ReportStatusHistory
│   └── Policies/                 # Kebijakan otorisasi ReportPolicy
├── database/
│   └── migrations/               # Skema tabel users, reports, status_histories
├── resources/
│   ├── css/                      # Desain CSS & tema Hallmark
│   └── js/
│       ├── components/           # LocationPickerMap, ReportStatusTimeline, UI elements
│       ├── layouts/              # AppLayout, AuthLayout, AdminSidebar
│       ├── pages/
│       │   ├── admin/            # Halaman Admin (dashboard, reports index & show)
│       │   ├── reports/          # Halaman Warga (create, index, show)
│       │   └── dashboard.tsx     # Dashboard Warga
│       └── types/                # Definisi TypeScript antarmuka data
└── routes/
    └── web.php                   # Definisi route terproteksi middleware
```

---

## 7. Pemeriksaan Mutu & Standar Keamanan Kode

Aplikasi DrainWatch telah diverifikasi melalui pengujian komprehensif:

```bash
# Pemeriksaan Tipe TypeScript
npm run types:check

# Pemeriksaan Format & Linter Kode
npm run check

# Kompilasi Aset Produksi
npm run build
```

Seluruh pengujian menunjukkan **0 kesalahan tipe**, **0 kesalahan linter**, dan build produksi berhasil dikompilasi secara optimal.

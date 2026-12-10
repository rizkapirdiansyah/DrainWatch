import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Camera,
    CheckCircle2,
    Compass,
    Construction,
    Droplets,
    Layers,
    MapPin,
    Moon,
    Radio,
    ShieldCheck,
    Sun,
    Waves,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import {
    ReportsOverviewMap,
    type MapReportPoint,
} from '@/components/ReportsOverviewMap';
import { TextReveal } from '@/components/text-reveal';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import { dashboard, login, register } from '@/routes';

interface WelcomeProps {
    publicStats?: {
        total: number;
        selesai: number;
        aktif: number;
    };
    publicMapReports?: MapReportPoint[];
}

const PROBLEM_TYPES = [
    {
        code: 'CAT-01',
        title: 'Saluran Tersumbat',
        description:
            'Penumpukan sampah padat, limbah rumah tangga, atau ranting yang menyumbat aliran parit dan gorong-gorong.',
        icon: Layers,
    },
    {
        code: 'CAT-02',
        title: 'Sedimentasi',
        description:
            'Pendangkalan dasar saluran akibat endapan lumpur dan pasir yang menurunkan kapasitas tampung air hujan.',
        icon: Waves,
    },
    {
        code: 'CAT-03',
        title: 'Saluran Rusak',
        description:
            'Dinding beton retak, amblas, tanggul tergerus, atau tutup bak kontrol pecah yang membahayakan lingkungan.',
        icon: Construction,
    },
    {
        code: 'CAT-04',
        title: 'Luapan Air / Banjir',
        description:
            'Titik genangan berulang maupun luapan air ke permukaan jalan akibat penyempitan jalur pembuangan hilir.',
        icon: Droplets,
    },
];

const WORKFLOW_STEPS = [
    {
        step: '01',
        title: 'Pin Koordinat & Foto Awal',
        body: 'Warga menandai titik saluran tepat pada peta OpenStreetMap dengan dukungan GPS serta mengunggah foto kondisi lapangan.',
    },
    {
        step: '02',
        title: 'Verifikasi Petugas Teknis',
        body: 'Tim dinas memeriksa validitas titik koordinat, kategori kerusakan, dan menetapkan antrean prioritas lapangan.',
    },
    {
        step: '03',
        title: 'Penanganan & Log Riwayat',
        body: 'Regu lapangan melaksanakan pengerukan atau perbaikan struktur dengan pencatatan setiap pembaruan status.',
    },
    {
        step: '04',
        title: 'Foto Bukti Penyelesaian',
        body: 'Admin mengunggah foto dokumentasi kondisi setelah diperbaiki agar warga dapat membandingkan hasil sebelum & sesudah.',
    },
];

export default function Welcome({
    publicStats = { total: 0, selesai: 0, aktif: 0 },
    publicMapReports = [],
}: WelcomeProps) {
    const { auth, currentTeam } = usePage().props;
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isAdmin = auth.user?.role === 'admin';
    const dashboardUrl = isAdmin
        ? '/admin/dashboard'
        : currentTeam
          ? dashboard(currentTeam.slug)
          : '/login';

    return (
        <>
            <Head title="DrainWatch — Pantau Drainase, Bangun Lingkungan Lebih Baik." />

            <div className="min-h-dvh w-full overflow-x-clip bg-background text-foreground">
                {/* Sticky Top Navigation */}
                <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                        <Link
                            href="/"
                            className="inline-flex items-center focus-visible:outline-none"
                        >
                            <AppLogo subtitle="Environmental GIS" />
                        </Link>

                        <nav
                            aria-label="Navigasi Landing Page"
                            className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex"
                        >
                            <a
                                href="#peta-gis"
                                className="transition-colors hover:text-foreground"
                            >
                                Peta Sebaran
                            </a>
                            <a
                                href="#alur-kerja"
                                className="transition-colors hover:text-foreground"
                            >
                                Alur Penanganan
                            </a>
                            <a
                                href="#kategori"
                                className="transition-colors hover:text-foreground"
                            >
                                Kategori Masalah
                            </a>
                        </nav>

                        <div className="flex items-center gap-2.5">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                    updateAppearance(
                                        resolvedAppearance === 'dark'
                                            ? 'light'
                                            : 'dark',
                                    )
                                }
                                aria-label="Ubah tema"
                                className="size-9 rounded-xl border border-border/70"
                            >
                                {resolvedAppearance === 'dark' ? (
                                    <Sun className="size-4" />
                                ) : (
                                    <Moon className="size-4" />
                                )}
                            </Button>

                            {auth.user ? (
                                <Button
                                    asChild
                                    className="h-9 rounded-xl px-4 font-semibold"
                                >
                                    <Link href={dashboardUrl}>
                                        {isAdmin
                                            ? 'Command Center'
                                            : 'Buka Dashboard'}
                                        <ArrowRight className="ml-1.5 size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="hidden h-9 rounded-xl px-4 font-semibold sm:inline-flex"
                                    >
                                        <Link href={login()}>Masuk</Link>
                                    </Button>
                                    <Button
                                        asChild
                                        className="h-9 rounded-xl px-4 font-semibold"
                                    >
                                        <Link href={register()}>
                                            Daftar Warga
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Hero GIS Showcase */}
                <section className="dw-topo-surface relative border-b border-slate-800/80 text-white">
                    <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
                        <div className="space-y-6 lg:col-span-6">
                            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-cyan-300">
                                <Radio className="size-3.5" />
                                <span>
                                    PLATFORM GIS PELAPORAN DRAINASE REAL-TIME
                                </span>
                            </div>

                            <div className="space-y-4">
                                <TextReveal
                                    as="h1"
                                    text="Pantau Drainase, Bangun Lingkungan Lebih Baik."
                                    className="text-3xl leading-[1.12] font-extrabold tracking-tight text-white sm:text-5xl"
                                />
                                <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                                    DrainWatch menghubungkan warga dan tim
                                    teknis dinas melalui pelaporan kerusakan
                                    saluran air berbasis koordinat
                                    OpenStreetMap, riwayat status transparan,
                                    serta dokumentasi foto sebelum & sesudah
                                    perbaikan.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                                <Button
                                    asChild
                                    size="lg"
                                    className="h-12 rounded-xl bg-cyan-500 px-6 text-sm font-bold text-slate-950 shadow-none hover:bg-cyan-400"
                                >
                                    <Link
                                        href={
                                            auth.user
                                                ? isAdmin
                                                    ? '/admin/reports'
                                                    : '/reports/create'
                                                : login()
                                        }
                                    >
                                        <MapPin className="mr-2 size-4" />
                                        {auth.user && !isAdmin
                                            ? 'Buat Laporan Drainase'
                                            : 'Laporkan Titik Bermasalah'}
                                    </Link>
                                </Button>

                                {!auth.user && (
                                    <Button
                                        asChild
                                        size="lg"
                                        variant="outline"
                                        className="h-12 rounded-xl border-white/20 bg-white/5 px-6 text-sm font-semibold text-white hover:bg-white/10 hover:text-white"
                                    >
                                        <Link href={login()}>
                                            Masuk Warga / Petugas
                                            <ArrowRight className="ml-2 size-4" />
                                        </Link>
                                    </Button>
                                )}
                            </div>

                            {/* Real DB Operational Metrics */}
                            <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
                                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                                    <p className="font-mono text-[11px] text-slate-400 uppercase">
                                        Titik Terdata
                                    </p>
                                    <p className="mt-1 font-mono text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                                        {publicStats.total}
                                    </p>
                                </div>
                                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                                    <p className="font-mono text-[11px] text-slate-400 uppercase">
                                        Dalam Pantauan
                                    </p>
                                    <p className="mt-1 font-mono text-2xl font-extrabold text-cyan-300 tabular-nums sm:text-3xl">
                                        {publicStats.aktif}
                                    </p>
                                </div>
                                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                                    <p className="font-mono text-[11px] text-slate-400 uppercase">
                                        Tuntas Diperbaiki
                                    </p>
                                    <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-400 tabular-nums sm:text-3xl">
                                        {publicStats.selesai}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Interactive GIS Map Showcase */}
                        <div id="peta-gis" className="lg:col-span-6">
                            <div className="overflow-hidden rounded-2xl border border-white/15 bg-slate-950/80 p-3 shadow-2xl backdrop-blur-md sm:p-4">
                                <div className="mb-3 flex items-center justify-between gap-3 px-1">
                                    <div className="flex items-center gap-2">
                                        <span className="size-2.5 rounded-full bg-emerald-400" />
                                        <span className="font-mono text-xs font-semibold text-slate-100">
                                            PETA SEBARAN GIS DRAINWATCH
                                        </span>
                                    </div>
                                    <span className="font-mono text-[11px] text-cyan-300">
                                        OpenStreetMap Layer
                                    </span>
                                </div>

                                <ReportsOverviewMap
                                    reports={publicMapReports}
                                    height={370}
                                    disableDetailButton
                                    showStatusFilter
                                    emptyTitle="Peta wilayah siap menerima laporan"
                                    emptyDescription="Titik laporan warga yang masuk akan otomatis muncul pada peta sebaran wilayah."
                                    className="[&_button]:text-slate-200"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Workflow Transparency Section */}
                <section
                    id="alur-kerja"
                    className="border-b border-border/80 bg-background py-16 lg:py-20"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="max-w-2xl space-y-3">
                            <span className="font-mono text-xs font-semibold tracking-wider text-primary uppercase">
                                Alur Kerja Terstandar
                            </span>
                            <TextReveal
                                as="h2"
                                text="Dari laporan koordinat hingga bukti foto selesai diperbaiki."
                                className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
                            />
                            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                                Setiap laporan mengikuti tahapan verifikasi yang
                                dapat dilacak warga dengan catatan petugas dan
                                dokumentasi foto hasil perbaikan di akhir
                                penanganan.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {WORKFLOW_STEPS.map((item) => (
                                <div
                                    key={item.step}
                                    className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 transition-transform duration-200 hover:-translate-y-0.5 hover:border-primary/40"
                                >
                                    <div>
                                        <div className="mb-4 flex items-center justify-between">
                                            <span className="font-mono text-xs font-bold tracking-wider text-primary">
                                                TAHAP {item.step}
                                            </span>
                                            <span className="size-2 rounded-full bg-primary/40 transition-colors group-hover:bg-primary" />
                                        </div>
                                        <h3 className="text-base font-bold text-foreground">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                            {item.body}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Problem Categories & Benefits */}
                <section id="kategori" className="bg-muted/35 py-16 lg:py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                            <div className="max-w-2xl space-y-2.5">
                                <span className="font-mono text-xs font-semibold tracking-wider text-primary uppercase">
                                    Klasifikasi Pengaduan
                                </span>
                                <TextReveal
                                    as="h2"
                                    text="Empat kategori gangguan drainase yang dipantau petugas."
                                    className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
                                />
                            </div>
                            <Button
                                asChild
                                variant="outline"
                                className="w-fit rounded-xl font-semibold"
                            >
                                <Link
                                    href={
                                        auth.user ? '/reports/create' : login()
                                    }
                                >
                                    Mulai Laporkan Kondisi
                                    <ArrowRight className="ml-1.5 size-4" />
                                </Link>
                            </Button>
                        </div>

                        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {PROBLEM_TYPES.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.code}
                                        className="rounded-2xl border border-border/80 bg-card p-6 transition-transform duration-200 hover:-translate-y-0.5 hover:border-primary/35"
                                    >
                                        <div className="mb-4 flex items-center justify-between">
                                            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                <Icon className="size-5" />
                                            </div>
                                            <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                                                {item.code}
                                            </span>
                                        </div>
                                        <h3 className="text-base font-bold text-foreground">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                            {item.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Value Highlight Strip */}
                        <div className="mt-10 grid gap-4 rounded-2xl border border-border/80 bg-card p-6 md:grid-cols-3 md:p-8">
                            <div className="flex items-start gap-3.5">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400">
                                    <Compass className="size-5" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-foreground">
                                        Akurasi Spasial Tanpa Tebakan
                                    </h4>
                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                        Petugas langsung melihat titik lintang
                                        dan bujur tepat di lokasi parit atau
                                        gorong-gorong bermasalah.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3.5">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                                    <Camera className="size-5" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-foreground">
                                        Bukti Perbaikan Sebelum & Sesudah
                                    </h4>
                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                        Status selesai mewajibkan petugas
                                        mengunggah foto kondisi terbaru sebagai
                                        jaminan kualitas pekerjaan.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3.5">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-600 dark:text-blue-400">
                                    <ShieldCheck className="size-5" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-foreground">
                                        Privasi & Kontrol Akses Ketat
                                    </h4>
                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                        Riwayat laporan detail hanya dapat
                                        diakses oleh pelapor terkait dan petugas
                                        berwenang.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Professional DrainWatch Footer */}
                <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
                    <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
                        <div className="space-y-2">
                            <AppLogo
                                inverted
                                subtitle="Pantau Drainase, Bangun Lingkungan Lebih Baik."
                            />
                            <p className="max-w-md text-xs leading-relaxed text-slate-400">
                                Platform pelaporan dan pemantauan infrastruktur
                                drainase berbasis Sistem Informasi Geografis
                                untuk respons lapangan yang terukur dan
                                transparan.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-300">
                            <Link
                                href={login()}
                                className="inline-flex items-center gap-1.5 transition-colors hover:text-cyan-300"
                            >
                                <CheckCircle2 className="size-3.5 text-cyan-400" />
                                Masuk Akun
                            </Link>
                            <Link
                                href={register()}
                                className="transition-colors hover:text-cyan-300"
                            >
                                Daftar Warga
                            </Link>
                            <a
                                href="#peta-gis"
                                className="transition-colors hover:text-cyan-300"
                            >
                                Peta GIS
                            </a>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}

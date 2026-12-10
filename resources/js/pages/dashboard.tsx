import { Head, Link, setLayoutProps, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Camera,
    CheckCircle2,
    Clock,
    Compass,
    ExternalLink,
    History,
    MapPin,
    PlusCircle,
    ShieldCheck,
    Wrench,
} from 'lucide-react';
import React from 'react';
import { EmptyState } from '@/components/empty-state';
import { ReportStatusBadge } from '@/components/report-status-badge';
import {
    ReportsOverviewMap,
    type MapReportPoint,
} from '@/components/ReportsOverviewMap';
import { TextReveal } from '@/components/text-reveal';
import { Button } from '@/components/ui/button';
import type { ReportStatusType } from '@/lib/report-status';

interface DashboardReportItem {
    id: number;
    title: string;
    category: string;
    description: string;
    photo_url: string | null;
    latitude: number;
    longitude: number;
    location_address: string | null;
    status: ReportStatusType;
    created_at: string;
    created_at_human: string;
}

interface CitizenDashboardProps {
    stats: {
        total: number;
        menunggu: number;
        diverifikasi: number;
        diproses: number;
        selesai: number;
        ditolak: number;
    };
    recentReports: DashboardReportItem[];
    mapReports: MapReportPoint[];
}

export default function Dashboard({
    stats,
    recentReports,
    mapReports,
}: CitizenDashboardProps) {
    const { auth } = usePage().props;
    const user = auth.user;

    setLayoutProps({
        breadcrumbs: [{ title: 'Ringkasan GIS Warga', href: '#' }],
    });

    const activeCount = stats.menunggu + stats.diverifikasi + stats.diproses;
    const completionRate =
        stats.total > 0 ? Math.round((stats.selesai / stats.total) * 100) : 0;

    return (
        <>
            <Head title="Dashboard Masyarakat - DrainWatch" />

            <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Hydro-GIS Citizen Welcome Command Banner */}
                <section className="dw-topo-surface relative overflow-hidden rounded-2xl border border-slate-800/80 p-6 text-white sm:p-8">
                    <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12">
                        <div className="space-y-3 lg:col-span-7">
                            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-cyan-300">
                                <Compass className="size-3.5" />
                                <span>PORTAL PELAPORAN MASYARAKAT</span>
                            </div>

                            <TextReveal
                                as="h1"
                                text={`Halo, ${user?.name ?? 'Warga'}. Pantau seluruh titik drainase Anda.`}
                                className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                            />

                            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
                                Laporkan penyumbatan parit, sedimentasi, atau
                                luapan air lengkap dengan koordinat lokasi dan
                                pantau proses perbaikan hingga bukti foto
                                selesai diunggah petugas.
                            </p>

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Button
                                    asChild
                                    className="h-11 rounded-xl bg-cyan-500 px-5 font-bold text-slate-950 shadow-none hover:bg-cyan-400"
                                >
                                    <Link href="/reports/create">
                                        <PlusCircle className="mr-2 size-4" />
                                        Buat Laporan Baru
                                    </Link>
                                </Button>

                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-11 rounded-xl border-white/20 bg-white/5 px-5 font-semibold text-white hover:bg-white/10 hover:text-white"
                                >
                                    <Link href="/reports">
                                        <History className="mr-2 size-4" />
                                        Semua Riwayat Laporan
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        {/* Integrated Telemetry Strip (Replaces generic 4-card stack) */}
                        <div className="rounded-2xl border border-white/12 bg-slate-950/60 p-5 backdrop-blur-md lg:col-span-5">
                            <div className="flex items-center justify-between border-b border-white/10 pb-3">
                                <span className="font-mono text-xs font-semibold text-slate-200 uppercase">
                                    Ringkasan Status Anda
                                </span>
                                <span className="font-mono text-xs font-bold text-emerald-400 tabular-nums">
                                    {completionRate}% Tuntas
                                </span>
                            </div>

                            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                                <div className="rounded-xl bg-white/[0.04] p-2.5">
                                    <p className="font-mono text-lg font-extrabold text-white tabular-nums sm:text-xl">
                                        {stats.total}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                        Total
                                    </p>
                                </div>
                                <div className="rounded-xl bg-amber-500/10 p-2.5 ring-1 ring-amber-400/20">
                                    <p className="font-mono text-lg font-extrabold text-amber-300 tabular-nums sm:text-xl">
                                        {stats.menunggu}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-amber-200/80">
                                        Menunggu
                                    </p>
                                </div>
                                <div className="rounded-xl bg-blue-500/10 p-2.5 ring-1 ring-blue-400/20">
                                    <p className="font-mono text-lg font-extrabold text-sky-300 tabular-nums sm:text-xl">
                                        {stats.diverifikasi + stats.diproses}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-sky-200/80">
                                        Diproses
                                    </p>
                                </div>
                                <div className="rounded-xl bg-emerald-500/10 p-2.5 ring-1 ring-emerald-400/20">
                                    <p className="font-mono text-lg font-extrabold text-emerald-300 tabular-nums sm:text-xl">
                                        {stats.selesai}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-emerald-200/80">
                                        Selesai
                                    </p>
                                </div>
                            </div>

                            {/* Segmented Ratio Bar */}
                            <div className="mt-4 space-y-1.5">
                                <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
                                    {stats.total > 0 && (
                                        <>
                                            <div
                                                style={{
                                                    width: `${(stats.selesai / stats.total) * 100}%`,
                                                }}
                                                className="bg-emerald-400"
                                            />
                                            <div
                                                style={{
                                                    width: `${(stats.diproses / stats.total) * 100}%`,
                                                }}
                                                className="bg-blue-400"
                                            />
                                            <div
                                                style={{
                                                    width: `${(stats.diverifikasi / stats.total) * 100}%`,
                                                }}
                                                className="bg-cyan-400"
                                            />
                                            <div
                                                style={{
                                                    width: `${(stats.menunggu / stats.total) * 100}%`,
                                                }}
                                                className="bg-amber-400"
                                            />
                                        </>
                                    )}
                                </div>
                                <p className="text-[11px] text-slate-400">
                                    {activeCount > 0
                                        ? `${activeCount} laporan masih dalam alur penanganan petugas.`
                                        : stats.total > 0
                                          ? 'Seluruh laporan aktif Anda telah selesai ditinjau.'
                                          : 'Belum ada laporan yang dikirim.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Main GIS Spatial & Timeline Workspace */}
                <div className="grid gap-6 xl:grid-cols-12">
                    {/* Left: Map + Recent Reports */}
                    <div className="space-y-6 xl:col-span-8">
                        {/* Interactive GIS Map */}
                        <div className="rounded-2xl border border-border/80 bg-card p-5">
                            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h2 className="text-base font-bold text-foreground">
                                        Peta Sebaran Titik Laporan Saya
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Klik penanda pada peta untuk melihat
                                        ringkasan dan menuju detail laporan.
                                    </p>
                                </div>
                                <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-2.5 py-1 font-mono text-[11px] font-semibold text-foreground tabular-nums">
                                    <MapPin className="size-3.5 text-primary" />
                                    {mapReports.length} Titik GIS
                                </span>
                            </div>

                            <ReportsOverviewMap
                                reports={mapReports}
                                detailBasePath="/reports"
                                height={360}
                                emptyTitle="Belum ada koordinat laporan pribadi"
                                emptyDescription="Buat laporan baru dengan menentukan titik lokasi saluran agar muncul di peta Anda."
                            />
                        </div>

                        {/* Latest Citizen Reports */}
                        <div className="rounded-2xl border border-border/80 bg-card p-5">
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-bold text-foreground">
                                        Laporan Terbaru Anda
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Pembaruan status terkini dan akses ke
                                        dokumentasi penanganan.
                                    </p>
                                </div>
                                <Link
                                    href="/reports"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                                >
                                    <span>Lihat Semua</span>
                                    <ArrowRight className="size-3.5" />
                                </Link>
                            </div>

                            {recentReports.length === 0 ? (
                                <EmptyState
                                    icon={MapPin}
                                    title="Belum ada laporan drainase"
                                    description="Mulai laporkan saluran tersumbat, sedimentasi, atau genangan di sekitar Anda agar segera ditindaklanjuti petugas."
                                    action={
                                        <Button asChild className="rounded-xl">
                                            <Link href="/reports/create">
                                                Buat Laporan Pertama
                                            </Link>
                                        </Button>
                                    }
                                />
                            ) : (
                                <div className="divide-y divide-border/70">
                                    {recentReports.slice(0, 6).map((report) => (
                                        <div
                                            key={report.id}
                                            className="group flex flex-col gap-3.5 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="flex min-w-0 items-start gap-3.5">
                                                <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-border/80 bg-muted">
                                                    {report.photo_url ? (
                                                        <img
                                                            src={
                                                                report.photo_url
                                                            }
                                                            alt={report.title}
                                                            className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
                                                        />
                                                    ) : (
                                                        <div className="flex size-full items-center justify-center text-muted-foreground/60">
                                                            <MapPin className="size-5" />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1 space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                                                            #DW-
                                                            {String(
                                                                report.id,
                                                            ).padStart(4, '0')}
                                                        </span>
                                                        <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
                                                            {report.category}
                                                        </span>
                                                        <ReportStatusBadge
                                                            status={
                                                                report.status
                                                            }
                                                            short
                                                        />
                                                    </div>

                                                    <Link
                                                        href={`/reports/${report.id}`}
                                                        className="block truncate text-sm font-bold text-foreground transition-colors group-hover:text-primary"
                                                    >
                                                        {report.title}
                                                    </Link>

                                                    <p className="truncate text-xs text-muted-foreground">
                                                        {report.location_address ||
                                                            `${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}`}{' '}
                                                        ·{' '}
                                                        {
                                                            report.created_at_human
                                                        }
                                                    </p>
                                                </div>
                                            </div>

                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                                className="h-9 shrink-0 rounded-xl font-semibold"
                                            >
                                                <Link
                                                    href={`/reports/${report.id}`}
                                                >
                                                    <span>Detail</span>
                                                    <ExternalLink className="ml-1.5 size-3.5" />
                                                </Link>
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Sidebar Info: SOP Pipeline & Guidelines */}
                    <div className="space-y-6 xl:col-span-4">
                        {/* Handling Workflow Card */}
                        <div className="rounded-2xl border border-border/80 bg-card p-5">
                            <h2 className="text-base font-bold text-foreground">
                                Alur Penanganan Resmi
                            </h2>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Setiap laporan melalui 4 tahap teraudit hingga
                                foto bukti perbaikan diterbitkan.
                            </p>

                            <div className="mt-5 space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-400">
                                        <Clock className="size-4" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-foreground">
                                            1. Menunggu Verifikasi
                                        </p>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            Laporan baru masuk antrean tinjauan
                                            tim teknis dinas.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/12 text-sky-600 dark:text-sky-400">
                                        <ShieldCheck className="size-4" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-foreground">
                                            2. Diverifikasi Petugas
                                        </p>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            Titik koordinat dan kondisi foto
                                            dinyatakan valid untuk ditangani.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-400">
                                        <Wrench className="size-4" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-foreground">
                                            3. Sedang Diproses Lapangan
                                        </p>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            Regu kerja melakukan pembersihan
                                            atau perbaikan fisik drainase.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                                        <CheckCircle2 className="size-4" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-foreground">
                                            4. Selesai + Bukti Foto
                                        </p>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            Petugas wajib mengunggah foto hasil
                                            perbaikan sebagai bukti tuntas.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Reporting Guide Card */}
                        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
                            <div className="flex items-center gap-2 text-primary">
                                <Camera className="size-4.5" />
                                <h3 className="text-sm font-bold">
                                    Panduan Pelaporan Akurat
                                </h3>
                            </div>
                            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
                                <li>
                                    • Ambil foto kondisi saluran secara terang
                                    menghadap titik sumbatan atau kerusakan.
                                </li>
                                <li>
                                    • Aktifkan GPS perangkat atau geser pin peta
                                    tepat di atas lokasi saluran air.
                                </li>
                                <li>
                                    • Sertakan patokan alamat (nama jalan, gang,
                                    atau RT/RW) untuk mempercepat regu lapangan.
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

import { Head, Link, setLayoutProps } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    ArrowRight,
    BarChart3,
    CheckCircle2,
    ClipboardList,
    Clock,
    Compass,
    ExternalLink,
    MapPin,
    Radio,
    ShieldAlert,
    Users,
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
import { type ReportStatusType } from '@/lib/report-status';
import { cn } from '@/lib/utils';

export interface AdminReportSummary {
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
    created_at_formatted: string;
    reporter: {
        id: number;
        name: string;
        email: string;
    };
}

export interface CategoryBreakdownItem {
    category: string;
    count: number;
    percentage: number;
}

export interface AttentionReportItem {
    id: number;
    title: string;
    category: string;
    location_address: string | null;
    latitude: number;
    longitude: number;
    created_at_human: string;
    reporter_name: string;
}

export interface RecentActivityItem {
    id: number;
    report_id: number;
    report_title: string;
    previous_status: string | null;
    new_status: string;
    notes: string | null;
    actor_name: string;
    created_at_human: string;
}

interface Props {
    stats: {
        total: number;
        menunggu: number;
        diverifikasi: number;
        diproses: number;
        selesai: number;
        ditolak: number;
    };
    categoryBreakdown: CategoryBreakdownItem[];
    recentReports: AdminReportSummary[];
    mapReports?: MapReportPoint[];
    attentionReports?: AttentionReportItem[];
    recentActivities?: RecentActivityItem[];
    totalCitizens: number;
    resolutionRate: number;
}

export default function AdminDashboard({
    stats,
    categoryBreakdown,
    recentReports,
    mapReports = [],
    attentionReports = [],
    recentActivities = [],
    totalCitizens,
    resolutionRate,
}: Props) {
    setLayoutProps({
        breadcrumbs: [
            {
                title: 'GIS Operations Command Center',
                href: '/admin/dashboard',
            },
        ],
    });

    const metricStrip = [
        {
            label: 'Total Laporan',
            value: stats.total,
            href: '/admin/reports',
            tone: 'border-white/15 bg-white/[0.05] text-white',
            accent: 'text-white',
            icon: ClipboardList,
        },
        {
            label: 'Menunggu',
            value: stats.menunggu,
            href: '/admin/reports?status=menunggu',
            tone: 'border-amber-400/25 bg-amber-500/12 text-amber-200',
            accent: 'text-amber-300',
            icon: Clock,
        },
        {
            label: 'Diverifikasi',
            value: stats.diverifikasi,
            href: '/admin/reports?status=diverifikasi',
            tone: 'border-cyan-400/25 bg-cyan-500/12 text-cyan-200',
            accent: 'text-cyan-300',
            icon: Compass,
        },
        {
            label: 'Diproses',
            value: stats.diproses,
            href: '/admin/reports?status=diproses',
            tone: 'border-blue-400/25 bg-blue-500/12 text-blue-200',
            accent: 'text-sky-300',
            icon: Wrench,
        },
        {
            label: 'Selesai',
            value: stats.selesai,
            href: '/admin/reports?status=selesai',
            tone: 'border-emerald-400/25 bg-emerald-500/12 text-emerald-200',
            accent: 'text-emerald-300',
            icon: CheckCircle2,
        },
        {
            label: 'Ditolak',
            value: stats.ditolak,
            href: '/admin/reports?status=ditolak',
            tone: 'border-rose-400/25 bg-rose-500/12 text-rose-200',
            accent: 'text-rose-300',
            icon: AlertCircle,
        },
    ];

    return (
        <>
            <Head title="Command Center Admin - DrainWatch" />

            <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Command Center Header & Telemetry Matrix */}
                <section className="dw-topo-surface rounded-2xl border border-slate-800/80 p-6 text-white sm:p-7">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/12 px-3 py-1 font-mono text-[11px] font-semibold text-cyan-300">
                                <Radio className="size-3.5" />
                                <span>
                                    DRAINWATCH GIS OPERATIONS COMMAND CENTER
                                </span>
                            </div>

                            <TextReveal
                                as="h1"
                                text="Pusat Kendali Penanganan Drainase"
                                className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                            />

                            <p className="max-w-2xl text-sm text-slate-300">
                                Pantau sebaran koordinat pengaduan, tentukan
                                prioritas verifikasi lapangan, dan pastikan
                                dokumentasi foto perbaikan tercatat tuntas.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="rounded-xl border border-white/12 bg-slate-950/60 px-4 py-2.5">
                                <p className="font-mono text-[10px] text-slate-400 uppercase">
                                    Tingkat Tuntas
                                </p>
                                <p className="font-mono text-xl font-extrabold text-emerald-400 tabular-nums">
                                    {resolutionRate}%
                                </p>
                            </div>
                            <div className="rounded-xl border border-white/12 bg-slate-950/60 px-4 py-2.5">
                                <p className="font-mono text-[10px] text-slate-400 uppercase">
                                    Partisipasi Warga
                                </p>
                                <p className="flex items-center gap-1.5 font-mono text-xl font-extrabold text-cyan-300 tabular-nums">
                                    <Users className="size-4" />
                                    {totalCitizens}
                                </p>
                            </div>
                            <Button
                                asChild
                                className="h-11 rounded-xl bg-cyan-500 px-5 font-bold text-slate-950 shadow-none hover:bg-cyan-400"
                            >
                                <Link href="/admin/reports">
                                    Kelola Semua Laporan
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {/* 6-Channel Interactive Telemetry Matrix */}
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                        {metricStrip.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={cn(
                                        'group flex flex-col justify-between rounded-xl border p-3.5 transition-transform duration-150 hover:-translate-y-0.5',
                                        item.tone,
                                    )}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold opacity-90">
                                            {item.label}
                                        </span>
                                        <Icon
                                            className={cn(
                                                'size-4',
                                                item.accent,
                                            )}
                                        />
                                    </div>
                                    <p
                                        className={cn(
                                            'mt-2 font-mono text-2xl font-extrabold tabular-nums',
                                            item.accent,
                                        )}
                                    >
                                        {item.value}
                                    </p>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* Primary GIS Command Workspace */}
                <div className="grid gap-6 xl:grid-cols-12">
                    {/* Left 8 Columns: Spatial Overview Map + Category Analytics */}
                    <div className="space-y-6 xl:col-span-8">
                        <div className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6">
                            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h2 className="text-base font-bold text-foreground">
                                        Peta Sebaran Pengaduan Seluruh Wilayah
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Klik marker untuk memeriksa pelapor,
                                        status terkini, dan masuk ke panel
                                        tindakan petugas.
                                    </p>
                                </div>
                                <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums">
                                    <MapPin className="size-3.5 text-primary" />
                                    {mapReports.length} Titik Aktif
                                </span>
                            </div>

                            <ReportsOverviewMap
                                reports={mapReports}
                                detailBasePath="/admin/reports"
                                height={400}
                                emptyTitle="Belum ada titik pengaduan di database"
                                emptyDescription="Titik laporan warga akan muncul otomatis di peta komando saat pengaduan baru masuk."
                            />
                        </div>

                        {/* Status Composition & Category Breakdown */}
                        <div className="grid gap-6 md:grid-cols-2">
                            {/* Category Distribution Chart */}
                            <div className="rounded-2xl border border-border/80 bg-card p-5">
                                <div className="mb-4 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <BarChart3 className="size-4 text-primary" />
                                        <h3 className="text-sm font-bold text-foreground">
                                            Distribusi Kategori Masalah
                                        </h3>
                                    </div>
                                    <span className="font-mono text-[11px] text-muted-foreground">
                                        Data DB Aktual
                                    </span>
                                </div>

                                <div className="space-y-3.5">
                                    {categoryBreakdown.map((item) => (
                                        <div
                                            key={item.category}
                                            className="space-y-1.5"
                                        >
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-medium text-foreground">
                                                    {item.category}
                                                </span>
                                                <span className="font-mono font-semibold text-muted-foreground tabular-nums">
                                                    {item.count} (
                                                    {item.percentage}%)
                                                </span>
                                            </div>
                                            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                                <div
                                                    style={{
                                                        width: `${item.percentage}%`,
                                                    }}
                                                    className="h-full rounded-full bg-primary transition-all duration-300"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Status Pipeline Distribution */}
                            <div className="rounded-2xl border border-border/80 bg-card p-5">
                                <div className="mb-4 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Activity className="size-4 text-primary" />
                                        <h3 className="text-sm font-bold text-foreground">
                                            Proporsi Status Penanganan
                                        </h3>
                                    </div>
                                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                                        Total {stats.total}
                                    </span>
                                </div>

                                <div className="space-y-3">
                                    {[
                                        {
                                            label: 'Menunggu Verifikasi',
                                            count: stats.menunggu,
                                            bar: 'bg-amber-500',
                                        },
                                        {
                                            label: 'Diverifikasi',
                                            count: stats.diverifikasi,
                                            bar: 'bg-sky-500',
                                        },
                                        {
                                            label: 'Sedang Diproses',
                                            count: stats.diproses,
                                            bar: 'bg-blue-600',
                                        },
                                        {
                                            label: 'Selesai Diperbaiki',
                                            count: stats.selesai,
                                            bar: 'bg-emerald-600',
                                        },
                                        {
                                            label: 'Ditolak',
                                            count: stats.ditolak,
                                            bar: 'bg-rose-600',
                                        },
                                    ].map((row) => {
                                        const pct =
                                            stats.total > 0
                                                ? Math.round(
                                                      (row.count /
                                                          stats.total) *
                                                          100,
                                                  )
                                                : 0;
                                        return (
                                            <div
                                                key={row.label}
                                                className="space-y-1.5"
                                            >
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="font-medium text-foreground">
                                                        {row.label}
                                                    </span>
                                                    <span className="font-mono font-semibold text-muted-foreground tabular-nums">
                                                        {row.count} ({pct}%)
                                                    </span>
                                                </div>
                                                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                                    <div
                                                        style={{
                                                            width: `${pct}%`,
                                                        }}
                                                        className={cn(
                                                            'h-full rounded-full transition-all duration-300',
                                                            row.bar,
                                                        )}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right 4 Columns: Priority Queue & Recent Activities */}
                    <div className="space-y-6 xl:col-span-4">
                        {/* Priority Attention Queue */}
                        <div className="rounded-2xl border border-amber-500/30 bg-card p-5">
                            <div className="mb-4 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <ShieldAlert className="size-4.5 text-amber-500" />
                                    <h2 className="text-sm font-bold text-foreground">
                                        Butuh Verifikasi Segera
                                    </h2>
                                </div>
                                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-xs font-bold text-amber-700 tabular-nums dark:text-amber-300">
                                    {stats.menunggu}
                                </span>
                            </div>

                            {attentionReports.length === 0 ? (
                                <p className="rounded-xl border border-dashed border-border bg-muted/30 p-4 text-center text-xs text-muted-foreground">
                                    Antrean verifikasi awal bersih. Semua
                                    laporan masuk telah ditinjau.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {attentionReports.map((item) => (
                                        <div
                                            key={item.id}
                                            className="rounded-xl border border-border/80 bg-muted/20 p-3.5 transition-colors hover:border-amber-500/40"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                                                    #DW-
                                                    {String(item.id).padStart(
                                                        4,
                                                        '0',
                                                    )}
                                                </span>
                                                <span className="text-[11px] text-muted-foreground">
                                                    {item.created_at_human}
                                                </span>
                                            </div>
                                            <p className="mt-1 line-clamp-1 text-xs font-bold text-foreground">
                                                {item.title}
                                            </p>
                                            <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                                                Pelapor: {item.reporter_name} ·{' '}
                                                {item.category}
                                            </p>
                                            <div className="mt-2.5 flex items-center justify-between gap-2">
                                                <span className="truncate font-mono text-[10px] text-muted-foreground">
                                                    {item.latitude.toFixed(4)},{' '}
                                                    {item.longitude.toFixed(4)}
                                                </span>
                                                <Button
                                                    asChild
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-7 rounded-lg px-2.5 text-[11px] font-semibold"
                                                >
                                                    <Link
                                                        href={`/admin/reports/${item.id}`}
                                                    >
                                                        Verifikasi
                                                        <ArrowRight className="ml-1 size-3" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Recent Activity Log */}
                        <div className="rounded-2xl border border-border/80 bg-card p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-sm font-bold text-foreground">
                                    Aktivitas Petugas Terbaru
                                </h2>
                                <span className="font-mono text-[10px] text-muted-foreground uppercase">
                                    Audit Log
                                </span>
                            </div>

                            {recentActivities.length === 0 ? (
                                <p className="text-xs text-muted-foreground">
                                    Belum ada riwayat perubahan status yang
                                    tercatat.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {recentActivities.map((act) => (
                                        <div
                                            key={act.id}
                                            className="rounded-xl border border-border/70 bg-muted/20 p-3"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <ReportStatusBadge
                                                    status={act.new_status}
                                                    short
                                                />
                                                <span className="text-[11px] text-muted-foreground">
                                                    {act.created_at_human}
                                                </span>
                                            </div>
                                            <Link
                                                href={`/admin/reports/${act.report_id}`}
                                                className="mt-1.5 block truncate text-xs font-semibold text-foreground hover:text-primary"
                                            >
                                                {act.report_title}
                                            </Link>
                                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                                                Oleh {act.actor_name}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Recent Reports Operational Feed */}
                <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-bold text-foreground">
                                Laporan Masuk Terbaru
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Ringkasan laporan masyarakat terbaru lengkap
                                dengan identitas pelapor.
                            </p>
                        </div>
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="rounded-xl font-semibold"
                        >
                            <Link href="/admin/reports">
                                Buka Tabel Manajemen
                                <ArrowRight className="ml-1.5 size-3.5" />
                            </Link>
                        </Button>
                    </div>

                    {recentReports.length === 0 ? (
                        <EmptyState
                            icon={ClipboardList}
                            title="Belum ada laporan masyarakat"
                            description="Laporan pengaduan drainase dari masyarakat akan tampil di sini."
                        />
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {recentReports.map((report) => (
                                <div
                                    key={report.id}
                                    className="flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-background/60 p-4 sm:flex-row sm:items-center"
                                >
                                    <div className="flex min-w-0 items-start gap-3">
                                        <div className="size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                                            {report.photo_url ? (
                                                <img
                                                    src={report.photo_url}
                                                    alt={report.title}
                                                    className="size-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex size-full items-center justify-center text-muted-foreground/50">
                                                    <MapPin className="size-4" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                                                    #DW-
                                                    {String(report.id).padStart(
                                                        4,
                                                        '0',
                                                    )}
                                                </span>
                                                <ReportStatusBadge
                                                    status={report.status}
                                                    short
                                                />
                                            </div>
                                            <Link
                                                href={`/admin/reports/${report.id}`}
                                                className="block truncate text-sm font-bold text-foreground hover:text-primary"
                                            >
                                                {report.title}
                                            </Link>
                                            <p className="truncate text-xs text-muted-foreground">
                                                Pelapor: {report.reporter.name}{' '}
                                                · {report.created_at_human}
                                            </p>
                                        </div>
                                    </div>

                                    <Button
                                        asChild
                                        size="sm"
                                        variant="outline"
                                        className="h-9 shrink-0 rounded-xl font-semibold"
                                    >
                                        <Link
                                            href={`/admin/reports/${report.id}`}
                                        >
                                            Tangani
                                            <ExternalLink className="ml-1.5 size-3.5" />
                                        </Link>
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

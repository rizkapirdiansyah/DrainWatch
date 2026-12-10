import { Head, Link, router, setLayoutProps } from '@inertiajs/react';
import {
    Calendar,
    Camera,
    ClipboardList,
    ExternalLink,
    Filter,
    ImageOff,
    MapPin,
    RotateCcw,
    Search,
    User,
} from 'lucide-react';
import React, { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import { ReportStatusBadge } from '@/components/report-status-badge';
import { TextReveal } from '@/components/text-reveal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ReportStatusType } from '@/lib/report-status';
import { cn } from '@/lib/utils';

export interface AdminReportItem {
    id: number;
    title: string;
    category: string;
    description: string;
    photo_url: string | null;
    completion_photo_url?: string | null;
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

export interface PaginatedAdminReports {
    data: AdminReportItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
}

export interface AdminStatusCounts {
    semua: number;
    menunggu: number;
    diverifikasi: number;
    diproses: number;
    selesai: number;
    ditolak: number;
}

interface Props {
    reports: PaginatedAdminReports;
    counts: AdminStatusCounts;
    categories: string[];
    filters: {
        status: string;
        category: string;
        search: string;
    };
}

const STATUS_TABS: Array<{
    key: string;
    label: string;
    countKey: keyof AdminStatusCounts;
}> = [
    { key: 'semua', label: 'Semua', countKey: 'semua' },
    { key: 'menunggu', label: 'Menunggu', countKey: 'menunggu' },
    { key: 'diverifikasi', label: 'Diverifikasi', countKey: 'diverifikasi' },
    { key: 'diproses', label: 'Diproses', countKey: 'diproses' },
    { key: 'selesai', label: 'Selesai', countKey: 'selesai' },
    { key: 'ditolak', label: 'Ditolak', countKey: 'ditolak' },
];

export default function AdminReportsIndex({
    reports,
    counts,
    categories,
    filters,
}: Props) {
    setLayoutProps({
        breadcrumbs: [{ title: 'Manajemen Laporan', href: '/admin/reports' }],
    });

    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const selectedStatus = filters.status || 'semua';
    const selectedCategory = filters.category || 'semua';

    const applyFilters = (
        nextStatus: string,
        nextCategory: string,
        nextSearch: string,
    ) => {
        const params: Record<string, string> = {};
        if (nextStatus && nextStatus !== 'semua') {
            params.status = nextStatus;
        }
        if (nextCategory && nextCategory !== 'semua') {
            params.category = nextCategory;
        }
        if (nextSearch.trim() !== '') {
            params.search = nextSearch.trim();
        }

        router.get('/admin/reports', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters(selectedStatus, selectedCategory, searchTerm);
    };

    const handleReset = () => {
        setSearchTerm('');
        router.get(
            '/admin/reports',
            {},
            { preserveState: true, replace: true },
        );
    };

    const hasActiveFilter =
        selectedStatus !== 'semua' ||
        selectedCategory !== 'semua' ||
        filters.search.trim() !== '';

    return (
        <>
            <Head title="Manajemen Laporan Admin - DrainWatch" />

            <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Command Header */}
                <section className="dw-topo-surface rounded-2xl border border-slate-800/80 p-6 text-white">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1.5">
                            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold text-cyan-300 uppercase">
                                <ClipboardList className="size-3.5" />
                                <span>Operasional Penanganan Laporan</span>
                            </div>
                            <TextReveal
                                as="h1"
                                text="Daftar Seluruh Laporan Masyarakat"
                                className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                            />
                            <p className="text-sm text-slate-300">
                                Tinjau detail koordinat, identitas pelapor, dan
                                unggah bukti perbaikan penyelesaian.
                            </p>
                        </div>

                        <div className="rounded-xl border border-white/15 bg-slate-950/60 px-4 py-2.5 text-right">
                            <p className="font-mono text-[10px] text-slate-400 uppercase">
                                Total Data
                            </p>
                            <p className="font-mono text-2xl font-extrabold text-white tabular-nums">
                                {counts.semua}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Filter & Search Toolbar */}
                <section className="space-y-4 rounded-2xl border border-border/80 bg-card p-5">
                    <div className="flex flex-wrap items-center gap-2">
                        {STATUS_TABS.map((tab) => {
                            const active = selectedStatus === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() =>
                                        applyFilters(
                                            tab.key,
                                            selectedCategory,
                                            searchTerm,
                                        )
                                    }
                                    className={cn(
                                        'inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors',
                                        active
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : 'border-border/80 bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                                    )}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={cn(
                                            'rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums',
                                            active
                                                ? 'bg-white/20 text-white'
                                                : 'bg-muted text-foreground',
                                        )}
                                    >
                                        {counts[tab.countKey]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <form
                        onSubmit={handleSearchSubmit}
                        className="flex flex-col gap-3 md:flex-row md:items-center"
                    >
                        <div className="relative min-w-0 flex-1">
                            <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
                            <Input
                                type="search"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Cari judul, lokasi, nama pelapor, atau email..."
                                className="h-10 pl-9"
                            />
                        </div>

                        <div className="flex items-center gap-2 md:w-64">
                            <Filter className="size-4 shrink-0 text-muted-foreground" />
                            <select
                                aria-label="Filter kategori laporan"
                                value={selectedCategory}
                                onChange={(e) =>
                                    applyFilters(
                                        selectedStatus,
                                        e.target.value,
                                        searchTerm,
                                    )
                                }
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <option value="semua">Semua Kategori</option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                type="submit"
                                className="h-10 rounded-xl px-4 font-semibold"
                            >
                                Terapkan
                            </Button>
                            {hasActiveFilter && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleReset}
                                    className="h-10 rounded-xl px-3.5"
                                >
                                    <RotateCcw className="mr-1.5 size-3.5" />
                                    Reset
                                </Button>
                            )}
                        </div>
                    </form>
                </section>

                {/* Data Table (Desktop) & Cards (Mobile) */}
                {reports.data.length === 0 ? (
                    <div className="rounded-2xl border border-border/80 bg-card p-8">
                        <EmptyState
                            icon={ClipboardList}
                            title="Tidak ada laporan yang sesuai"
                            description="Coba ubah filter status, kategori, atau kata kunci pencarian untuk menampilkan laporan."
                            action={
                                hasActiveFilter ? (
                                    <Button
                                        type="button"
                                        onClick={handleReset}
                                        className="rounded-xl"
                                    >
                                        Tampilkan Semua Laporan
                                    </Button>
                                ) : undefined
                            }
                        />
                    </div>
                ) : (
                    <>
                        {/* Desktop Operational Table */}
                        <div className="hidden overflow-hidden rounded-2xl border border-border/80 bg-card lg:block">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-border/80 bg-muted/45 text-xs font-bold text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-5 py-3.5">
                                                Laporan & Lokasi
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Kategori
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Pelapor
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Status
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Tanggal Masuk
                                            </th>
                                            <th className="px-5 py-3.5 text-right">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/70">
                                        {reports.data.map((report) => (
                                            <tr
                                                key={report.id}
                                                className="transition-colors hover:bg-muted/25"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3.5">
                                                        <div className="size-13 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                                                            {report.photo_url ? (
                                                                <img
                                                                    src={
                                                                        report.photo_url
                                                                    }
                                                                    alt={
                                                                        report.title
                                                                    }
                                                                    className="size-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex size-full items-center justify-center text-muted-foreground/60">
                                                                    <ImageOff className="size-4" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="max-w-sm min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-mono text-[11px] font-semibold text-primary">
                                                                    #DW-
                                                                    {String(
                                                                        report.id,
                                                                    ).padStart(
                                                                        4,
                                                                        '0',
                                                                    )}
                                                                </span>
                                                                {report.completion_photo_url && (
                                                                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                                                                        <Camera className="size-3" />
                                                                        Bukti
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <Link
                                                                href={`/admin/reports/${report.id}`}
                                                                className="mt-0.5 block truncate font-bold text-foreground hover:text-primary"
                                                            >
                                                                {report.title}
                                                            </Link>
                                                            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                                                                <MapPin className="size-3 shrink-0" />
                                                                <span className="truncate">
                                                                    {report.location_address ||
                                                                        `${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}`}
                                                                </span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span className="inline-block rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                                                        {report.category}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <div className="space-y-0.5">
                                                        <p className="font-semibold text-foreground">
                                                            {
                                                                report.reporter
                                                                    .name
                                                            }
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {
                                                                report.reporter
                                                                    .email
                                                            }
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <ReportStatusBadge
                                                        status={report.status}
                                                        short
                                                    />
                                                </td>
                                                <td className="px-4 py-4 text-xs text-muted-foreground">
                                                    <p className="font-medium text-foreground">
                                                        {
                                                            report.created_at_formatted
                                                        }
                                                    </p>
                                                    <p>
                                                        {
                                                            report.created_at_human
                                                        }
                                                    </p>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <Button
                                                        asChild
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-9 rounded-xl font-semibold"
                                                    >
                                                        <Link
                                                            href={`/admin/reports/${report.id}`}
                                                        >
                                                            Kelola
                                                            <ExternalLink className="ml-1.5 size-3.5" />
                                                        </Link>
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Mobile & Tablet Cards */}
                        <div className="grid gap-4 lg:hidden">
                            {reports.data.map((report) => (
                                <article
                                    key={report.id}
                                    className="space-y-3.5 rounded-2xl border border-border/80 bg-card p-4"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                                            {report.photo_url ? (
                                                <img
                                                    src={report.photo_url}
                                                    alt={report.title}
                                                    className="size-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex size-full items-center justify-center text-muted-foreground/60">
                                                    <ImageOff className="size-5" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-[11px] font-semibold text-primary">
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
                                                className="block text-sm font-bold text-foreground"
                                            >
                                                {report.title}
                                            </Link>
                                            <p className="text-xs text-muted-foreground">
                                                {report.category}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-1 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                                        <p className="flex items-center gap-1.5">
                                            <User className="size-3.5 shrink-0" />
                                            <span>
                                                {report.reporter.name} (
                                                {report.reporter.email})
                                            </span>
                                        </p>
                                        <p className="flex items-center gap-1.5">
                                            <MapPin className="size-3.5 shrink-0" />
                                            <span className="truncate">
                                                {report.location_address ||
                                                    `${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}`}
                                            </span>
                                        </p>
                                        <p className="flex items-center gap-1.5">
                                            <Calendar className="size-3.5 shrink-0" />
                                            <span>
                                                {report.created_at_formatted}
                                            </span>
                                        </p>
                                    </div>

                                    <Button
                                        asChild
                                        size="sm"
                                        className="h-9 w-full rounded-xl font-semibold"
                                    >
                                        <Link
                                            href={`/admin/reports/${report.id}`}
                                        >
                                            Buka Detail & Penanganan
                                            <ExternalLink className="ml-1.5 size-3.5" />
                                        </Link>
                                    </Button>
                                </article>
                            ))}
                        </div>

                        {/* Pagination */}
                        {reports.last_page > 1 && (
                            <nav
                                aria-label="Navigasi Halaman"
                                className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-5 py-4 sm:flex-row"
                            >
                                <p className="text-xs text-muted-foreground tabular-nums">
                                    Menampilkan {reports.from}–{reports.to} dari{' '}
                                    {reports.total} laporan
                                </p>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {reports.links.map((link, idx) => {
                                        const cleanLabel = link.label
                                            .replace(/&laquo;|&raquo;/g, '')
                                            .trim();
                                        return (
                                            <Button
                                                key={`${idx}-${cleanLabel}`}
                                                type="button"
                                                size="sm"
                                                variant={
                                                    link.active
                                                        ? 'default'
                                                        : 'outline'
                                                }
                                                disabled={!link.url}
                                                onClick={() => {
                                                    if (link.url) {
                                                        router.visit(link.url, {
                                                            preserveScroll: true,
                                                        });
                                                    }
                                                }}
                                                className="h-8 min-w-8 rounded-lg px-2.5 text-xs"
                                            >
                                                {cleanLabel}
                                            </Button>
                                        );
                                    })}
                                </div>
                            </nav>
                        )}
                    </>
                )}
            </div>
        </>
    );
}

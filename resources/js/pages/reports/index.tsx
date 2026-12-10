import { Head, Link, router, setLayoutProps } from '@inertiajs/react';
import {
    Calendar,
    Camera,
    ExternalLink,
    Filter,
    History,
    ImageOff,
    MapPin,
    PlusCircle,
    RotateCcw,
    Search,
} from 'lucide-react';
import React, { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import { ReportStatusBadge } from '@/components/report-status-badge';
import { TextReveal } from '@/components/text-reveal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ReportStatusType } from '@/lib/report-status';
import { cn } from '@/lib/utils';

export interface ReportItem {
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
}

export interface PaginatedReports {
    data: ReportItem[];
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

export interface StatusCounts {
    semua: number;
    menunggu: number;
    diverifikasi: number;
    diproses: number;
    selesai: number;
    ditolak: number;
}

interface Props {
    reports: PaginatedReports;
    counts: StatusCounts;
    categories?: string[];
    filters: {
        status: string;
        category?: string;
        search: string;
    };
}

const STATUS_TABS: Array<{
    key: string;
    label: string;
    countKey: keyof StatusCounts;
}> = [
    { key: 'semua', label: 'Semua Status', countKey: 'semua' },
    { key: 'menunggu', label: 'Menunggu', countKey: 'menunggu' },
    { key: 'diverifikasi', label: 'Diverifikasi', countKey: 'diverifikasi' },
    { key: 'diproses', label: 'Diproses', countKey: 'diproses' },
    { key: 'selesai', label: 'Selesai', countKey: 'selesai' },
    { key: 'ditolak', label: 'Ditolak', countKey: 'ditolak' },
];

export default function CitizenReportsIndex({
    reports,
    counts,
    categories = [],
    filters,
}: Props) {
    setLayoutProps({
        breadcrumbs: [{ title: 'Riwayat Laporan Saya', href: '/reports' }],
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

        router.get('/reports', params, {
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
        router.get('/reports', {}, { preserveState: true, replace: true });
    };

    const hasActiveFilter =
        selectedStatus !== 'semua' ||
        selectedCategory !== 'semua' ||
        filters.search.trim() !== '';

    return (
        <>
            <Head title="Riwayat Laporan Saya - DrainWatch" />

            <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Header Section */}
                <section className="dw-topo-surface rounded-2xl border border-slate-800/80 p-6 text-white">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1.5">
                            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold text-cyan-300 uppercase">
                                <History className="size-3.5" />
                                <span>Arsip Pelaporan Warga</span>
                            </div>
                            <TextReveal
                                as="h1"
                                text="Riwayat & Status Laporan Anda"
                                className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                            />
                            <p className="text-sm text-slate-300">
                                Lacak perkembangan verifikasi, catatan petugas,
                                dan dokumentasi foto hasil perbaikan.
                            </p>
                        </div>

                        <Button
                            asChild
                            className="h-11 w-fit rounded-xl bg-cyan-500 px-5 font-bold text-slate-950 shadow-none hover:bg-cyan-400"
                        >
                            <Link href="/reports/create">
                                <PlusCircle className="mr-2 size-4" />
                                Buat Laporan Baru
                            </Link>
                        </Button>
                    </div>
                </section>

                {/* Filter Bar */}
                <section className="space-y-4 rounded-2xl border border-border/80 bg-card p-5">
                    {/* Status Pills */}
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

                    {/* Search & Category Select */}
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
                                placeholder="Cari berdasarkan judul laporan atau nama jalan..."
                                className="h-10 pl-9"
                            />
                        </div>

                        {categories.length > 0 && (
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
                                    <option value="semua">
                                        Semua Kategori
                                    </option>
                                    {categories.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div className="flex items-center gap-2">
                            <Button
                                type="submit"
                                className="h-10 rounded-xl px-4 font-semibold"
                            >
                                Cari Laporan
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

                {/* Reports Grid or Empty State */}
                {reports.data.length === 0 ? (
                    <div className="rounded-2xl border border-border/80 bg-card p-8">
                        <EmptyState
                            icon={History}
                            title={
                                hasActiveFilter
                                    ? 'Tidak ada laporan yang cocok dengan filter'
                                    : 'Belum ada riwayat laporan'
                            }
                            description={
                                hasActiveFilter
                                    ? 'Coba ubah kata kunci pencarian, kategori, atau pilih tab Semua Status.'
                                    : 'Anda belum pernah mengirimkan laporan drainase. Mulai laporkan masalah drainase di sekitar Anda.'
                            }
                            action={
                                hasActiveFilter ? (
                                    <Button
                                        type="button"
                                        onClick={handleReset}
                                        className="rounded-xl"
                                    >
                                        Tampilkan Semua Laporan
                                    </Button>
                                ) : (
                                    <Button asChild className="rounded-xl">
                                        <Link href="/reports/create">
                                            Buat Laporan Baru
                                        </Link>
                                    </Button>
                                )
                            }
                        />
                    </div>
                ) : (
                    <>
                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {reports.data.map((report) => (
                                <article
                                    key={report.id}
                                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                                >
                                    <div>
                                        {/* Thumbnail Banner */}
                                        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border/70 bg-muted">
                                            {report.photo_url ? (
                                                <img
                                                    src={report.photo_url}
                                                    alt={report.title}
                                                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex size-full flex-col items-center justify-center gap-1.5 text-muted-foreground/70">
                                                    <ImageOff className="size-6" />
                                                    <span className="text-xs">
                                                        Tanpa Foto Awal
                                                    </span>
                                                </div>
                                            )}

                                            <div className="absolute top-3 left-3">
                                                <span className="rounded-lg bg-slate-950/75 px-2.5 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur-sm">
                                                    #DW-
                                                    {String(report.id).padStart(
                                                        4,
                                                        '0',
                                                    )}
                                                </span>
                                            </div>

                                            {report.completion_photo_url && (
                                                <div className="absolute right-3 bottom-3">
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                                                        <Camera className="size-3" />
                                                        Ada Bukti Perbaikan
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Card Body */}
                                        <div className="space-y-3 p-5">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                                                    {report.category}
                                                </span>
                                                <ReportStatusBadge
                                                    status={report.status}
                                                    short
                                                />
                                            </div>

                                            <h2 className="line-clamp-2 text-base font-bold text-foreground transition-colors group-hover:text-primary">
                                                <Link
                                                    href={`/reports/${report.id}`}
                                                >
                                                    {report.title}
                                                </Link>
                                            </h2>

                                            <div className="space-y-1.5 text-xs text-muted-foreground">
                                                <p className="flex items-start gap-1.5">
                                                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                                                    <span className="line-clamp-1">
                                                        {report.location_address ||
                                                            `${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}`}
                                                    </span>
                                                </p>
                                                <p className="flex items-center gap-1.5">
                                                    <Calendar className="size-3.5 shrink-0" />
                                                    <span>
                                                        {
                                                            report.created_at_formatted
                                                        }
                                                    </span>
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="border-t border-border/70 bg-muted/20 px-5 py-3">
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                            className="h-9 w-full rounded-xl font-semibold"
                                        >
                                            <Link
                                                href={`/reports/${report.id}`}
                                            >
                                                <span>
                                                    Buka Detail & Timeline
                                                </span>
                                                <ExternalLink className="ml-1.5 size-3.5" />
                                            </Link>
                                        </Button>
                                    </div>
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

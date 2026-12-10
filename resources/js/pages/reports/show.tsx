import { Head, Link, setLayoutProps } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    Camera,
    Check,
    CheckCircle2,
    Copy,
    ExternalLink,
    History,
    ImageOff,
    Info,
    MapPin,
    Maximize2,
    ShieldCheck,
    UserCheck,
} from 'lucide-react';
import React, { useState } from 'react';
import LocationPickerMap from '@/components/LocationPickerMap';
import { PhotoLightboxModal } from '@/components/photo-lightbox-modal';
import { ReportStatusBadge } from '@/components/report-status-badge';
import {
    ReportStatusTimeline,
    type ReportStatusType,
} from '@/components/ReportStatusTimeline';
import { TextReveal } from '@/components/text-reveal';
import { Button } from '@/components/ui/button';

export interface StatusHistoryItem {
    id: number;
    previous_status: string | null;
    new_status: string;
    notes: string | null;
    proof_photo_url?: string | null;
    created_at: string;
    created_at_human: string;
    created_at_formatted: string;
    officer_name: string;
}

export interface ReportDetailData {
    id: number;
    title: string;
    category: string;
    description: string;
    photo_url: string | null;
    completion_photo_url?: string | null;
    completion_notes?: string | null;
    completed_at?: string | null;
    completed_at_formatted?: string | null;
    completed_by_name?: string | null;
    latitude: number;
    longitude: number;
    location_address: string | null;
    status: ReportStatusType;
    created_at: string;
    updated_at: string;
    created_at_human: string;
    created_at_formatted: string;
    updated_at_formatted: string;
    status_histories?: StatusHistoryItem[];
}

interface Props {
    report: ReportDetailData;
}

export default function ReportShow({ report }: Props) {
    setLayoutProps({
        breadcrumbs: [
            {
                title: `Detail #DW-${String(report.id).padStart(4, '0')}`,
                href: `/reports/${report.id}`,
            },
        ],
    });

    const [copiedCoords, setCopiedCoords] = useState(false);
    const [lightbox, setLightbox] = useState<{
        open: boolean;
        src: string | null;
        title: string;
        subtitle?: string;
    }>({
        open: false,
        src: null,
        title: '',
    });

    const histories = report.status_histories ?? [];
    const latestRejection = histories.find((h) => h.new_status === 'ditolak');
    const rejectionReason = latestRejection?.notes ?? null;

    const latestOfficerNote = histories.find(
        (h) => h.notes && h.notes.trim() !== '',
    );

    const openLightbox = (src: string, title: string, subtitle?: string) => {
        setLightbox({ open: true, src, title, subtitle });
    };

    const handleCopyCoords = () => {
        void navigator.clipboard?.writeText(
            `${report.latitude}, ${report.longitude}`,
        );
        setCopiedCoords(true);
        setTimeout(() => setCopiedCoords(false), 2000);
    };

    return (
        <>
            <Head title={`${report.title} - Detail Laporan DrainWatch`} />

            <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Report Command Header */}
                <section className="dw-topo-surface rounded-2xl border border-slate-800/80 p-6 text-white">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-3">
                            <Link
                                href="/reports"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:underline"
                            >
                                <ArrowLeft className="size-3.5" />
                                <span>Kembali ke Riwayat Laporan</span>
                            </Link>

                            <div className="flex flex-wrap items-center gap-2.5">
                                <span className="rounded-lg border border-cyan-400/25 bg-cyan-500/15 px-2.5 py-1 font-mono text-xs font-bold text-cyan-200 tabular-nums">
                                    #DW-{String(report.id).padStart(4, '0')}
                                </span>
                                <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-100">
                                    {report.category}
                                </span>
                                <ReportStatusBadge status={report.status} />
                            </div>

                            <TextReveal
                                as="h1"
                                text={report.title}
                                className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                            />

                            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar className="size-3.5 text-cyan-300" />
                                    Dilaporkan pada{' '}
                                    {report.created_at_formatted} (
                                    {report.created_at_human})
                                </span>
                                <span className="inline-flex items-center gap-1.5 font-mono">
                                    <MapPin className="size-3.5 text-cyan-300" />
                                    {report.latitude.toFixed(5)},{' '}
                                    {report.longitude.toFixed(5)}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 self-start">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleCopyCoords}
                                className="h-9 rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                            >
                                {copiedCoords ? (
                                    <Check className="mr-1.5 size-3.5 text-emerald-400" />
                                ) : (
                                    <Copy className="mr-1.5 size-3.5" />
                                )}
                                {copiedCoords ? 'Tersalin' : 'Salin Koordinat'}
                            </Button>

                            <Button
                                asChild
                                size="sm"
                                className="h-9 rounded-xl bg-cyan-500 font-semibold text-slate-950 shadow-none hover:bg-cyan-400"
                            >
                                <a
                                    href={`https://www.openstreetmap.org/?mlat=${report.latitude}&mlon=${report.longitude}#map=17/${report.latitude}/${report.longitude}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <ExternalLink className="mr-1.5 size-3.5" />
                                    Buka OpenStreetMap
                                </a>
                            </Button>
                        </div>
                    </div>
                </section>

                {/* Completed Repair Proof Comparison Section */}
                {report.status === 'selesai' && (
                    <section className="rounded-2xl border border-emerald-500/35 bg-emerald-500/[0.04] p-6 dark:bg-emerald-950/20">
                        <div className="mb-5 flex flex-col gap-3 border-b border-emerald-500/20 pb-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    <ShieldCheck className="size-5" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-extrabold tracking-tight text-foreground">
                                        Bukti Perbaikan Resmi Petugas
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Dokumentasi perbandingan kondisi awal
                                        laporan dan hasil sesudah penanganan
                                        lapangan.
                                    </p>
                                </div>
                            </div>
                            <ReportStatusBadge status="selesai" />
                        </div>

                        {report.completion_photo_url ? (
                            <div className="space-y-5">
                                {/* Side-by-side Before / After Comparison on Desktop, Stacked on Mobile */}
                                <div className="grid gap-5 md:grid-cols-2">
                                    {/* Foto Sebelum Perbaikan */}
                                    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
                                        <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5">
                                            <span className="text-xs font-bold text-foreground">
                                                Foto Kondisi Sebelum Perbaikan
                                            </span>
                                            <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                                                AWAL LAPORAN
                                            </span>
                                        </div>
                                        {report.photo_url ? (
                                            <div className="group relative aspect-[16/10] bg-slate-950/90">
                                                <img
                                                    src={report.photo_url}
                                                    alt="Foto kondisi sebelum perbaikan"
                                                    className="size-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openLightbox(
                                                            report.photo_url!,
                                                            'Foto Kondisi Sebelum Perbaikan',
                                                            report.title,
                                                        )
                                                    }
                                                    className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-slate-900"
                                                >
                                                    <Maximize2 className="size-3.5" />
                                                    Ukuran Penuh
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex aspect-[16/10] flex-col items-center justify-center gap-2 bg-muted/35 text-muted-foreground">
                                                <ImageOff className="size-6" />
                                                <span className="text-xs">
                                                    Pelapor tidak melampirkan
                                                    foto awal
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Foto Sesudah Perbaikan */}
                                    <div className="overflow-hidden rounded-2xl border border-emerald-500/40 bg-card ring-1 ring-emerald-500/15">
                                        <div className="flex items-center justify-between border-b border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5">
                                            <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                                                Foto Kondisi Setelah Perbaikan
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                                                <CheckCircle2 className="size-3" />
                                                TERVERIFIKASI
                                            </span>
                                        </div>
                                        <div className="group relative aspect-[16/10] bg-slate-950/90">
                                            <img
                                                src={
                                                    report.completion_photo_url
                                                }
                                                alt="Foto kondisi setelah perbaikan"
                                                className="size-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openLightbox(
                                                        report.completion_photo_url!,
                                                        'Foto Kondisi Setelah Perbaikan',
                                                        `Diselesaikan oleh ${report.completed_by_name ?? 'Petugas'} · ${report.completed_at_formatted ?? ''}`,
                                                    )
                                                }
                                                className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700/90 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-emerald-600"
                                            >
                                                <Maximize2 className="size-3.5" />
                                                Ukuran Penuh
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Completion Notes & Officer Metadata */}
                                <div className="grid gap-4 rounded-xl border border-emerald-500/25 bg-card p-4 sm:grid-cols-3">
                                    <div className="sm:col-span-2">
                                        <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                                            Catatan Hasil Perbaikan
                                        </p>
                                        <p className="mt-1 text-sm leading-relaxed text-foreground">
                                            {report.completion_notes ||
                                                'Pekerjaan perbaikan saluran drainase telah diselesaikan sesuai laporan.'}
                                        </p>
                                    </div>
                                    <div className="space-y-2 border-t border-border/70 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                                        <div className="flex items-center gap-2 text-xs">
                                            <UserCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                            <span className="text-muted-foreground">
                                                Petugas:
                                            </span>
                                            <span className="font-semibold text-foreground">
                                                {report.completed_by_name ??
                                                    'Petugas Dinas'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs">
                                            <Calendar className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                            <span className="text-muted-foreground">
                                                Selesai:
                                            </span>
                                            <span className="font-semibold text-foreground">
                                                {report.completed_at_formatted ??
                                                    report.updated_at_formatted}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-start gap-3 rounded-xl border border-border/80 bg-card p-4 text-sm text-muted-foreground">
                                <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                                <div>
                                    <p className="font-semibold text-foreground">
                                        Dokumentasi perbaikan belum tersedia.
                                    </p>
                                    <p className="mt-0.5 text-xs">
                                        Laporan ini telah berstatus Selesai
                                        Diperbaiki sebelum sistem dokumentasi
                                        foto penyelesaian diaktifkan.
                                    </p>
                                </div>
                            </div>
                        )}
                    </section>
                )}

                {/* Main Details Grid */}
                <div className="grid gap-6 xl:grid-cols-12">
                    {/* Left Content (7 cols) */}
                    <div className="space-y-6 xl:col-span-7">
                        {/* Description & Initial Photo */}
                        <div className="rounded-2xl border border-border/80 bg-card p-6">
                            <h2 className="text-base font-bold text-foreground">
                                Kondisi Awal & Uraian Masalah
                            </h2>
                            <p className="mt-2.5 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                                {report.description}
                            </p>

                            {report.photo_url ? (
                                <div className="mt-5 overflow-hidden rounded-2xl border border-border/80 bg-slate-950/90">
                                    <div className="relative aspect-[16/10] w-full">
                                        <img
                                            src={report.photo_url}
                                            alt={report.title}
                                            className="size-full object-contain"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openLightbox(
                                                    report.photo_url!,
                                                    'Foto Kondisi Awal Laporan',
                                                    report.title,
                                                )
                                            }
                                            className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-slate-900"
                                        >
                                            <Maximize2 className="size-3.5" />
                                            Lihat Ukuran Penuh
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-5 flex items-center gap-3 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-xs text-muted-foreground">
                                    <ImageOff className="size-4 shrink-0" />
                                    <span>
                                        Tidak ada foto kondisi awal yang
                                        dilampirkan pada laporan ini.
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* GIS Map Location */}
                        <div className="rounded-2xl border border-border/80 bg-card p-6">
                            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h2 className="text-base font-bold text-foreground">
                                        Peta Lokasi Kejadian
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        {report.location_address ||
                                            'Titik koordinat langsung dari peta OpenStreetMap.'}
                                    </p>
                                </div>
                                <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                                    {report.latitude.toFixed(6)},{' '}
                                    {report.longitude.toFixed(6)}
                                </span>
                            </div>

                            <LocationPickerMap
                                initialLocation={{
                                    lat: report.latitude,
                                    lng: report.longitude,
                                }}
                                readOnly
                                height={340}
                            />
                        </div>
                    </div>

                    {/* Right Column: Timeline & Officer Log (5 cols) */}
                    <div className="space-y-6 xl:col-span-5">
                        {/* Latest Officer Response Highlight */}
                        {latestOfficerNote && (
                            <div className="rounded-2xl border border-primary/25 bg-primary/5 p-5">
                                <p className="font-mono text-[11px] font-bold tracking-wider text-primary uppercase">
                                    Tanggapan Terakhir Petugas
                                </p>
                                <p className="mt-2 text-sm leading-relaxed text-foreground">
                                    "{latestOfficerNote.notes}"
                                </p>
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Oleh{' '}
                                    <span className="font-semibold text-foreground">
                                        {latestOfficerNote.officer_name}
                                    </span>{' '}
                                    · {latestOfficerNote.created_at_formatted}
                                </p>
                            </div>
                        )}

                        {/* Stepper Timeline */}
                        <div className="rounded-2xl border border-border/80 bg-card p-6">
                            <h2 className="mb-4 text-base font-bold text-foreground">
                                Perkembangan Penanganan
                            </h2>
                            <ReportStatusTimeline
                                status={report.status}
                                createdAtFormatted={report.created_at_formatted}
                                updatedAtFormatted={report.updated_at_formatted}
                                rejectionReason={rejectionReason}
                            />
                        </div>

                        {/* Chronological History with Embedded Proof Thumbnails */}
                        <div className="rounded-2xl border border-border/80 bg-card p-6">
                            <div className="mb-4 flex items-center gap-2">
                                <History className="size-4 text-primary" />
                                <h2 className="text-base font-bold text-foreground">
                                    Riwayat Aktivitas & Dokumentasi
                                </h2>
                            </div>

                            {histories.length === 0 ? (
                                <p className="text-xs text-muted-foreground">
                                    Laporan sedang menunggu peninjauan awal dari
                                    petugas dinas.
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {histories.map((item) => (
                                        <div
                                            key={item.id}
                                            className="rounded-xl border border-border/70 bg-muted/20 p-4"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <ReportStatusBadge
                                                    status={item.new_status}
                                                    short
                                                />
                                                <span className="font-mono text-[11px] text-muted-foreground">
                                                    {item.created_at_formatted}
                                                </span>
                                            </div>

                                            {item.notes && (
                                                <p className="mt-2 text-xs leading-relaxed text-foreground">
                                                    {item.notes}
                                                </p>
                                            )}

                                            {item.proof_photo_url && (
                                                <div className="mt-3">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openLightbox(
                                                                item.proof_photo_url!,
                                                                'Dokumentasi Bukti Perbaikan',
                                                                `${item.officer_name} · ${item.created_at_formatted}`,
                                                            )
                                                        }
                                                        className="group relative flex w-full items-center gap-3 overflow-hidden rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-2 text-left transition-colors hover:bg-emerald-500/15"
                                                    >
                                                        <img
                                                            src={
                                                                item.proof_photo_url
                                                            }
                                                            alt="Thumbnail bukti perbaikan"
                                                            className="size-14 shrink-0 rounded-lg object-cover"
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <p className="flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                                                <Camera className="size-3.5" />
                                                                Lampiran Foto
                                                                Bukti
                                                            </p>
                                                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                                                                Klik untuk
                                                                membuka foto
                                                                ukuran penuh
                                                            </p>
                                                        </div>
                                                    </button>
                                                </div>
                                            )}

                                            <p className="mt-2.5 text-[11px] text-muted-foreground">
                                                Petugas:{' '}
                                                <span className="font-semibold text-foreground">
                                                    {item.officer_name}
                                                </span>
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <PhotoLightboxModal
                open={lightbox.open}
                onOpenChange={(open) =>
                    setLightbox((prev) => ({ ...prev, open }))
                }
                src={lightbox.src}
                title={lightbox.title}
                subtitle={lightbox.subtitle}
            />
        </>
    );
}

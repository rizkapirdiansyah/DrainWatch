import { Head, Link, router, setLayoutProps } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Calendar,
    Camera,
    Check,
    CheckCircle2,
    Copy,
    ExternalLink,
    History,
    ImageOff,
    ImagePlus,
    Info,
    Lock,
    Mail,
    MapPin,
    Maximize2,
    Send,
    ShieldCheck,
    Trash2,
    User,
    UserCheck,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import InputError from '@/components/input-error';
import LocationPickerMap from '@/components/LocationPickerMap';
import { PhotoLightboxModal } from '@/components/photo-lightbox-modal';
import { ReportStatusBadge } from '@/components/report-status-badge';
import { TextReveal } from '@/components/text-reveal';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { REPORT_STATUS_MAP, type ReportStatusType } from '@/lib/report-status';
import { cn } from '@/lib/utils';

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

export interface AdminReportDetail {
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
    reporter: {
        id: number;
        name: string;
        email: string;
    };
    status_histories: StatusHistoryItem[];
}

interface Props {
    report: AdminReportDetail;
}

const VALID_TRANSITIONS: Record<ReportStatusType, ReportStatusType[]> = {
    menunggu: ['diverifikasi', 'ditolak'],
    diverifikasi: ['diproses', 'ditolak'],
    diproses: ['selesai', 'diverifikasi', 'ditolak'],
    selesai: [],
    ditolak: ['diverifikasi'],
};

export default function AdminReportShow({ report }: Props) {
    setLayoutProps({
        breadcrumbs: [
            {
                title: `Penanganan #DW-${String(report.id).padStart(4, '0')}`,
                href: `/admin/reports/${report.id}`,
            },
        ],
    });

    const allowedNext = VALID_TRANSITIONS[report.status] ?? [];
    const isFinalStatus = report.status === 'selesai';

    // Form State for Status Update (including mandatory completion proof photo on 'selesai')
    const [selectedStatus, setSelectedStatus] = useState<string>(
        allowedNext[0] ?? '',
    );
    const [notes, setNotes] = useState('');
    const [proofFile, setProofFile] = useState<File | null>(null);
    const [proofPreview, setProofPreview] = useState<string | null>(null);
    const [isDraggingProof, setIsDraggingProof] = useState(false);
    const [submittingStatus, setSubmittingStatus] = useState(false);
    const [statusErrors, setStatusErrors] = useState<Record<string, string>>(
        {},
    );
    const proofInputRef = useRef<HTMLInputElement | null>(null);

    // Optional Proof Replacement Form when already 'selesai'
    const [showReplaceForm, setShowReplaceForm] = useState(false);
    const [replaceNotes, setReplaceNotes] = useState('');
    const [replaceFile, setReplaceFile] = useState<File | null>(null);
    const [replacePreview, setReplacePreview] = useState<string | null>(null);
    const [submittingReplace, setSubmittingReplace] = useState(false);
    const [replaceErrors, setReplaceErrors] = useState<Record<string, string>>(
        {},
    );
    const replaceInputRef = useRef<HTMLInputElement | null>(null);

    const [copiedCoords, setCopiedCoords] = useState(false);
    const [lightbox, setLightbox] = useState<{
        open: boolean;
        src: string | null;
        title: string;
        subtitle?: string;
    }>({ open: false, src: null, title: '' });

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

    const assignProofFile = (file: File | undefined) => {
        if (!file) return;
        if (proofPreview) {
            URL.revokeObjectURL(proofPreview);
        }
        setProofFile(file);
        setProofPreview(URL.createObjectURL(file));
        setStatusErrors((prev) => ({ ...prev, proof_photo: '' }));
    };

    const clearProofFile = () => {
        setProofFile(null);
        if (proofPreview) {
            URL.revokeObjectURL(proofPreview);
            setProofPreview(null);
        }
        if (proofInputRef.current) {
            proofInputRef.current.value = '';
        }
    };

    const assignReplaceFile = (file: File | undefined) => {
        if (!file) return;
        if (replacePreview) {
            URL.revokeObjectURL(replacePreview);
        }
        setReplaceFile(file);
        setReplacePreview(URL.createObjectURL(file));
        setReplaceErrors((prev) => ({ ...prev, proof_photo: '' }));
    };

    const clearReplaceFile = () => {
        setReplaceFile(null);
        if (replacePreview) {
            URL.revokeObjectURL(replacePreview);
            setReplacePreview(null);
        }
        if (replaceInputRef.current) {
            replaceInputRef.current.value = '';
        }
    };

    const isCompleting = selectedStatus === 'selesai';
    const isRejecting = selectedStatus === 'ditolak';

    const handleStatusSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedStatus) return;

        setSubmittingStatus(true);
        setStatusErrors({});

        router.post(
            `/admin/reports/${report.id}/status`,
            {
                _method: 'patch',
                status: selectedStatus,
                notes,
                ...(isCompleting && proofFile
                    ? { proof_photo: proofFile }
                    : {}),
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onError: (errs) => {
                    setStatusErrors(errs as Record<string, string>);
                },
                onSuccess: () => {
                    setNotes('');
                    clearProofFile();
                    setStatusErrors({});
                },
                onFinish: () => {
                    setSubmittingStatus(false);
                },
            },
        );
    };

    const handleReplaceSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmittingReplace(true);
        setReplaceErrors({});

        router.post(
            `/admin/reports/${report.id}/completion-proof`,
            {
                notes: replaceNotes,
                ...(replaceFile ? { proof_photo: replaceFile } : {}),
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onError: (errs) => {
                    setReplaceErrors(errs as Record<string, string>);
                },
                onSuccess: () => {
                    setReplaceNotes('');
                    clearReplaceFile();
                    setShowReplaceForm(false);
                    setReplaceErrors({});
                },
                onFinish: () => {
                    setSubmittingReplace(false);
                },
            },
        );
    };

    return (
        <>
            <Head
                title={`Penanganan #DW-${String(report.id).padStart(4, '0')} - DrainWatch Admin`}
            />

            <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Command Top Banner */}
                <section className="dw-topo-surface rounded-2xl border border-slate-800/80 p-6 text-white">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-3">
                            <Link
                                href="/admin/reports"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:underline"
                            >
                                <ArrowLeft className="size-3.5" />
                                <span>Kembali ke Daftar Manajemen Laporan</span>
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
                                    Masuk {report.created_at_formatted} (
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
                                    OpenStreetMap
                                </a>
                            </Button>
                        </div>
                    </div>
                </section>

                {/* Main Split Operational Grid */}
                <div className="grid gap-6 xl:grid-cols-12">
                    {/* Left 7 Columns: Reporter Info, Initial Photo, Map & Existing Completion Documentation */}
                    <div className="space-y-6 xl:col-span-7">
                        {/* Reporter Identity & Description */}
                        <div className="rounded-2xl border border-border/80 bg-card p-6">
                            <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-border/70 bg-muted/25 p-4 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <User className="size-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                                            Identitas Pelapor
                                        </p>
                                        <p className="truncate text-sm font-bold text-foreground">
                                            {report.reporter.name}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <Mail className="size-3.5 shrink-0 text-primary" />
                                    <span className="truncate">
                                        {report.reporter.email}
                                    </span>
                                </div>
                            </div>

                            <h2 className="text-base font-bold text-foreground">
                                Deskripsi Kondisi Lapangan
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                                {report.description}
                            </p>

                            {report.photo_url ? (
                                <div className="mt-5 overflow-hidden rounded-2xl border border-border/80 bg-slate-950/90">
                                    <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-4 py-2 text-xs text-slate-300">
                                        <span className="font-semibold">
                                            Foto Kondisi Awal (Dari Warga)
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openLightbox(
                                                    report.photo_url!,
                                                    'Foto Kondisi Awal Laporan',
                                                    `Pelapor: ${report.reporter.name}`,
                                                )
                                            }
                                            className="inline-flex items-center gap-1 font-semibold text-cyan-300 hover:underline"
                                        >
                                            <Maximize2 className="size-3" />
                                            Perbesar
                                        </button>
                                    </div>
                                    <div className="aspect-[16/10] w-full">
                                        <img
                                            src={report.photo_url}
                                            alt={report.title}
                                            className="size-full object-contain"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-5 flex items-center gap-3 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-xs text-muted-foreground">
                                    <ImageOff className="size-4 shrink-0" />
                                    <span>
                                        Pelapor tidak menyertakan foto kondisi
                                        awal.
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Completed Documentation Display + Audited Replacement (when selesai) */}
                        {isFinalStatus && (
                            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/[0.04] p-6 dark:bg-emerald-950/20">
                                <div className="mb-4 flex flex-col gap-3 border-b border-emerald-500/20 pb-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <ShieldCheck className="size-5 text-emerald-600 dark:text-emerald-400" />
                                        <div>
                                            <h2 className="text-base font-bold text-foreground">
                                                Dokumentasi Hasil Perbaikan
                                            </h2>
                                            <p className="text-xs text-muted-foreground">
                                                Dokumentasi resmi penyelesaian
                                                yang terlihat pada halaman
                                                warga.
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            setShowReplaceForm((v) => !v)
                                        }
                                        className="rounded-xl text-xs font-semibold"
                                    >
                                        {showReplaceForm
                                            ? 'Tutup Form Pembaruan'
                                            : report.completion_photo_url
                                              ? 'Perbarui Dokumentasi'
                                              : 'Unggah Dokumentasi'}
                                    </Button>
                                </div>

                                {report.completion_photo_url ? (
                                    <div className="space-y-4">
                                        <div className="overflow-hidden rounded-2xl border border-emerald-500/40 bg-slate-950/90">
                                            <div className="relative aspect-[16/10] w-full">
                                                <img
                                                    src={
                                                        report.completion_photo_url
                                                    }
                                                    alt="Foto bukti hasil perbaikan"
                                                    className="size-full object-contain"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openLightbox(
                                                            report.completion_photo_url!,
                                                            'Foto Bukti Hasil Perbaikan',
                                                            `${report.completed_by_name ?? 'Petugas'} · ${report.completed_at_formatted ?? ''}`,
                                                        )
                                                    }
                                                    className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700/90 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-emerald-600"
                                                >
                                                    <Maximize2 className="size-3.5" />
                                                    Ukuran Penuh
                                                </button>
                                            </div>
                                        </div>

                                        <div className="rounded-xl border border-emerald-500/25 bg-card p-4 text-sm">
                                            <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                                                Catatan Hasil Perbaikan
                                            </p>
                                            <p className="mt-1 text-foreground">
                                                {report.completion_notes || '-'}
                                            </p>
                                            <div className="mt-3 flex flex-wrap gap-4 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <UserCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                                    {report.completed_by_name ??
                                                        'Petugas'}
                                                </span>
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Calendar className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                                    {report.completed_at_formatted ??
                                                        report.updated_at_formatted}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-start gap-2.5 rounded-xl border border-border/80 bg-card p-4 text-xs text-muted-foreground">
                                        <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                                        <span>
                                            Dokumentasi perbaikan belum tersedia
                                            pada laporan lama ini. Anda dapat
                                            melengkapinya kapan saja menggunakan
                                            tombol di atas.
                                        </span>
                                    </div>
                                )}

                                {/* Audited Documentation Replacement Form */}
                                {showReplaceForm && (
                                    <form
                                        onSubmit={handleReplaceSubmit}
                                        className="mt-5 space-y-4 rounded-xl border border-border bg-card p-4"
                                    >
                                        <p className="text-xs font-bold text-foreground">
                                            Pembaruan Dokumentasi Tercatat di
                                            Riwayat Audit
                                        </p>

                                        <div className="grid gap-1.5">
                                            <Label htmlFor="replace_proof_photo">
                                                Foto Bukti Perbaikan Terbaru *
                                            </Label>
                                            <input
                                                ref={replaceInputRef}
                                                id="replace_proof_photo"
                                                type="file"
                                                accept="image/jpeg,image/png,image/jpg,image/webp"
                                                onChange={(e) =>
                                                    assignReplaceFile(
                                                        e.target.files?.[0],
                                                    )
                                                }
                                                className="block w-full rounded-lg border border-input bg-background px-3 py-2 text-xs"
                                            />
                                            {replacePreview && (
                                                <div className="mt-2 overflow-hidden rounded-xl border border-border">
                                                    <img
                                                        src={replacePreview}
                                                        alt="Pratinjau pembaruan"
                                                        className="max-h-48 w-full bg-slate-950/90 object-contain"
                                                    />
                                                    <div className="flex justify-end p-2">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={
                                                                clearReplaceFile
                                                            }
                                                        >
                                                            Hapus
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                            <InputError
                                                message={
                                                    replaceErrors.proof_photo
                                                }
                                            />
                                        </div>

                                        <div className="grid gap-1.5">
                                            <Label htmlFor="replace_notes">
                                                Catatan Pembaruan Dokumentasi *
                                            </Label>
                                            <textarea
                                                id="replace_notes"
                                                rows={3}
                                                value={replaceNotes}
                                                onChange={(e) =>
                                                    setReplaceNotes(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Jelaskan pembaruan dokumentasi hasil perbaikan..."
                                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                            />
                                            <InputError
                                                message={replaceErrors.notes}
                                            />
                                        </div>

                                        <Button
                                            type="submit"
                                            size="sm"
                                            loading={submittingReplace}
                                            loadingText="Menyimpan..."
                                            className="rounded-xl font-semibold"
                                        >
                                            Simpan Pembaruan Dokumentasi
                                        </Button>
                                    </form>
                                )}
                            </div>
                        )}

                        {/* Spatial Map */}
                        <div className="rounded-2xl border border-border/80 bg-card p-6">
                            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h2 className="text-base font-bold text-foreground">
                                        Titik Koordinat Lokasi
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        {report.location_address ||
                                            'Koordinat presisi laporan lapangan'}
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

                    {/* Right 5 Columns: Handling Form + History Log */}
                    <div className="space-y-6 xl:col-span-5">
                        {/* Handling / Status Transition Panel */}
                        <div className="rounded-2xl border border-border/80 bg-card p-6">
                            <div className="mb-4 border-b border-border/70 pb-4">
                                <h2 className="text-base font-bold text-foreground">
                                    Panel Penanganan Petugas
                                </h2>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Transisi status mengikuti SOP resmi dan
                                    selalu tercatat dengan identitas petugas.
                                </p>
                            </div>

                            {isFinalStatus ? (
                                <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                                    <Lock className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                    <div className="text-xs">
                                        <p className="font-bold text-emerald-900 dark:text-emerald-200">
                                            Status Final: Selesai Diperbaiki
                                        </p>
                                        <p className="mt-1 leading-relaxed text-emerald-800/85 dark:text-emerald-300/85">
                                            Laporan telah diselesaikan secara
                                            resmi dan statusnya dikunci agar
                                            integritas riwayat tetap terjaga.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <form
                                    onSubmit={handleStatusSubmit}
                                    className="space-y-5"
                                >
                                    {/* Transition Status Options */}
                                    <div className="space-y-2">
                                        <Label>
                                            Pilih Status Tindak Lanjut *
                                        </Label>
                                        <div className="grid gap-2.5">
                                            {allowedNext.map((statusKey) => {
                                                const meta =
                                                    REPORT_STATUS_MAP[
                                                        statusKey
                                                    ];
                                                const active =
                                                    selectedStatus ===
                                                    statusKey;
                                                return (
                                                    <button
                                                        key={statusKey}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedStatus(
                                                                statusKey,
                                                            );
                                                            setStatusErrors({});
                                                        }}
                                                        className={cn(
                                                            'flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all',
                                                            active
                                                                ? 'border-primary bg-primary/8 ring-1 ring-primary/30'
                                                                : 'border-border/80 bg-background hover:bg-muted/40',
                                                        )}
                                                    >
                                                        <div className="space-y-1">
                                                            <p className="text-xs font-bold text-foreground">
                                                                {meta.label}
                                                            </p>
                                                            <p className="text-[11px] text-muted-foreground">
                                                                {
                                                                    meta.description
                                                                }
                                                            </p>
                                                        </div>
                                                        <span
                                                            className={cn(
                                                                'mt-0.5 size-4 shrink-0 rounded-full border-2',
                                                                active
                                                                    ? 'border-primary bg-primary'
                                                                    : 'border-muted-foreground/40',
                                                            )}
                                                        />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <InputError
                                            message={statusErrors.status}
                                        />
                                    </div>

                                    {/* Dedicated Mandatory Repair Documentation Upload when transitioning to 'selesai' */}
                                    {isCompleting && (
                                        <div className="space-y-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/[0.06] p-4 dark:bg-emerald-950/25">
                                            <div className="flex items-start gap-2.5">
                                                <Camera className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                                <div>
                                                    <h3 className="text-sm font-bold text-foreground">
                                                        Dokumentasi Hasil
                                                        Perbaikan{' '}
                                                        <span className="text-destructive">
                                                            *
                                                        </span>
                                                    </h3>
                                                    <p className="text-[11px] text-muted-foreground">
                                                        Wajib mengunggah foto
                                                        kondisi setelah
                                                        diperbaiki (JPG, JPEG,
                                                        PNG, WEBP · maks 5 MB).
                                                    </p>
                                                </div>
                                            </div>

                                            {!proofPreview ? (
                                                <div
                                                    onDragOver={(e) => {
                                                        e.preventDefault();
                                                        setIsDraggingProof(
                                                            true,
                                                        );
                                                    }}
                                                    onDragLeave={() =>
                                                        setIsDraggingProof(
                                                            false,
                                                        )
                                                    }
                                                    onDrop={(e) => {
                                                        e.preventDefault();
                                                        setIsDraggingProof(
                                                            false,
                                                        );
                                                        assignProofFile(
                                                            e.dataTransfer
                                                                .files?.[0],
                                                        );
                                                    }}
                                                    onClick={() =>
                                                        proofInputRef.current?.click()
                                                    }
                                                    className={cn(
                                                        'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors',
                                                        isDraggingProof
                                                            ? 'border-emerald-500 bg-emerald-500/15'
                                                            : 'border-emerald-500/40 bg-card hover:border-emerald-500',
                                                    )}
                                                >
                                                    <ImagePlus className="mb-2 size-6 text-emerald-600 dark:text-emerald-400" />
                                                    <p className="text-xs font-bold text-foreground">
                                                        Klik atau seret foto
                                                        bukti selesai ke sini
                                                    </p>
                                                    <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                                                        JPG / PNG / WEBP · Maks
                                                        5 MB
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="overflow-hidden rounded-xl border border-emerald-500/40 bg-card">
                                                    <div className="aspect-video bg-slate-950/90">
                                                        <img
                                                            src={proofPreview}
                                                            alt="Pratinjau foto bukti perbaikan"
                                                            className="size-full object-contain"
                                                        />
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2 border-t border-border/70 px-3 py-2">
                                                        <span className="truncate text-xs text-muted-foreground">
                                                            {proofFile?.name}
                                                        </span>
                                                        <div className="flex shrink-0 items-center gap-1.5">
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() =>
                                                                    proofInputRef.current?.click()
                                                                }
                                                            >
                                                                Ganti Foto
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="ghost"
                                                                onClick={
                                                                    clearProofFile
                                                                }
                                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            <input
                                                ref={proofInputRef}
                                                id="proof_photo"
                                                name="proof_photo"
                                                type="file"
                                                accept="image/jpeg,image/png,image/jpg,image/webp"
                                                onChange={(e) =>
                                                    assignProofFile(
                                                        e.target.files?.[0],
                                                    )
                                                }
                                                className="sr-only"
                                            />

                                            <InputError
                                                message={
                                                    statusErrors.proof_photo
                                                }
                                            />
                                        </div>
                                    )}

                                    {/* Notes / Reason Input */}
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="handling_notes">
                                            {isCompleting
                                                ? 'Catatan Hasil Perbaikan *'
                                                : isRejecting
                                                  ? 'Alasan Penolakan Laporan *'
                                                  : 'Catatan Penanganan Petugas'}
                                        </Label>
                                        <textarea
                                            id="handling_notes"
                                            rows={4}
                                            value={notes}
                                            onChange={(e) =>
                                                setNotes(e.target.value)
                                            }
                                            placeholder={
                                                isCompleting
                                                    ? 'Tuliskan ringkasan hasil pengerukan, perbaikan dinding saluran, dan kondisi aliran akhir...'
                                                    : isRejecting
                                                      ? 'Jelaskan alasan laporan ditolak agar pelapor mendapat informasi yang jelas...'
                                                      : 'Tambahkan catatan verifikasi atau jadwal pengerjaan lapangan (opsional)...'
                                            }
                                            className="flex min-h-[96px] w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                        />
                                        <InputError
                                            message={statusErrors.notes}
                                        />
                                    </div>

                                    {isCompleting && !proofFile && (
                                        <p className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                                            <AlertCircle className="size-3.5 shrink-0" />
                                            Unggah foto kondisi sesudah
                                            perbaikan untuk mengaktifkan
                                            Konfirmasi Penyelesaian.
                                        </p>
                                    )}

                                    <Button
                                        type="submit"
                                        size="lg"
                                        loading={submittingStatus}
                                        loadingText="Memproses Pembaruan..."
                                        disabled={!selectedStatus}
                                        className={cn(
                                            'h-11 w-full rounded-xl font-bold',
                                            isCompleting &&
                                                'bg-emerald-600 text-white hover:bg-emerald-700',
                                            isRejecting &&
                                                'bg-rose-600 text-white hover:bg-rose-700',
                                        )}
                                    >
                                        {isCompleting ? (
                                            <>
                                                <CheckCircle2 className="mr-2 size-4" />
                                                Konfirmasi Penyelesaian
                                            </>
                                        ) : (
                                            <>
                                                <Send className="mr-2 size-4" />
                                                Simpan Pembaruan Status
                                            </>
                                        )}
                                    </Button>
                                </form>
                            )}
                        </div>

                        {/* Status & Audit History */}
                        <div className="rounded-2xl border border-border/80 bg-card p-6">
                            <div className="mb-4 flex items-center gap-2">
                                <History className="size-4 text-primary" />
                                <h2 className="text-base font-bold text-foreground">
                                    Riwayat Penanganan Tercatat
                                </h2>
                            </div>

                            {report.status_histories.length === 0 ? (
                                <p className="text-xs text-muted-foreground">
                                    Belum ada riwayat perubahan status untuk
                                    laporan ini.
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {report.status_histories.map((item) => (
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
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openLightbox(
                                                            item.proof_photo_url!,
                                                            'Foto Bukti Hasil Perbaikan',
                                                            `${item.officer_name} · ${item.created_at_formatted}`,
                                                        )
                                                    }
                                                    className="mt-3 flex w-full items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2 text-left hover:bg-emerald-500/15"
                                                >
                                                    <img
                                                        src={
                                                            item.proof_photo_url
                                                        }
                                                        alt="Thumbnail bukti perbaikan"
                                                        className="size-12 shrink-0 rounded-lg object-cover"
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                                            Lampiran Foto
                                                            Penyelesaian
                                                        </p>
                                                        <p className="text-[11px] text-muted-foreground">
                                                            Klik untuk
                                                            memperbesar
                                                        </p>
                                                    </div>
                                                </button>
                                            )}

                                            <p className="mt-2 text-[11px] text-muted-foreground">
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

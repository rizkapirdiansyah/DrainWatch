import { Head, Link, setLayoutProps, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Camera,
    CheckCircle2,
    Compass,
    FileText,
    ImagePlus,
    MapPin,
    Send,
    Trash2,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import InputError from '@/components/input-error';
import LocationPickerMap, {
    type LocationCoordinates,
} from '@/components/LocationPickerMap';
import { TextReveal } from '@/components/text-reveal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const FALLBACK_CATEGORIES = [
    'Saluran tersumbat',
    'Sedimentasi',
    'Saluran rusak',
    'Luapan air atau banjir',
    'Lainnya',
];

export default function CreateReport({
    categories = FALLBACK_CATEGORIES,
}: {
    categories?: string[];
}) {
    setLayoutProps({
        breadcrumbs: [{ title: 'Buat Laporan Baru', href: '/reports/create' }],
    });

    const activeCategories =
        categories.length > 0 ? categories : FALLBACK_CATEGORIES;
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        title: '',
        category: '',
        description: '',
        latitude: '' as string | number,
        longitude: '' as string | number,
        location_address: '',
        photo: null as File | null,
    });

    const handleLocationSelect = (coords: LocationCoordinates | null) => {
        if (coords) {
            setData((prev) => ({
                ...prev,
                latitude: coords.lat,
                longitude: coords.lng,
            }));
        } else {
            setData((prev) => ({
                ...prev,
                latitude: '',
                longitude: '',
            }));
        }
    };

    const assignPhotoFile = (file: File | undefined) => {
        if (!file) return;
        if (photoPreview) {
            URL.revokeObjectURL(photoPreview);
        }
        setData('photo', file);
        setPhotoPreview(URL.createObjectURL(file));
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        assignPhotoFile(e.target.files?.[0]);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            assignPhotoFile(file);
        }
    };

    const handleRemovePhoto = () => {
        setData('photo', null);
        if (photoPreview) {
            URL.revokeObjectURL(photoPreview);
            setPhotoPreview(null);
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/reports', {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const hasCoordinates =
        data.latitude !== '' &&
        data.longitude !== '' &&
        !Number.isNaN(Number(data.latitude)) &&
        !Number.isNaN(Number(data.longitude));

    const hasDetails =
        data.title.trim().length > 0 &&
        data.category.trim().length > 0 &&
        data.description.trim().length > 0;

    return (
        <>
            <Head title="Buat Laporan Drainase - DrainWatch" />

            <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Spatial Intake Header */}
                <section className="dw-topo-surface rounded-2xl border border-slate-800/80 p-6 text-white">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-2">
                            <Link
                                href="/reports"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:underline"
                            >
                                <ArrowLeft className="size-3.5" />
                                <span>Kembali ke Riwayat Laporan</span>
                            </Link>
                            <TextReveal
                                as="h1"
                                text="Laporkan Titik Masalah Drainase"
                                className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                            />
                            <p className="max-w-2xl text-sm text-slate-300">
                                Tandai lokasi saluran tepat pada peta
                                OpenStreetMap, lengkapi detail kerusakan, dan
                                unggah foto kondisi lapangan agar petugas segera
                                memverifikasi.
                            </p>
                        </div>

                        {/* Live Completion Checklist */}
                        <div className="grid grid-cols-3 gap-2.5 self-start rounded-xl border border-white/12 bg-slate-950/60 p-3 text-xs backdrop-blur-md lg:self-center">
                            <div className="flex items-center gap-2 px-1.5">
                                <span
                                    className={cn(
                                        'size-2 shrink-0 rounded-full',
                                        hasCoordinates
                                            ? 'bg-emerald-400'
                                            : 'bg-amber-400',
                                    )}
                                />
                                <span className="font-medium text-slate-200">
                                    1. Titik Peta
                                </span>
                            </div>
                            <div className="flex items-center gap-2 px-1.5">
                                <span
                                    className={cn(
                                        'size-2 shrink-0 rounded-full',
                                        hasDetails
                                            ? 'bg-emerald-400'
                                            : 'bg-slate-500',
                                    )}
                                />
                                <span className="font-medium text-slate-200">
                                    2. Deskripsi
                                </span>
                            </div>
                            <div className="flex items-center gap-2 px-1.5">
                                <span
                                    className={cn(
                                        'size-2 shrink-0 rounded-full',
                                        photoPreview
                                            ? 'bg-emerald-400'
                                            : 'bg-slate-500',
                                    )}
                                />
                                <span className="font-medium text-slate-200">
                                    3. Foto Awal
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Form Workbench */}
                <form
                    onSubmit={handleSubmit}
                    className="grid gap-6 xl:grid-cols-12"
                >
                    {/* Left Spatial Column (7 cols) */}
                    <div className="space-y-6 xl:col-span-7">
                        <div className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6">
                            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <Compass className="size-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-foreground">
                                            Penentuan Koordinat GIS{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </h2>
                                        <p className="text-xs text-muted-foreground">
                                            Klik peta, geser pin, atau gunakan
                                            GPS perangkat untuk mengunci titik.
                                        </p>
                                    </div>
                                </div>

                                {hasCoordinates ? (
                                    <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
                                        <CheckCircle2 className="size-3.5" />
                                        {Number(data.latitude).toFixed(5)},{' '}
                                        {Number(data.longitude).toFixed(5)}
                                    </span>
                                ) : (
                                    <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                                        <AlertCircle className="size-3.5" />
                                        Wajib pilih titik
                                    </span>
                                )}
                            </div>

                            <LocationPickerMap
                                height={420}
                                onLocationSelect={handleLocationSelect}
                                label="Klik peta untuk menandai titik masalah drainase"
                            />

                            {(errors.latitude || errors.longitude) && (
                                <div className="mt-3 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive">
                                    {errors.latitude || errors.longitude}
                                </div>
                            )}

                            {/* Coordinate Readout & Location Patokan */}
                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="latitude">
                                        Latitude (Garis Lintang)
                                    </Label>
                                    <Input
                                        id="latitude"
                                        readOnly
                                        value={
                                            data.latitude !== ''
                                                ? String(data.latitude)
                                                : ''
                                        }
                                        placeholder="Terisi otomatis dari peta"
                                        className="h-10 bg-muted/40 font-mono text-xs tabular-nums"
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="longitude">
                                        Longitude (Garis Bujur)
                                    </Label>
                                    <Input
                                        id="longitude"
                                        readOnly
                                        value={
                                            data.longitude !== ''
                                                ? String(data.longitude)
                                                : ''
                                        }
                                        placeholder="Terisi otomatis dari peta"
                                        className="h-10 bg-muted/40 font-mono text-xs tabular-nums"
                                    />
                                </div>
                            </div>

                            <div className="mt-4 grid gap-1.5">
                                <Label htmlFor="location_address">
                                    Alamat / Patokan Lokasi (Opsional)
                                </Label>
                                <div className="relative">
                                    <MapPin className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
                                    <Input
                                        id="location_address"
                                        type="text"
                                        value={data.location_address}
                                        onChange={(e) =>
                                            setData(
                                                'location_address',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: Depan SDN 1, Jl. Raden Intan, Tanjung Karang"
                                        className="h-10 pl-9"
                                    />
                                </div>
                                <InputError message={errors.location_address} />
                            </div>
                        </div>
                    </div>

                    {/* Right Form Column (5 cols) */}
                    <div className="space-y-6 xl:col-span-5">
                        <div className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6">
                            <div className="mb-5 flex items-center gap-2.5 border-b border-border/70 pb-4">
                                <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <FileText className="size-5" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-foreground">
                                        Detail Permasalahan
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Lengkapi judul, kategori, uraian
                                        kondisi, dan foto awal.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-5">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="title">
                                        Judul Laporan{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <Input
                                        id="title"
                                        type="text"
                                        required
                                        value={data.title}
                                        onChange={(e) =>
                                            setData('title', e.target.value)
                                        }
                                        placeholder="Contoh: Gorong-gorong tersumbat sampah di simpang tiga"
                                        className="h-10"
                                    />
                                    <InputError message={errors.title} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="category">
                                        Kategori Masalah{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <select
                                        id="category"
                                        name="category"
                                        required
                                        value={data.category}
                                        onChange={(e) =>
                                            setData('category', e.target.value)
                                        }
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                    >
                                        <option value="">
                                            -- Pilih kategori masalah --
                                        </option>
                                        {activeCategories.map((cat) => (
                                            <option key={cat} value={cat}>
                                                {cat}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.category} />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="description">
                                        Deskripsi Kondisi{' '}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <textarea
                                        id="description"
                                        rows={4}
                                        required
                                        value={data.description}
                                        onChange={(e) =>
                                            setData(
                                                'description',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Jelaskan kondisi genangan, estimasi panjang saluran terdampak, atau potensi bahaya sekitar..."
                                        className="flex min-h-[112px] w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                    />
                                    <InputError message={errors.description} />
                                </div>

                                {/* Photo Upload Dropzone */}
                                <div className="grid gap-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="photo">
                                            Foto Kondisi Awal
                                        </Label>
                                        <span className="font-mono text-[11px] text-muted-foreground">
                                            JPG, PNG, WEBP · Maks 5 MB
                                        </span>
                                    </div>

                                    {!photoPreview ? (
                                        <div
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                setIsDragging(true);
                                            }}
                                            onDragLeave={() =>
                                                setIsDragging(false)
                                            }
                                            onDrop={handleDrop}
                                            onClick={() =>
                                                fileInputRef.current?.click()
                                            }
                                            className={cn(
                                                'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors',
                                                isDragging
                                                    ? 'border-primary bg-primary/8'
                                                    : 'border-border bg-muted/25 hover:border-primary/50 hover:bg-muted/45',
                                            )}
                                        >
                                            <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                <ImagePlus className="size-5" />
                                            </div>
                                            <p className="text-sm font-semibold text-foreground">
                                                Klik atau seret foto ke area ini
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Foto lapangan membantu petugas
                                                memverifikasi tingkat urgensi.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="overflow-hidden rounded-2xl border border-border bg-muted/20">
                                            <div className="relative aspect-video w-full bg-slate-950/90">
                                                <img
                                                    src={photoPreview}
                                                    alt="Pratinjau foto laporan"
                                                    className="size-full object-contain"
                                                />
                                            </div>
                                            <div className="flex items-center justify-between gap-2 border-t border-border/70 px-3.5 py-2.5">
                                                <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
                                                    <Camera className="size-3.5 shrink-0 text-primary" />
                                                    <span className="truncate">
                                                        {data.photo?.name}
                                                    </span>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            fileInputRef.current?.click()
                                                        }
                                                    >
                                                        Ganti
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={
                                                            handleRemovePhoto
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
                                        ref={fileInputRef}
                                        id="photo"
                                        type="file"
                                        accept="image/jpeg,image/png,image/jpg,image/webp"
                                        onChange={handlePhotoChange}
                                        className="sr-only"
                                    />
                                    <InputError message={errors.photo} />
                                </div>

                                <Button
                                    type="submit"
                                    size="lg"
                                    loading={processing}
                                    loadingText="Mengirim Laporan..."
                                    className="h-11 w-full rounded-xl font-bold"
                                >
                                    <Send className="mr-2 size-4" />
                                    Kirim Laporan Drainase
                                </Button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}

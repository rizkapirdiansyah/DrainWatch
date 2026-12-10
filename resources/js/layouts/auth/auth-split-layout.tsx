import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Compass,
    Layers,
    MapPin,
    Radio,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="grid min-h-dvh w-full overflow-x-clip bg-background lg:grid-cols-12">
            {/* Left Hydro-GIS Telemetry Showcase */}
            <aside className="dw-topo-surface relative hidden flex-col justify-between overflow-hidden border-r border-slate-800/80 p-10 text-slate-100 lg:col-span-5 lg:flex xl:p-12">
                {/* Brand & Operational Tag */}
                <div className="relative z-10 flex items-center justify-between gap-4">
                    <Link
                        href={home()}
                        className="inline-flex items-center focus-visible:outline-none"
                    >
                        <AppLogo inverted subtitle="GIS Pemantauan Drainase" />
                    </Link>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-cyan-300 uppercase">
                        <Radio className="size-3" />
                        OSM Spatial
                    </span>
                </div>

                {/* Middle Value Statement & GIS Coordinate Card */}
                <div className="relative z-10 my-auto max-w-md space-y-6 py-8">
                    <div className="space-y-3">
                        <p className="font-mono text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                            Pantau Drainase, Bangun Lingkungan Lebih Baik.
                        </p>
                        <h2 className="text-2xl leading-snug font-extrabold tracking-tight text-white xl:text-3xl">
                            Akses terpadu warga & tim teknis dalam satu peta
                            operasional.
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-300/85">
                            Satu portal autentikasi yang otomatis mengarahkan
                            masyarakat ke ruang pelaporan geospasial dan petugas
                            dinas ke pusat kendali penanganan.
                        </p>
                    </div>

                    {/* Visual Spatial Pipeline Preview */}
                    <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-md">
                        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                            <span className="font-mono text-[11px] font-semibold text-slate-200">
                                PIPELINE PENANGANAN GIS
                            </span>
                            <span className="font-mono text-[10px] text-cyan-300 tabular-nums">
                                5.4297° S · 105.2625° E
                            </span>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30">
                                    <MapPin className="size-3.5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-white">
                                        1. Pin Koordinat & Foto Lapangan
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                        Pelaporan berbasis titik peta
                                        OpenStreetMap & GPS perangkat.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/20 text-sky-300 ring-1 ring-sky-400/30">
                                    <Layers className="size-3.5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-white">
                                        2. Verifikasi & Penugasan Lapangan
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                        Regu pemeliharaan memproses laporan
                                        dengan catatan riwayat terbuka.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
                                    <CheckCircle2 className="size-3.5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-white">
                                        3. Foto Bukti Hasil Perbaikan
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                        Dokumentasi sebelum & sesudah perbaikan
                                        dapat diverifikasi warga.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Datum */}
                <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                        <Compass className="size-3.5 text-cyan-400" />
                        <span>DrainWatch Environmental GIS</span>
                    </span>
                    <span className="font-mono text-[11px]">
                        TLS · CSRF Protected
                    </span>
                </div>
            </aside>

            {/* Right Form Workspace */}
            <main className="relative flex flex-col justify-between px-5 py-7 sm:px-8 lg:col-span-7 lg:px-14">
                <div
                    aria-hidden="true"
                    className="gis-grid-pattern pointer-events-none absolute inset-0 opacity-45"
                />

                <div className="relative z-10 flex items-center justify-between gap-3">
                    <Link
                        href={home()}
                        className="inline-flex items-center lg:hidden"
                    >
                        <AppLogo subtitle="GIS Drainase" />
                    </Link>

                    <div className="hidden lg:block" />

                    <Link
                        href={home()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-card/85 px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ArrowLeft className="size-3.5" />
                        <span>Beranda</span>
                    </Link>
                </div>

                <div className="relative z-10 mx-auto my-auto w-full max-w-md py-8">
                    <div className="mb-6 space-y-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
                            AUTENTIKASI SISTEM
                        </span>
                        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[28px]">
                            {title}
                        </h1>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                            {description}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-border/90 bg-card p-6 shadow-sm sm:p-7">
                        {children}
                    </div>
                </div>

                <div className="relative z-10 flex flex-col items-center justify-between gap-2 border-t border-border/60 pt-4 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
                    <span>
                        DrainWatch — Pantau Drainase, Bangun Lingkungan Lebih
                        Baik.
                    </span>
                    <span className="font-mono text-[11px]">
                        Portal Warga & Petugas
                    </span>
                </div>
            </main>
        </div>
    );
}

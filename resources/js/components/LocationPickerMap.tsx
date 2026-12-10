import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
    AlertCircle,
    Check,
    CheckCircle2,
    Copy,
    Crosshair,
    HelpCircle,
    Loader2,
    MapPin,
    Navigation,
    RotateCcw,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface LocationCoordinates {
    lat: number;
    lng: number;
}

export interface LocationPickerMapProps {
    /** Koordinat awal jika sudah ada (misal edit laporan). Default: null */
    initialLocation?: LocationCoordinates | null;
    /** Callback saat pengguna memilih lokasi baru atau saat mengosongkan/reset lokasi */
    onLocationSelect?: (location: LocationCoordinates | null) => void;
    /** Kustomisasi tinggi peta (default: 420px) */
    height?: string | number;
    /** Mode lihat saja (tanpa bisa klik / drag marker) */
    readOnly?: boolean;
    /** ClassName tambahan untuk container pembungkus */
    className?: string;
    /** Label bantuan petunjuk */
    label?: string;
}

// Pusat awal Kota Bandar Lampung, Lampung, Indonesia
const BANDAR_LAMPUNG_CENTER: LocationCoordinates = {
    lat: -5.4297,
    lng: 105.2625,
};

const DEFAULT_ZOOM = 13;
const DETAIL_ZOOM = 16;

/**
 * Membuat custom HTML SVG DivIcon untuk marker Leaflet.
 *
 * Catatan Geometri Hallmark:
 * Leaflet secara otomatis menempatkan elemen .leaflet-marker-icon pada koordinat
 * dengan offset (point.x - iconAnchor.x, point.y - iconAnchor.y).
 * Dengan iconSize: [40, 48] dan iconAnchor: [20, 48], titik ujung jarum (tip)
 * berada tepat di x = 20, y = 48.
 * JANGAN menambahkan class transform seperti `-translate-x-1/2` atau `-translate-y-full`
 * pada container dalam agar tidak terjadi pergeseran posisi ganda (double-shift).
 */
function createCustomPinIcon(isDraggable: boolean = true): L.DivIcon {
    return L.divIcon({
        className: 'drainwatch-custom-marker',
        html: `
            <div class="relative w-[40px] h-[48px] select-none pointer-events-auto cursor-${isDraggable ? 'grab active:cursor-grabbing' : 'default'}">
                <svg width="40" height="48" viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full drop-shadow-md">
                    <!-- Badan Pin -->
                    <path d="M20 47C20 47 36 29.5 36 18C36 9.16344 28.8366 2 20 2C11.1634 2 4 9.16344 4 18C4 29.5 20 47 20 47Z" fill="var(--color-primary, #0284c7)" stroke="var(--color-background, #ffffff)" stroke-width="2.5" stroke-linejoin="round"/>
                    <!-- Lingkaran Luar Putih -->
                    <circle cx="20" cy="18" r="7" fill="var(--color-primary-foreground, #ffffff)"/>
                    <!-- Titik Pusat Bidik Pin -->
                    <circle cx="20" cy="18" r="3.5" fill="var(--color-primary, #0284c7)"/>
                </svg>
                <!-- Bayangan Titik Tanah -->
                <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-1 bg-black/25 dark:bg-black/45 rounded-full blur-[1px] pointer-events-none -z-10"></div>
            </div>
        `,
        iconSize: [40, 48],
        iconAnchor: [20, 48],
        popupAnchor: [0, -48],
    });
}

export const LocationPickerMap: React.FC<LocationPickerMapProps> = ({
    initialLocation = null,
    onLocationSelect,
    height = 420,
    readOnly = false,
    className,
    label = 'Pilih Titik Lokasi Drainase',
}) => {
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);

    // Ref untuk melacak status mount komponen guna mencegah update state setelah unmount
    const isMountedRef = useRef<boolean>(true);

    // Ref untuk timer agar selalu dapat dibersihkan saat unmount
    const resizeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Ref untuk callback onLocationSelect agar event listener Leaflet tidak terkena stale closure
    const onLocationSelectRef = useRef(onLocationSelect);
    useEffect(() => {
        onLocationSelectRef.current = onLocationSelect;
    }, [onLocationSelect]);

    // Ref untuk membaca mode readOnly terbaru di dalam listener drag Leaflet
    const readOnlyRef = useRef(readOnly);
    useEffect(() => {
        readOnlyRef.current = readOnly;
    }, [readOnly]);

    // State lokasi yang dipilih saat ini
    const [selectedLocation, setSelectedLocation] =
        useState<LocationCoordinates | null>(initialLocation ?? null);

    // Status Geolocation
    const [isLocating, setIsLocating] = useState<boolean>(false);
    const [geoFeedback, setGeoFeedback] = useState<{
        type: 'success' | 'error' | 'info';
        message: string;
    } | null>(null);

    // Status salin koordinat ke clipboard
    const [copied, setCopied] = useState<boolean>(false);

    /**
     * Memperbarui marker dan mengumumkan perubahan koordinat ke parent.
     */
    const setMarkerAndNotify = useCallback(
        (lat: number, lng: number, flyToMap: boolean = false) => {
            const newCoords: LocationCoordinates = {
                lat: Number(lat.toFixed(7)),
                lng: Number(lng.toFixed(7)),
            };

            setSelectedLocation(newCoords);
            onLocationSelectRef.current?.(newCoords);

            const map = mapInstanceRef.current;
            if (!map) return;

            if (markerRef.current) {
                markerRef.current.setLatLng([newCoords.lat, newCoords.lng]);
            } else {
                const marker = L.marker([newCoords.lat, newCoords.lng], {
                    icon: createCustomPinIcon(!readOnlyRef.current),
                    draggable: !readOnlyRef.current,
                    title: 'Titik Lokasi Drainase Terpilih',
                }).addTo(map);

                marker.bindPopup(
                    `<div class="text-xs font-sans p-1">
                        <strong class="font-semibold block mb-0.5">Titik Lokasi Drainase</strong>
                        <span class="font-mono text-muted-foreground">${newCoords.lat.toFixed(6)}, ${newCoords.lng.toFixed(6)}</span>
                    </div>`,
                );

                marker.on('dragend', () => {
                    if (readOnlyRef.current) return;
                    const pos = marker.getLatLng();
                    setMarkerAndNotify(pos.lat, pos.lng, false);
                });

                markerRef.current = marker;
            }

            if (flyToMap) {
                map.flyTo([newCoords.lat, newCoords.lng], DETAIL_ZOOM, {
                    duration: 1.2,
                });
            }
        },
        [],
    );

    // Inisialisasi Peta Leaflet (Aman dari inisialisasi ganda pada React 18/19 StrictMode)
    useEffect(() => {
        isMountedRef.current = true;
        const container = mapContainerRef.current;
        if (!container) return;

        // Jika container masih membawa id leaflet lama dari siklus sebelumnya, bersihkan
        if ((container as unknown as { _leaflet_id?: unknown })._leaflet_id) {
            delete (container as unknown as { _leaflet_id?: unknown })
                ._leaflet_id;
        }

        // Tentukan titik awal peta
        const startLat = initialLocation?.lat ?? BANDAR_LAMPUNG_CENTER.lat;
        const startLng = initialLocation?.lng ?? BANDAR_LAMPUNG_CENTER.lng;
        const startZoom = initialLocation ? DETAIL_ZOOM : DEFAULT_ZOOM;

        const map = L.map(container, {
            center: [startLat, startLng],
            zoom: startZoom,
            zoomControl: false,
        });

        // Layer Tile OpenStreetMap resmi
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> kontributor',
            maxZoom: 19,
        }).addTo(map);

        // Zoom control di kanan bawah agar tidak bertabrakan dengan overlay petunjuk
        L.control.zoom({ position: 'bottomright' }).addTo(map);

        mapInstanceRef.current = map;

        // Pasang marker awal jika initialLocation tersedia
        if (initialLocation) {
            const marker = L.marker(
                [initialLocation.lat, initialLocation.lng],
                {
                    icon: createCustomPinIcon(!readOnlyRef.current),
                    draggable: !readOnlyRef.current,
                    title: 'Titik Lokasi Drainase Terpilih',
                },
            ).addTo(map);

            marker.bindPopup(
                `<div class="text-xs font-sans p-1">
                    <strong class="font-semibold block mb-0.5">Titik Lokasi Drainase</strong>
                    <span class="font-mono text-muted-foreground">${initialLocation.lat.toFixed(6)}, ${initialLocation.lng.toFixed(6)}</span>
                </div>`,
            );

            marker.on('dragend', () => {
                if (readOnlyRef.current) return;
                const pos = marker.getLatLng();
                setMarkerAndNotify(pos.lat, pos.lng, false);
            });

            markerRef.current = marker;
        }

        // Listener event klik pada peta
        map.on('click', (e: L.LeafletMouseEvent) => {
            if (readOnlyRef.current) return;
            setMarkerAndNotify(e.latlng.lat, e.latlng.lng, false);
            setGeoFeedback(null);
        });

        // Penyesuaian ukuran setelah render pertama
        resizeTimerRef.current = setTimeout(() => {
            if (isMountedRef.current && mapInstanceRef.current) {
                mapInstanceRef.current.invalidateSize();
            }
        }, 200);

        // Cleanup saat unmount
        return () => {
            isMountedRef.current = false;

            if (resizeTimerRef.current) {
                clearTimeout(resizeTimerRef.current);
                resizeTimerRef.current = null;
            }

            if (copiedTimerRef.current) {
                clearTimeout(copiedTimerRef.current);
                copiedTimerRef.current = null;
            }

            if (mapInstanceRef.current) {
                mapInstanceRef.current.off();
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }

            markerRef.current = null;
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Sinkronisasi dinamis jika `initialLocation` diubah dari parent component
    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!map) return;

        if (!initialLocation) {
            // Parent mengubah koordinat menjadi kosong / null
            if (markerRef.current) {
                map.removeLayer(markerRef.current);
                markerRef.current = null;
            }
            setSelectedLocation(null);
            return;
        }

        const { lat, lng } = initialLocation;

        // Cek apakah lokasi benar-benar berbeda dari state saat ini (toleransi ~0.1 meter)
        const isDifferent =
            !selectedLocation ||
            Math.abs(selectedLocation.lat - lat) > 0.000001 ||
            Math.abs(selectedLocation.lng - lng) > 0.000001;

        if (isDifferent) {
            setSelectedLocation({ lat, lng });

            if (markerRef.current) {
                markerRef.current.setLatLng([lat, lng]);
            } else {
                const marker = L.marker([lat, lng], {
                    icon: createCustomPinIcon(!readOnlyRef.current),
                    draggable: !readOnlyRef.current,
                    title: 'Titik Lokasi Drainase Terpilih',
                }).addTo(map);

                marker.bindPopup(
                    `<div class="text-xs font-sans p-1">
                        <strong class="font-semibold block mb-0.5">Titik Lokasi Drainase</strong>
                        <span class="font-mono text-muted-foreground">${lat.toFixed(6)}, ${lng.toFixed(6)}</span>
                    </div>`,
                );

                marker.on('dragend', () => {
                    if (readOnlyRef.current) return;
                    const pos = marker.getLatLng();
                    setMarkerAndNotify(pos.lat, pos.lng, false);
                });

                markerRef.current = marker;
            }

            map.setView([lat, lng], Math.max(map.getZoom(), DETAIL_ZOOM));
        }
    }, [initialLocation, setMarkerAndNotify]);

    // Deteksi Lokasi Pengguna via Geolocation API
    const handleUseCurrentLocation = () => {
        if (!navigator.geolocation) {
            setGeoFeedback({
                type: 'error',
                message:
                    'Perangkat atau browser Anda tidak mendukung Geolocation.',
            });
            return;
        }

        setIsLocating(true);
        setGeoFeedback({
            type: 'info',
            message: 'Mendeteksi titik koordinat perangkat Anda...',
        });

        navigator.geolocation.getCurrentPosition(
            (position) => {
                if (!isMountedRef.current) return;
                setIsLocating(false);
                const { latitude, longitude } = position.coords;
                setMarkerAndNotify(latitude, longitude, true);
                setGeoFeedback({
                    type: 'success',
                    message: 'Lokasi Anda berhasil ditemukan dan ditandai.',
                });
            },
            (error) => {
                if (!isMountedRef.current) return;
                setIsLocating(false);
                let message = 'Gagal mengambil lokasi GPS perangkat.';
                if (error.code === error.PERMISSION_DENIED) {
                    message =
                        'Izin akses lokasi ditolak. Silakan izinkan lokasi pada peramban Anda.';
                } else if (error.code === error.POSITION_UNAVAILABLE) {
                    message = 'Informasi lokasi GPS tidak tersedia.';
                } else if (error.code === error.TIMEOUT) {
                    message = 'Waktu permintaan lokasi GPS habis (timeout).';
                }
                setGeoFeedback({ type: 'error', message });
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            },
        );
    };

    // Reset titik lokasi: bersihkan peta, kosongkan state, dan beri tahu parent (null)
    const handleReset = () => {
        if (readOnly) return;

        if (markerRef.current && mapInstanceRef.current) {
            mapInstanceRef.current.removeLayer(markerRef.current);
            markerRef.current = null;
        }

        setSelectedLocation(null);
        setGeoFeedback(null);
        onLocationSelectRef.current?.(null);

        mapInstanceRef.current?.setView(
            [BANDAR_LAMPUNG_CENTER.lat, BANDAR_LAMPUNG_CENTER.lng],
            DEFAULT_ZOOM,
        );
    };

    // Salin koordinat ke clipboard
    const handleCopyCoordinates = () => {
        if (!selectedLocation) return;
        const text = `${selectedLocation.lat}, ${selectedLocation.lng}`;
        void navigator.clipboard.writeText(text);
        setCopied(true);

        if (copiedTimerRef.current) {
            clearTimeout(copiedTimerRef.current);
        }
        copiedTimerRef.current = setTimeout(() => {
            if (isMountedRef.current) {
                setCopied(false);
            }
        }, 2000);
    };

    const containerHeightStyle =
        typeof height === 'number' ? `${height}px` : height;

    return (
        <div className={cn('flex w-full flex-col gap-2.5', className)}>
            {/* Header Informasi & Tombol Tindakan */}
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div className="flex items-center gap-1.5">
                    <MapPin className="size-4 shrink-0 text-primary" />
                    <label className="text-sm font-medium text-foreground">
                        {label}
                    </label>
                </div>

                {!readOnly && (
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleUseCurrentLocation}
                            disabled={isLocating}
                            className="h-8 cursor-pointer text-xs font-normal transition-colors"
                        >
                            {isLocating ? (
                                <Loader2 className="mr-1.5 size-3.5 animate-spin text-primary" />
                            ) : (
                                <Navigation className="mr-1.5 size-3.5 text-primary" />
                            )}
                            <span>
                                {isLocating
                                    ? 'Mencari Lokasi...'
                                    : 'Gunakan Lokasi Saya'}
                            </span>
                        </Button>

                        {selectedLocation && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleReset}
                                className="h-8 cursor-pointer text-xs text-muted-foreground transition-colors hover:text-foreground"
                                title="Reset dan hapus titik pilihan"
                            >
                                <RotateCcw className="mr-1 size-3.5" />
                                <span>Reset</span>
                            </Button>
                        )}
                    </div>
                )}
            </div>

            {/* Kotak Area Peta Leaflet */}
            <div
                data-lenis-prevent="true"
                className="relative w-full overflow-hidden rounded-xl border border-border bg-card shadow-xs"
            >
                {/* Petunjuk melayang bagi pengguna */}
                {!readOnly && (
                    <div className="pointer-events-none absolute top-3 left-3 z-[400] flex items-center gap-1.5 rounded-lg border border-border/80 bg-background/90 px-3 py-1.5 text-xs text-muted-foreground shadow-xs backdrop-blur-xs dark:bg-card/90">
                        <Crosshair className="size-3.5 shrink-0 text-primary" />
                        <span>
                            Klik pada peta atau geser pin untuk menetapkan titik
                        </span>
                    </div>
                )}

                {/* Wadah Leaflet Map */}
                <div
                    ref={mapContainerRef}
                    data-lenis-prevent="true"
                    style={{ height: containerHeightStyle }}
                    className="z-0 w-full outline-hidden select-none"
                    aria-label="Peta Penunjuk Lokasi Drainase"
                />
            </div>

            {/* Status Geolocation / Error Feedback */}
            {geoFeedback && (
                <div
                    className={cn(
                        'flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-opacity duration-200',
                        geoFeedback.type === 'error' &&
                            'border border-destructive/20 bg-destructive/10 text-destructive',
                        geoFeedback.type === 'success' &&
                            'border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
                        geoFeedback.type === 'info' &&
                            'border border-border bg-muted text-muted-foreground',
                    )}
                >
                    {geoFeedback.type === 'error' && (
                        <AlertCircle className="size-3.5 shrink-0" />
                    )}
                    {geoFeedback.type === 'success' && (
                        <CheckCircle2 className="size-3.5 shrink-0" />
                    )}
                    {geoFeedback.type === 'info' && (
                        <Loader2 className="size-3.5 shrink-0 animate-spin" />
                    )}
                    <span>{geoFeedback.message}</span>
                </div>
            )}

            {/* Kotak Tampilan Koordinat Terpilih */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-border bg-muted/40 p-3 text-xs">
                <div className="flex items-center gap-2">
                    <span className="font-medium text-muted-foreground">
                        Koordinat Terpilih:
                    </span>
                    {selectedLocation ? (
                        <span className="rounded border border-border/60 bg-background px-2 py-0.5 font-mono font-semibold text-foreground tabular-nums">
                            {selectedLocation.lat.toFixed(6)},{' '}
                            {selectedLocation.lng.toFixed(6)}
                        </span>
                    ) : (
                        <span className="text-muted-foreground italic">
                            Belum ada titik yang dipilih
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {selectedLocation ? (
                        <button
                            type="button"
                            onClick={handleCopyCoordinates}
                            className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-medium text-muted-foreground transition-colors hover:bg-background/80 hover:text-foreground"
                            title="Salin koordinat ke clipboard"
                        >
                            {copied ? (
                                <>
                                    <Check className="size-3.5 text-emerald-600" />
                                    <span className="font-medium text-emerald-600">
                                        Tersalin
                                    </span>
                                </>
                            ) : (
                                <>
                                    <Copy className="size-3.5" />
                                    <span>Salin</span>
                                </>
                            )}
                        </button>
                    ) : (
                        <div className="flex items-center gap-1 text-muted-foreground/80">
                            <HelpCircle className="size-3.5" />
                            <span>Pusat: Bandar Lampung</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LocationPickerMap;

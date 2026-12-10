import { router } from '@inertiajs/react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Layers, Maximize2 } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    REPORT_STATUS_MAP,
    getReportStatusMeta,
    type ReportStatusType,
} from '@/lib/report-status';
import { cn } from '@/lib/utils';

export interface MapReportPoint {
    id: number;
    title: string;
    category: string;
    latitude: number;
    longitude: number;
    location_address: string | null;
    status: ReportStatusType;
    created_at_human: string;
    reporter_name?: string;
}

interface ReportsOverviewMapProps {
    reports: MapReportPoint[];
    detailBasePath?: string;
    height?: number;
    className?: string;
    emptyTitle?: string;
    emptyDescription?: string;
    showStatusFilter?: boolean;
    disableDetailButton?: boolean;
}

const BANDAR_LAMPUNG_CENTER: [number, number] = [-5.4297, 105.2625];

function escapeHtml(raw: string): string {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function createStatusPinIcon(status: ReportStatusType): L.DivIcon {
    const meta = getReportStatusMeta(status);

    return L.divIcon({
        className: 'drainwatch-overview-pin',
        html: `
            <div class="relative w-[30px] h-[36px] select-none cursor-pointer">
                <svg width="30" height="36" viewBox="0 0 30 36" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full drop-shadow-sm">
                    <path d="M15 35C15 35 27 22 27 13.5C27 6.87258 21.6274 1.5 15 1.5C8.37258 1.5 3 6.87258 3 13.5C3 22 15 35 15 35Z" fill="${meta.markerColor}" stroke="#ffffff" stroke-width="2"/>
                    <circle cx="15" cy="13.5" r="4.5" fill="#ffffff"/>
                </svg>
            </div>
        `,
        iconSize: [30, 36],
        iconAnchor: [15, 36],
        popupAnchor: [0, -34],
    });
}

export function ReportsOverviewMap({
    reports,
    detailBasePath = '/reports',
    height = 380,
    className,
    emptyTitle = 'Belum ada titik koordinat laporan',
    emptyDescription = 'Peta terpusat pada wilayah Kota Bandar Lampung.',
    showStatusFilter = true,
    disableDetailButton = false,
}: ReportsOverviewMapProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const layerGroupRef = useRef<L.LayerGroup | null>(null);
    const [statusFilter, setStatusFilter] = useState<
        'semua' | ReportStatusType
    >('semua');

    const validReports = useMemo(
        () =>
            reports.filter(
                (r) =>
                    typeof r.latitude === 'number' &&
                    typeof r.longitude === 'number' &&
                    !Number.isNaN(r.latitude) &&
                    !Number.isNaN(r.longitude),
            ),
        [reports],
    );

    const filteredReports = useMemo(() => {
        if (statusFilter === 'semua') return validReports;
        return validReports.filter((r) => r.status === statusFilter);
    }, [validReports, statusFilter]);

    const statusCounts = useMemo(() => {
        const counts: Record<ReportStatusType, number> = {
            menunggu: 0,
            diverifikasi: 0,
            diproses: 0,
            selesai: 0,
            ditolak: 0,
        };
        for (const r of validReports) {
            if (r.status in counts) counts[r.status]++;
        }
        return counts;
    }, [validReports]);

    useEffect(() => {
        const el = containerRef.current;
        if (!el || mapRef.current) return;

        const map = L.map(el, {
            center: BANDAR_LAMPUNG_CENTER,
            zoom: 13,
            zoomControl: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
        }).addTo(map);

        const group = L.layerGroup().addTo(map);
        mapRef.current = map;
        layerGroupRef.current = group;

        const timer = setTimeout(() => {
            map.invalidateSize();
        }, 200);

        return () => {
            clearTimeout(timer);
            map.remove();
            mapRef.current = null;
            layerGroupRef.current = null;
        };
    }, []);

    useEffect(() => {
        const map = mapRef.current;
        const group = layerGroupRef.current;
        if (!map || !group) return;

        group.clearLayers();

        if (filteredReports.length === 0) {
            map.setView(BANDAR_LAMPUNG_CENTER, 13);
            return;
        }

        const bounds = L.latLngBounds([]);

        filteredReports.forEach((report) => {
            const meta = getReportStatusMeta(report.status);
            const marker = L.marker([report.latitude, report.longitude], {
                icon: createStatusPinIcon(report.status),
                title: report.title,
            });

            const code = `#RPT-${String(report.id).padStart(4, '0')}`;
            const safeTitle = escapeHtml(report.title);
            const safeCategory = escapeHtml(report.category);
            const safeTime = escapeHtml(report.created_at_human);
            const safeLoc = escapeHtml(
                report.location_address ||
                    `${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}`,
            );
            const safeReporter = report.reporter_name
                ? `<div style="font-size:11px;color:#475569;margin-top:2px;">Pelapor: ${escapeHtml(report.reporter_name)}</div>`
                : '';

            const popupNode = document.createElement('div');
            popupNode.style.minWidth = '210px';
            popupNode.style.maxWidth = '250px';
            popupNode.innerHTML = `
                <div style="font-family:inherit;line-height:1.4;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
                        <span style="font-family:monospace;font-size:11px;font-weight:600;color:#475569;">${code}</span>
                        <span style="display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:600;padding:2px 6px;border-radius:999px;background:${meta.markerColor}18;color:${meta.markerColor};">
                            ${escapeHtml(meta.shortLabel)}
                        </span>
                    </div>
                    <div style="font-weight:600;font-size:13px;color:#0f172a;margin-bottom:2px;">${safeTitle}</div>
                    <div style="font-size:11px;color:#64748b;">${safeCategory} · ${safeTime}</div>
                    ${safeReporter}
                    <div style="font-size:11px;color:#475569;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${safeLoc}</div>
                </div>
            `;

            if (!disableDetailButton && detailBasePath) {
                const linkBtn = document.createElement('button');
                linkBtn.type = 'button';
                linkBtn.textContent = 'Buka Detail Laporan';
                linkBtn.style.cssText =
                    'margin-top:8px;width:100%;padding:5px 10px;border-radius:6px;border:1px solid #cbd5e1;background:#0f172a;color:#ffffff;font-size:11px;font-weight:600;cursor:pointer;';
                linkBtn.addEventListener('click', () => {
                    router.visit(`${detailBasePath}/${report.id}`);
                });
                popupNode.appendChild(linkBtn);
            }

            marker.bindPopup(popupNode);
            marker.addTo(group);
            bounds.extend([report.latitude, report.longitude]);
        });

        if (filteredReports.length === 1) {
            map.setView(
                [filteredReports[0].latitude, filteredReports[0].longitude],
                15,
            );
        } else {
            map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
        }
    }, [filteredReports, detailBasePath, disableDetailButton]);

    const handleFitAll = () => {
        const map = mapRef.current;
        if (!map || filteredReports.length === 0) return;
        if (filteredReports.length === 1) {
            map.setView(
                [filteredReports[0].latitude, filteredReports[0].longitude],
                15,
            );
            return;
        }
        const bounds = L.latLngBounds(
            filteredReports.map(
                (r) => [r.latitude, r.longitude] as [number, number],
            ),
        );
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
    };

    const statusKeys: ReportStatusType[] = [
        'menunggu',
        'diverifikasi',
        'diproses',
        'selesai',
        'ditolak',
    ];

    return (
        <div className={cn('flex flex-col gap-3', className)}>
            {showStatusFilter && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => setStatusFilter('semua')}
                            className={cn(
                                'inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                                statusFilter === 'semua'
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
                            )}
                        >
                            <Layers className="size-3" />
                            <span>Semua</span>
                            <span className="font-mono text-[11px] tabular-nums opacity-80">
                                {validReports.length}
                            </span>
                        </button>
                        {statusKeys.map((key) => {
                            const meta = REPORT_STATUS_MAP[key];
                            const count = statusCounts[key];
                            const active = statusFilter === key;
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setStatusFilter(key)}
                                    className={cn(
                                        'inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                                        active
                                            ? 'border-primary bg-primary/10 text-foreground'
                                            : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'size-2 shrink-0 rounded-full',
                                            meta.dotClass,
                                        )}
                                    />
                                    <span>{meta.shortLabel}</span>
                                    <span className="font-mono text-[11px] tabular-nums opacity-75">
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {filteredReports.length > 0 && (
                        <button
                            type="button"
                            onClick={handleFitAll}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            title="Sesuaikan tampilan peta ke semua pin"
                        >
                            <Maximize2 className="size-3" />
                            <span>Paskan Peta</span>
                        </button>
                    )}
                </div>
            )}

            <div
                data-lenis-prevent="true"
                className="relative w-full overflow-hidden rounded-xl border border-border bg-muted/30"
            >
                <div
                    ref={containerRef}
                    data-lenis-prevent="true"
                    style={{ height: `${height}px` }}
                    className="z-0 w-full outline-hidden select-none"
                    aria-label="Peta Sebaran Lokasi Laporan Drainase"
                />

                {filteredReports.length === 0 && (
                    <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-[400] flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-background/95 px-3 py-2 text-xs shadow-xs backdrop-blur-xs">
                        <div>
                            <p className="font-medium text-foreground">
                                {emptyTitle}
                            </p>
                            <p className="text-muted-foreground">
                                {emptyDescription}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

import { AlertCircle, CheckCircle2, Clock, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type ReportStatusType =
    | 'menunggu'
    | 'diverifikasi'
    | 'diproses'
    | 'selesai'
    | 'ditolak';

export interface StatusMeta {
    value: ReportStatusType;
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
    dotClass: string;
    barClass: string;
    markerColor: string;
    icon: LucideIcon;
}

export const REPORT_STATUS_MAP: Record<ReportStatusType, StatusMeta> = {
    menunggu: {
        value: 'menunggu',
        label: 'Menunggu Verifikasi',
        shortLabel: 'Menunggu',
        description: 'Laporan baru masuk dan menunggu peninjauan tim teknis',
        badgeClass:
            'border-amber-500/30 bg-amber-500/12 text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300',
        dotClass: 'bg-amber-500',
        barClass: 'bg-amber-500',
        markerColor: '#d97706',
        icon: Clock,
    },
    diverifikasi: {
        value: 'diverifikasi',
        label: 'Diverifikasi',
        shortLabel: 'Diverifikasi',
        description: 'Titik lokasi dan dokumentasi foto tervalidasi petugas',
        badgeClass:
            'border-sky-500/30 bg-sky-500/12 text-sky-800 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-300',
        dotClass: 'bg-sky-500',
        barClass: 'bg-sky-500',
        markerColor: '#0284c7',
        icon: CheckCircle2,
    },
    diproses: {
        value: 'diproses',
        label: 'Sedang Diproses',
        shortLabel: 'Diproses',
        description: 'Regu pemeliharaan sedang melakukan penanganan fisik',
        badgeClass:
            'border-blue-600/30 bg-blue-600/12 text-blue-800 dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-blue-300',
        dotClass: 'bg-blue-600',
        barClass: 'bg-blue-600',
        markerColor: '#2563eb',
        icon: Wrench,
    },
    selesai: {
        value: 'selesai',
        label: 'Selesai Diperbaiki',
        shortLabel: 'Selesai',
        description: 'Permasalahan drainase telah ditangani secara tuntas',
        badgeClass:
            'border-emerald-600/30 bg-emerald-600/12 text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300',
        dotClass: 'bg-emerald-600',
        barClass: 'bg-emerald-600',
        markerColor: '#059669',
        icon: CheckCircle2,
    },
    ditolak: {
        value: 'ditolak',
        label: 'Ditolak',
        shortLabel: 'Ditolak',
        description:
            'Laporan tidak dapat diproses atau tidak memenuhi kriteria',
        badgeClass:
            'border-rose-600/30 bg-rose-600/12 text-rose-800 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300',
        dotClass: 'bg-rose-600',
        barClass: 'bg-rose-600',
        markerColor: '#e11d48',
        icon: AlertCircle,
    },
};

export function getReportStatusMeta(status: string): StatusMeta {
    if (status in REPORT_STATUS_MAP) {
        return REPORT_STATUS_MAP[status as ReportStatusType];
    }

    return REPORT_STATUS_MAP.menunggu;
}

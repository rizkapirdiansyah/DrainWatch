import { AlertTriangle, Check, Clock, FileCheck, Wrench } from 'lucide-react';
import React from 'react';
import { cn } from '@/lib/utils';

export type ReportStatusType =
    | 'menunggu'
    | 'diverifikasi'
    | 'diproses'
    | 'selesai'
    | 'ditolak';

interface ReportStatusTimelineProps {
    status: ReportStatusType;
    createdAtFormatted?: string;
    updatedAtFormatted?: string;
    rejectionReason?: string | null;
    className?: string;
}

interface StepDefinition {
    key: 'menunggu' | 'diverifikasi' | 'diproses' | 'selesai';
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
}

const STEPS: StepDefinition[] = [
    {
        key: 'menunggu',
        title: 'Laporan Diterima',
        description: 'Laporan masuk sistem dan menunggu peninjauan tim teknis',
        icon: Clock,
    },
    {
        key: 'diverifikasi',
        title: 'Diverifikasi',
        description:
            'Kesesuaian foto dan titik lokasi saluran telah tervalidasi',
        icon: FileCheck,
    },
    {
        key: 'diproses',
        title: 'Penanganan Lapangan',
        description:
            'Petugas atau tim teknis diterjunkan untuk pengerjaan fisik',
        icon: Wrench,
    },
    {
        key: 'selesai',
        title: 'Selesai Diperbaiki',
        description: 'Permasalahan drainase telah berhasil diselesaikan tuntas',
        icon: Check,
    },
];

const STEP_ORDER: Record<
    'menunggu' | 'diverifikasi' | 'diproses' | 'selesai',
    number
> = {
    menunggu: 0,
    diverifikasi: 1,
    diproses: 2,
    selesai: 3,
};

export const ReportStatusTimeline: React.FC<ReportStatusTimelineProps> = ({
    status,
    createdAtFormatted,
    updatedAtFormatted,
    rejectionReason,
    className,
}) => {
    const isRejected = status === 'ditolak';
    const currentStepIndex = isRejected ? 0 : STEP_ORDER[status];

    return (
        <div className={cn('space-y-6', className)}>
            {/* If Rejected Banner */}
            {isRejected && (
                <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-900 dark:border-rose-500/20 dark:bg-rose-950/40 dark:text-rose-200">
                    <div className="rounded-lg bg-rose-500/20 p-2 text-rose-600 dark:text-rose-400">
                        <AlertTriangle className="size-5 shrink-0" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-rose-800 dark:text-rose-300">
                            Laporan Ditolak
                        </h4>
                        <p className="mt-1 text-sm text-rose-700/90 dark:text-rose-300/80">
                            {rejectionReason ||
                                'Laporan ini tidak dapat ditindaklanjuti, mungkin karena foto tidak jelas, lokasi di luar wewenang dinas, atau terdapat duplikasi laporan. Silakan ajukan laporan baru dengan informasi yang lebih lengkap.'}
                        </p>
                        {updatedAtFormatted && (
                            <p className="mt-2 text-xs text-rose-600/80 dark:text-rose-400/80">
                                Diperbarui pada: {updatedAtFormatted}
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Stepper Timeline */}
            <div className="relative">
                <ol className="space-y-6 sm:space-y-8">
                    {STEPS.map((step, index) => {
                        const StepIcon = step.icon;
                        const isCompleted =
                            !isRejected && index < currentStepIndex;
                        const isCurrent =
                            !isRejected && index === currentStepIndex;
                        const isPending =
                            !isRejected && index > currentStepIndex;
                        const isLast = index === STEPS.length - 1;

                        return (
                            <li
                                key={step.key}
                                className="relative flex items-start gap-4"
                            >
                                {/* Vertical Connecting Line */}
                                {!isLast && (
                                    <div
                                        className={cn(
                                            'absolute top-10 -bottom-6 left-5 w-0.5 transition-colors',
                                            isCompleted
                                                ? 'bg-emerald-500 dark:bg-emerald-600'
                                                : 'bg-border dark:bg-neutral-800',
                                        )}
                                        aria-hidden="true"
                                    />
                                )}

                                {/* Step Indicator Circle */}
                                <div
                                    className={cn(
                                        'relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                                        isCompleted &&
                                            'border-emerald-500 bg-emerald-500 text-white shadow-sm dark:border-emerald-600 dark:bg-emerald-600',
                                        isCurrent &&
                                            'border-primary bg-primary/10 text-primary ring-4 ring-primary/20 dark:bg-primary/20',
                                        isPending &&
                                            'border-border bg-muted/60 text-muted-foreground',
                                        isRejected &&
                                            index === 0 &&
                                            'border-amber-500 bg-amber-500/10 text-amber-600',
                                        isRejected &&
                                            index > 0 &&
                                            'border-border/60 bg-muted/30 text-muted-foreground/40 opacity-60',
                                    )}
                                >
                                    {isCompleted ? (
                                        <Check className="size-5 stroke-[2.5]" />
                                    ) : (
                                        <StepIcon className="size-5" />
                                    )}
                                </div>

                                {/* Step Content */}
                                <div className="min-w-0 flex-1 pt-1">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h5
                                            className={cn(
                                                'text-sm font-semibold tracking-tight',
                                                isCurrent &&
                                                    'font-bold text-primary',
                                                isCompleted &&
                                                    'text-foreground',
                                                isPending &&
                                                    'text-muted-foreground',
                                                isRejected &&
                                                    index > 0 &&
                                                    'text-muted-foreground/60',
                                            )}
                                        >
                                            {step.title}
                                        </h5>

                                        {isCurrent && (
                                            <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                                                Status Saat Ini
                                            </span>
                                        )}
                                    </div>

                                    <p
                                        className={cn(
                                            'mt-1 text-xs leading-relaxed',
                                            isCurrent
                                                ? 'font-medium text-foreground/90'
                                                : 'text-muted-foreground',
                                            isRejected &&
                                                index > 0 &&
                                                'text-muted-foreground/60',
                                        )}
                                    >
                                        {step.description}
                                    </p>

                                    {/* Date display for first step and updated step */}
                                    {index === 0 && createdAtFormatted && (
                                        <p className="mt-1.5 text-[11px] text-muted-foreground">
                                            Dilaporkan: {createdAtFormatted}
                                        </p>
                                    )}
                                    {isCurrent &&
                                        index > 0 &&
                                        updatedAtFormatted && (
                                            <p className="mt-1.5 text-[11px] text-muted-foreground">
                                                Status per: {updatedAtFormatted}
                                            </p>
                                        )}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </div>
    );
};

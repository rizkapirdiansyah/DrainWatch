import React from 'react';
import { getReportStatusMeta } from '@/lib/report-status';
import { cn } from '@/lib/utils';

interface ReportStatusBadgeProps {
    status: string;
    short?: boolean;
    showDot?: boolean;
    className?: string;
}

export function ReportStatusBadge({
    status,
    short = false,
    showDot = true,
    className,
}: ReportStatusBadgeProps) {
    const meta = getReportStatusMeta(status);
    const Icon = meta.icon;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight whitespace-nowrap',
                meta.badgeClass,
                className,
            )}
        >
            {showDot ? (
                <span
                    aria-hidden="true"
                    className={cn(
                        'size-1.5 shrink-0 rounded-full',
                        meta.dotClass,
                    )}
                />
            ) : (
                <Icon className="size-3.5 shrink-0" />
            )}
            <span>{short ? meta.shortLabel : meta.label}</span>
        </span>
    );
}

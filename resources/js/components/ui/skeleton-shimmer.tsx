import * as React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface SkeletonShimmerProps extends React.ComponentProps<'div'> {
    variant?: 'default' | 'card' | 'table-row' | 'text' | 'avatar';
}

/**
 * Base shimmer block with left-to-right wave animation.
 * Automatically respects prefers-reduced-motion.
 */
export function SkeletonShimmer({
    className,
    variant = 'default',
    children,
    ...props
}: SkeletonShimmerProps) {
    if (variant === 'avatar') {
        return (
            <div
                data-slot="skeleton-avatar"
                className={cn(
                    'relative size-10 shrink-0 overflow-hidden rounded-full bg-muted/70',
                    className
                )}
                {...props}
            >
                <div
                    aria-hidden="true"
                    className="animate-shimmer absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-foreground/10 to-transparent motion-reduce:hidden"
                />
            </div>
        );
    }

    if (variant === 'text') {
        return (
            <div
                data-slot="skeleton-text"
                className={cn(
                    'relative h-4 w-full overflow-hidden rounded bg-muted/70',
                    className
                )}
                {...props}
            >
                <div
                    aria-hidden="true"
                    className="animate-shimmer absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-foreground/10 to-transparent motion-reduce:hidden"
                />
            </div>
        );
    }

    return (
        <div
            data-slot="skeleton-shimmer"
            className={cn(
                'relative overflow-hidden rounded-md bg-muted/60',
                className
            )}
            {...props}
        >
            <div
                aria-hidden="true"
                className="animate-shimmer absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-foreground/10 to-transparent motion-reduce:hidden"
            />
            {children}
        </div>
    );
}

/**
 * Skeleton representation of a KPI / Dashboard Stat Card.
 */
export function StatsCardSkeleton({ count = 4 }: { count?: number }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: count }).map((_, i) => (
                <Card key={i} className="py-6">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <SkeletonShimmer className="h-4 w-28" />
                        <SkeletonShimmer className="size-8 rounded-lg" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <SkeletonShimmer className="h-8 w-16" />
                        <SkeletonShimmer className="h-3 w-40" />
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

/**
 * Skeleton representation of a Report List item.
 */
export function ReportListSkeleton({ count = 3 }: { count?: number }) {
    return (
        <div className="divide-y divide-border">
            {Array.from({ length: count }).map((_, i) => (
                <div
                    key={i}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                    <div className="flex items-start gap-4">
                        <SkeletonShimmer className="size-16 shrink-0 rounded-lg sm:size-20" />
                        <div className="min-w-0 flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                                <SkeletonShimmer className="h-5 w-48 sm:w-64" />
                                <SkeletonShimmer className="h-5 w-20 rounded-full" />
                            </div>
                            <SkeletonShimmer className="h-4 w-36" />
                            <SkeletonShimmer className="h-3 w-72 max-w-full" />
                        </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                        <SkeletonShimmer className="h-9 w-24 rounded-md" />
                    </div>
                </div>
            ))}
        </div>
    );
}

/**
 * Skeleton representation of an Admin Reports Table.
 */
export function AdminTableSkeleton({ rows = 5 }: { rows?: number }) {
    return (
        <div className="w-full overflow-hidden rounded-xl border bg-card">
            <div className="flex items-center justify-between border-b px-6 py-4">
                <SkeletonShimmer className="h-5 w-40" />
                <SkeletonShimmer className="h-9 w-32 rounded-md" />
            </div>
            <div className="divide-y divide-border">
                {Array.from({ length: rows }).map((_, i) => (
                    <div
                        key={i}
                        className="flex items-center justify-between gap-4 px-6 py-4"
                    >
                        <div className="flex items-center gap-3">
                            <SkeletonShimmer className="size-10 rounded-md" />
                            <div className="space-y-1.5">
                                <SkeletonShimmer className="h-4 w-44" />
                                <SkeletonShimmer className="h-3 w-28" />
                            </div>
                        </div>
                        <SkeletonShimmer className="hidden h-5 w-24 rounded-full sm:block" />
                        <SkeletonShimmer className="hidden h-4 w-32 md:block" />
                        <SkeletonShimmer className="h-8 w-20 rounded-md" />
                    </div>
                ))}
            </div>
        </div>
    );
}

/**
 * Skeleton representation of Report Detail Page.
 */
export function ReportDetailSkeleton() {
    return (
        <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                    <SkeletonShimmer className="h-8 w-64 sm:w-96" />
                    <SkeletonShimmer className="h-4 w-48" />
                </div>
                <SkeletonShimmer className="h-10 w-32 rounded-md" />
            </div>
            <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-7">
                    <Card className="overflow-hidden p-0">
                        <SkeletonShimmer className="h-80 w-full rounded-none" />
                        <div className="space-y-3 p-6">
                            <SkeletonShimmer className="h-4 w-full" />
                            <SkeletonShimmer className="h-4 w-5/6" />
                            <SkeletonShimmer className="h-4 w-2/3" />
                        </div>
                    </Card>
                </div>
                <div className="space-y-6 lg:col-span-5">
                    <Card className="p-6 space-y-4">
                        <SkeletonShimmer className="h-5 w-36" />
                        <SkeletonShimmer className="h-52 w-full rounded-lg" />
                    </Card>
                    <Card className="p-6 space-y-4">
                        <SkeletonShimmer className="h-5 w-44" />
                        <div className="space-y-3">
                            <SkeletonShimmer className="h-12 w-full" />
                            <SkeletonShimmer className="h-12 w-full" />
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}

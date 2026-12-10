import * as React from 'react';
import { cn } from '@/lib/utils';
export {
    SkeletonShimmer,
    StatsCardSkeleton,
    ReportListSkeleton,
    AdminTableSkeleton,
    ReportDetailSkeleton,
} from './skeleton-shimmer';

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="skeleton"
            className={cn('relative overflow-hidden rounded-md bg-muted/60', className)}
            {...props}
        >
            <div
                aria-hidden="true"
                className="animate-shimmer absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-foreground/10 to-transparent motion-reduce:hidden"
            />
        </div>
    );
}

export { Skeleton };

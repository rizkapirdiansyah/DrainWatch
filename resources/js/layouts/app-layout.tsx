import DrainWatchShell from '@/layouts/app/drainwatch-shell';
import type { BreadcrumbItem } from '@/types';

export default function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    return (
        <DrainWatchShell breadcrumbs={breadcrumbs}>{children}</DrainWatchShell>
    );
}

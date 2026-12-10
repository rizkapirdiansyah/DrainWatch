import { Link, usePage } from '@inertiajs/react';
import {
    ClipboardList,
    Compass,
    FileCheck2,
    History,
    LayoutDashboard,
    Menu,
    Moon,
    Palette,
    PlusCircle,
    Radio,
    Shield,
    Sun,
    UserRound,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import React, { useMemo, useState } from 'react';
import AppLogo from '@/components/app-logo';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useAppearance } from '@/hooks/use-appearance';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import { edit as appearanceEdit } from '@/routes/appearance';
import { edit as profileEdit } from '@/routes/profile';
import { edit as securityEdit } from '@/routes/security';
import type { BreadcrumbItem, NavItem } from '@/types';

interface DrainWatchShellProps extends PropsWithChildren {
    breadcrumbs?: BreadcrumbItem[];
}

export default function DrainWatchShell({
    children,
    breadcrumbs = [],
}: DrainWatchShellProps) {
    const { auth, currentTeam, flash } = usePage().props;
    const flashMessages = flash as
        | { success?: string | null; error?: string | null }
        | undefined;
    const user = auth.user;
    const isAdmin = user?.role === 'admin';
    const { isCurrentOrParentUrl, isCurrentUrl, currentUrl } = useCurrentUrl();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [mobileNavOpen, setMobileNavOpen] = useState(false);

    const citizenDashboardHref = currentTeam
        ? dashboard(currentTeam.slug)
        : '/';

    const primaryNavItems: NavItem[] = useMemo(
        () =>
            isAdmin
                ? [
                      {
                          title: 'Command Center',
                          href: '/admin/dashboard',
                          icon: LayoutDashboard,
                      },
                      {
                          title: 'Manajemen Laporan',
                          href: '/admin/reports',
                          icon: ClipboardList,
                      },
                  ]
                : [
                      {
                          title: 'Ringkasan GIS',
                          href: citizenDashboardHref,
                          icon: LayoutDashboard,
                      },
                      {
                          title: 'Buat Laporan',
                          href: '/reports/create',
                          icon: PlusCircle,
                      },
                      {
                          title: 'Riwayat Laporan',
                          href: '/reports',
                          icon: History,
                      },
                  ],
        [isAdmin, citizenDashboardHref],
    );

    const accountNavItems: NavItem[] = useMemo(
        () => [
            {
                title: 'Profil Saya',
                href: profileEdit(),
                icon: UserRound,
            },
            {
                title: 'Keamanan Akun',
                href: securityEdit(),
                icon: Shield,
            },
            {
                title: 'Preferensi Tampilan',
                href: appearanceEdit(),
                icon: Palette,
            },
        ],
        [],
    );

    const checkItemActive = (href: NavItem['href']) => {
        const path = toUrl(href);
        if (path === '/reports') {
            return (
                currentUrl === '/reports' ||
                currentUrl.startsWith('/reports?') ||
                (currentUrl.startsWith('/reports/') &&
                    !currentUrl.startsWith('/reports/create'))
            );
        }
        return isCurrentUrl(href) || isCurrentOrParentUrl(href);
    };

    const pageContextTitle = useMemo(() => {
        if (breadcrumbs.length > 0) {
            return breadcrumbs[breadcrumbs.length - 1].title;
        }
        return isAdmin ? 'GIS Command Center' : 'Portal Pelaporan Warga';
    }, [breadcrumbs, isAdmin]);

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    const renderNavRailContent = (onNavigate?: () => void) => (
        <div className="flex h-full flex-col justify-between overflow-x-hidden overflow-y-auto bg-sidebar text-sidebar-foreground">
            <div>
                {/* Brand Anchor */}
                <div className="flex h-16 items-center justify-between border-b border-sidebar-border/80 px-5">
                    <Link
                        href={
                            isAdmin ? '/admin/dashboard' : citizenDashboardHref
                        }
                        onClick={onNavigate}
                        className="min-w-0 focus-visible:outline-none"
                    >
                        <AppLogo
                            inverted
                            subtitle={
                                isAdmin
                                    ? 'Operations Command'
                                    : 'Monitoring Warga'
                            }
                        />
                    </Link>
                </div>

                {/* Role Telemetry Strip */}
                <div className="px-4 pt-4">
                    <div className="flex items-center justify-between rounded-xl border border-sidebar-border/80 bg-white/[0.04] px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2">
                            <span
                                className={cn(
                                    'size-2 shrink-0 rounded-full',
                                    isAdmin ? 'bg-cyan-400' : 'bg-emerald-400',
                                )}
                            />
                            <span className="truncate font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
                                {isAdmin ? 'PETUGAS DINAS' : 'AKUN WARGA'}
                            </span>
                        </div>
                        <Radio className="size-3.5 shrink-0 text-cyan-300/80" />
                    </div>
                </div>

                {/* Primary CTA Shortcut */}
                <div className="px-4 pt-3">
                    {isAdmin ? (
                        <Button
                            asChild
                            size="sm"
                            className="h-10 w-full justify-start gap-2 rounded-xl bg-cyan-500 font-semibold text-slate-950 shadow-none hover:bg-cyan-400"
                        >
                            <Link
                                href="/admin/reports?status=menunggu"
                                onClick={onNavigate}
                            >
                                <FileCheck2 className="size-4 shrink-0" />
                                <span className="truncate">
                                    Verifikasi Laporan
                                </span>
                            </Link>
                        </Button>
                    ) : (
                        <Button
                            asChild
                            size="sm"
                            className="h-10 w-full justify-start gap-2 rounded-xl bg-cyan-500 font-semibold text-slate-950 shadow-none hover:bg-cyan-400"
                        >
                            <Link href="/reports/create" onClick={onNavigate}>
                                <PlusCircle className="size-4 shrink-0" />
                                <span className="truncate">
                                    Laporkan Titik Baru
                                </span>
                            </Link>
                        </Button>
                    )}
                </div>

                {/* Primary Navigation Group */}
                <div className="px-3 pt-6">
                    <p className="px-2.5 pb-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                        {isAdmin ? 'Operasional GIS' : 'Navigasi Utama'}
                    </p>
                    <nav aria-label="Navigasi Utama" className="space-y-1">
                        {primaryNavItems.map((item) => {
                            const active = checkItemActive(item.href);
                            return (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    onClick={onNavigate}
                                    className={cn(
                                        'group relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150',
                                        active
                                            ? 'bg-cyan-400/12 text-white ring-1 ring-cyan-400/25'
                                            : 'text-slate-300 hover:bg-white/[0.06] hover:text-white',
                                    )}
                                >
                                    {active && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-cyan-400"
                                        />
                                    )}
                                    {item.icon && (
                                        <item.icon
                                            className={cn(
                                                'size-4 shrink-0',
                                                active
                                                    ? 'text-cyan-300'
                                                    : 'text-slate-400 group-hover:text-slate-200',
                                            )}
                                        />
                                    )}
                                    <span className="truncate">
                                        {item.title}
                                    </span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Account & Preferences Navigation */}
                <div className="px-3 pt-6">
                    <p className="px-2.5 pb-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                        Akun & Sistem
                    </p>
                    <nav aria-label="Pengaturan Akun" className="space-y-1">
                        {accountNavItems.map((item) => {
                            const active = isCurrentOrParentUrl(item.href);
                            return (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    onClick={onNavigate}
                                    className={cn(
                                        'group relative flex h-9.5 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150',
                                        active
                                            ? 'bg-white/10 text-white ring-1 ring-white/15'
                                            : 'text-slate-300/85 hover:bg-white/[0.05] hover:text-white',
                                    )}
                                >
                                    {item.icon && (
                                        <item.icon
                                            className={cn(
                                                'size-4 shrink-0',
                                                active
                                                    ? 'text-cyan-300'
                                                    : 'text-slate-400 group-hover:text-slate-200',
                                            )}
                                        />
                                    )}
                                    <span className="truncate">
                                        {item.title}
                                    </span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </div>

            {/* Footer Spatial Datum Card */}
            <div className="border-t border-sidebar-border/80 p-4">
                <div className="rounded-xl bg-white/[0.04] p-3 text-xs text-slate-300/90">
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white">
                            DrainWatch GIS
                        </span>
                        <Compass className="size-3.5 text-cyan-300" />
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        OpenStreetMap Spatial Engine aktif untuk pelacakan titik
                        saluran.
                    </p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-dvh w-full overflow-x-clip bg-background text-foreground">
            {/* Persistent Desktop Rail */}
            <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
                <div className="sticky top-0 h-dvh w-64">
                    {renderNavRailContent()}
                </div>
            </aside>

            {/* Mobile Drawer */}
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
                <SheetContent
                    side="left"
                    className="w-72 border-r border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
                >
                    <SheetHeader className="sr-only">
                        <SheetTitle>Menu Navigasi DrainWatch</SheetTitle>
                        <SheetDescription>
                            Pilih halaman pelaporan atau manajemen drainase
                        </SheetDescription>
                    </SheetHeader>
                    {renderNavRailContent(() => setMobileNavOpen(false))}
                </SheetContent>
            </Sheet>

            {/* Main Workspace Area */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/80 bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => setMobileNavOpen(true)}
                            aria-label="Buka menu navigasi"
                            className="size-9 shrink-0 rounded-xl lg:hidden"
                        >
                            <Menu className="size-4.5" />
                        </Button>

                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="hidden font-mono text-[11px] font-medium text-muted-foreground sm:inline">
                                    {isAdmin ? 'ADMIN / GIS' : 'WARGA / GIS'}
                                </span>
                                <span className="hidden text-muted-foreground/50 sm:inline">
                                    /
                                </span>
                                <h2 className="truncate text-sm font-semibold text-foreground sm:text-[15px]">
                                    {pageContextTitle}
                                </h2>
                            </div>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={toggleTheme}
                            aria-label="Ubah tema terang atau gelap"
                            className="size-9 rounded-xl border border-border/70 bg-card/60 text-muted-foreground hover:text-foreground"
                        >
                            {resolvedAppearance === 'dark' ? (
                                <Sun className="size-4" />
                            ) : (
                                <Moon className="size-4" />
                            )}
                        </Button>

                        {user && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        className="flex max-w-[200px] items-center gap-2.5 rounded-xl border border-border/80 bg-card px-2.5 py-1.5 text-left transition-colors hover:bg-accent/60 focus-visible:outline-none sm:max-w-[250px]"
                                    >
                                        <UserInfo
                                            user={user}
                                            showEmail={false}
                                            tone="surface"
                                        />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    sideOffset={8}
                                    className="w-64 rounded-xl border-border/80 p-1.5"
                                >
                                    <UserMenuContent user={user} />
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                </header>

                {/* Unified Flash Feedback */}
                {(flashMessages?.success || flashMessages?.error) && (
                    <div className="mx-auto w-full max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-8">
                        {flashMessages.success && (
                            <div
                                role="status"
                                className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-800 dark:text-emerald-300"
                            >
                                {flashMessages.success}
                            </div>
                        )}
                        {flashMessages.error && (
                            <div
                                role="alert"
                                className="mt-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-800 dark:text-rose-300"
                            >
                                {flashMessages.error}
                            </div>
                        )}
                    </div>
                )}

                <main className="min-w-0 flex-1">{children}</main>
            </div>
        </div>
    );
}

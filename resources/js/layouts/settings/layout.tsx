import { Link } from '@inertiajs/react';
import { Palette, Shield, UserRound } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

const settingsNavItems: NavItem[] = [
    {
        title: 'Profil Saya',
        href: edit(),
        icon: UserRound,
    },
    {
        title: 'Keamanan Akun',
        href: editSecurity(),
        icon: Shield,
    },
    {
        title: 'Preferensi Tampilan',
        href: editAppearance(),
        icon: Palette,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
            <div className="dw-topo-surface mb-6 overflow-hidden rounded-2xl border border-slate-800/80 px-6 py-5 text-white">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-cyan-300 uppercase">
                            Pengaturan Akun DrainWatch
                        </span>
                        <h1 className="mt-1 text-xl font-bold tracking-tight text-white sm:text-2xl">
                            Identitas, Keamanan & Preferensi Sistem
                        </h1>
                        <p className="mt-1 text-sm text-slate-300">
                            Kelola profil akun, kata sandi, autentikasi dua
                            faktor, dan tema antarmuka DrainWatch.
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
                <aside className="w-full shrink-0 lg:w-60">
                    <nav
                        className="flex flex-row gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
                        aria-label="Navigasi Pengaturan"
                    >
                        {settingsNavItems.map((item, index) => {
                            const active = isCurrentOrParentUrl(item.href);
                            return (
                                <Link
                                    key={`${toUrl(item.href)}-${index}`}
                                    href={item.href}
                                    className={cn(
                                        'inline-flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors',
                                        active
                                            ? 'border-primary/30 bg-primary/10 text-primary'
                                            : 'border-border/60 bg-card text-muted-foreground hover:bg-accent/50 hover:text-foreground',
                                    )}
                                >
                                    {item.icon && (
                                        <item.icon className="size-4 shrink-0" />
                                    )}
                                    <span>{item.title}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </aside>

                <div className="min-w-0 flex-1 rounded-2xl border border-border/80 bg-card p-6 sm:p-8">
                    <section className="max-w-2xl space-y-10">
                        {children}
                    </section>
                </div>
            </div>
        </div>
    );
}

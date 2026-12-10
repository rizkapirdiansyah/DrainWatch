import AppLogoIcon from '@/components/app-logo-icon';
import { cn } from '@/lib/utils';

interface AppLogoProps {
    inverted?: boolean;
    compact?: boolean;
    subtitle?: string;
    className?: string;
}

export default function AppLogo({
    inverted = false,
    compact = false,
    subtitle = 'GIS Drainase',
    className,
}: AppLogoProps) {
    return (
        <div className={cn('flex items-center gap-2.5', className)}>
            <div
                className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-150',
                    inverted
                        ? 'bg-cyan-500/15 text-cyan-300 ring-cyan-400/30'
                        : 'bg-primary/10 text-primary ring-primary/20',
                )}
            >
                <AppLogoIcon className="size-6" />
            </div>
            {!compact && (
                <div className="flex min-w-0 flex-col text-left leading-none">
                    <div className="flex items-center gap-1.5">
                        <span
                            className={cn(
                                'truncate text-sm font-extrabold tracking-tight',
                                inverted ? 'text-white' : 'text-foreground',
                            )}
                        >
                            DRAINWATCH
                        </span>
                        <span
                            className={cn(
                                'hidden rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider uppercase sm:inline-flex',
                                inverted
                                    ? 'bg-cyan-400/15 text-cyan-300'
                                    : 'bg-primary/10 text-primary',
                            )}
                        >
                            GIS
                        </span>
                    </div>
                    <span
                        className={cn(
                            'mt-0.5 truncate text-[11px] font-medium',
                            inverted
                                ? 'text-slate-300/80'
                                : 'text-muted-foreground',
                        )}
                    >
                        {subtitle}
                    </span>
                </div>
            )}
        </div>
    );
}

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import type { User } from '@/types';

export function UserInfo({
    user,
    showEmail = false,
    tone = 'sidebar',
}: {
    user: User;
    showEmail?: boolean;
    tone?: 'sidebar' | 'surface';
}) {
    const getInitials = useInitials();
    const showAvatar = Boolean(user.avatar && user.avatar !== '');
    const isSidebar = tone === 'sidebar';

    return (
        <>
            <Avatar className="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-sidebar-border/60">
                {showAvatar ? (
                    <AvatarImage src={user.avatar} alt={user.name} />
                ) : null}
                <AvatarFallback
                    className={cn(
                        'rounded-lg text-xs font-semibold',
                        isSidebar
                            ? 'bg-sidebar-primary/25 text-sidebar-foreground'
                            : 'bg-primary/12 text-primary',
                    )}
                >
                    {getInitials(user.name)}
                </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 overflow-hidden text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <p
                    className={cn(
                        'truncate font-medium',
                        isSidebar
                            ? 'text-sidebar-foreground'
                            : 'text-foreground',
                    )}
                >
                    {user.name}
                </p>
                {showEmail ? (
                    <p
                        className={cn(
                            'truncate text-xs',
                            isSidebar
                                ? 'text-sidebar-foreground/65'
                                : 'text-muted-foreground',
                        )}
                    >
                        {user.email}
                    </p>
                ) : (
                    <p
                        className={cn(
                            'truncate text-[11px] font-normal',
                            isSidebar
                                ? 'text-sidebar-foreground/65'
                                : 'text-muted-foreground',
                        )}
                    >
                        {user.role === 'admin'
                            ? 'Petugas Admin'
                            : 'Warga Pelapor'}
                    </p>
                )}
            </div>
        </>
    );
}

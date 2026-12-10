import { Download, ExternalLink, X } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface PhotoLightboxModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    src: string | null;
    title: string;
    subtitle?: string;
}

export function PhotoLightboxModal({
    open,
    onOpenChange,
    src,
    title,
    subtitle,
}: PhotoLightboxModalProps) {
    if (!src) {
        return null;
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl overflow-hidden border-border/80 bg-card/95 p-0 backdrop-blur-xl">
                <DialogHeader className="flex flex-row items-center justify-between gap-4 border-b border-border/70 px-5 py-3.5">
                    <div className="min-w-0">
                        <DialogTitle className="truncate text-base font-semibold">
                            {title}
                        </DialogTitle>
                        {subtitle && (
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                {subtitle}
                            </p>
                        )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2 pr-6">
                        <Button variant="outline" size="sm" asChild>
                            <a
                                href={src}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <ExternalLink className="mr-1.5 size-3.5" />
                                Buka Tab Baru
                            </a>
                        </Button>
                        <Button variant="ghost" size="sm" asChild>
                            <a href={src} download>
                                <Download className="size-3.5" />
                                <span className="sr-only">Unduh Foto</span>
                            </a>
                        </Button>
                    </div>
                </DialogHeader>

                <div className="relative flex max-h-[78vh] min-h-[280px] items-center justify-center bg-slate-950/90 p-3 sm:p-5">
                    <img
                        src={src}
                        alt={title}
                        className="max-h-[72vh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
                    />
                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        className="sr-only"
                    >
                        <X className="size-4" />
                        Tutup pratinjau
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

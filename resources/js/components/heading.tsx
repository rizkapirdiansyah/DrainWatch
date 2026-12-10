import { TextReveal } from '@/components/text-reveal';

export default function Heading({
    title,
    description,
    variant = 'default',
}: {
    title: string;
    description?: string;
    variant?: 'default' | 'small';
}) {
    return (
        <header className={variant === 'small' ? '' : 'mb-8 space-y-0.5'}>
            {variant === 'small' ? (
                <h2 className="mb-0.5 text-base font-medium">{title}</h2>
            ) : (
                <TextReveal
                    as="h2"
                    text={title}
                    className="text-xl font-semibold tracking-tight"
                />
            )}
            {description && (
                <p className="text-sm text-muted-foreground">{description}</p>
            )}
        </header>
    );
}

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as React from 'react';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

if (typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
}

export interface TextRevealProps extends React.HTMLAttributes<HTMLHeadingElement> {
    text: string;
    as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span';
    delay?: number;
    scrollTrigger?: boolean;
    stagger?: number;
    className?: string;
}

/**
 * TextReveal renders a heading or paragraph with a staggered per-word reveal
 * driven by GSAP and ScrollTrigger.
 *
 * Full screen-reader accessibility is preserved via aria-label.
 * If prefers-reduced-motion is active, animation is bypassed cleanly.
 */
export function TextReveal({
    text,
    as: Component = 'h1',
    delay = 0,
    scrollTrigger = true,
    stagger = 0.05,
    className,
    ...props
}: TextRevealProps) {
    const containerRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        // Respect prefers-reduced-motion
        const isReduced = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;
        if (isReduced) return;

        const ctx = gsap.context(() => {
            const words =
                containerRef.current?.querySelectorAll('.reveal-word-inner');
            if (!words || words.length === 0) return;

            gsap.fromTo(
                words,
                {
                    opacity: 0,
                    y: '100%',
                },
                {
                    opacity: 1,
                    y: '0%',
                    duration: 0.65,
                    ease: 'power3.out',
                    stagger: stagger,
                    delay: delay,
                    scrollTrigger: scrollTrigger
                        ? {
                              trigger: containerRef.current,
                              start: 'top 88%',
                              once: true,
                          }
                        : undefined,
                },
            );
        }, containerRef);

        return () => {
            ctx.revert();
        };
    }, [text, delay, scrollTrigger, stagger]);

    const words = text.trim().split(/\s+/);

    return (
        <Component
            ref={containerRef as React.Ref<any>}
            aria-label={text}
            className={cn('tracking-tight', className)}
            {...props}
        >
            {words.map((word, index) => (
                <span
                    key={`${word}-${index}`}
                    className="mr-[0.25em] inline-block overflow-hidden align-top last:mr-0"
                >
                    <span className="reveal-word-inner inline-block will-change-transform motion-reduce:transform-none motion-reduce:opacity-100">
                        {word}
                    </span>
                </span>
            ))}
        </Component>
    );
}

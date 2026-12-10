import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import * as React from 'react';
import { createContext, useContext, useEffect, useRef, useState } from 'react';

if (typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
}

interface SmoothScrollContextType {
    lenis: Lenis | null;
    scrollTo: (
        target: string | number | HTMLElement,
        options?: Record<string, any>,
    ) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextType>({
    lenis: null,
    scrollTo: () => {},
});

export const useSmoothScroll = () => useContext(SmoothScrollContext);

export interface SmoothScrollProviderProps {
    children: React.ReactNode;
}

/**
 * SmoothScrollProvider sets up Lenis smooth scrolling and coordinates with
 * GSAP ScrollTrigger via the GSAP ticker.
 *
 * Automatically bypasses if prefers-reduced-motion is detected or on non-browser environments.
 * Prevents scroll hijacking on Leaflet maps and dialogs.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
    const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
    const lenisRef = useRef<Lenis | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        // Accessibility: respect user prefers-reduced-motion setting
        const isReducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;
        if (isReducedMotion) {
            return;
        }

        const lenis = new Lenis({
            duration: 1.1,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            touchMultiplier: 1.2,
            prevent: (node) => {
                if (!node) return false;
                // Never hijack scroll or wheel events on Leaflet maps or dialog overlays
                const isMap =
                    node.classList?.contains('leaflet-container') ||
                    Boolean(node.closest?.('.leaflet-container'));
                const hasPrevent = Boolean(
                    node.closest?.('[data-lenis-prevent]'),
                );
                const isDialog =
                    Boolean(node.closest?.('[role="dialog"]')) ||
                    Boolean(node.closest?.('[data-radix-portal]'));
                return isMap || hasPrevent || isDialog;
            },
        });

        lenisRef.current = lenis;
        setLenisInstance(lenis);

        // Sync Lenis scroll with GSAP ScrollTrigger
        const handleScroll = () => {
            ScrollTrigger.update();
        };
        lenis.on('scroll', handleScroll);

        // Drive Lenis RAF loop through GSAP's central ticker
        const handleTicker = (time: number) => {
            lenis.raf(time * 1000);
        };
        gsap.ticker.add(handleTicker);
        gsap.ticker.lagSmoothing(0);

        return () => {
            gsap.ticker.remove(handleTicker);
            lenis.off('scroll', handleScroll);
            lenis.destroy();
            lenisRef.current = null;
            setLenisInstance(null);
        };
    }, []);

    const scrollTo = (
        target: string | number | HTMLElement,
        options?: Record<string, any>,
    ) => {
        if (lenisRef.current) {
            lenisRef.current.scrollTo(target, options);
        } else if (typeof window !== 'undefined') {
            if (typeof target === 'number') {
                window.scrollTo({ top: target, behavior: 'smooth' });
            } else if (typeof target === 'string') {
                const el = document.querySelector(target);
                el?.scrollIntoView({ behavior: 'smooth' });
            } else if (target instanceof HTMLElement) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    return (
        <SmoothScrollContext.Provider
            value={{ lenis: lenisInstance, scrollTo }}
        >
            {children}
        </SmoothScrollContext.Provider>
    );
}

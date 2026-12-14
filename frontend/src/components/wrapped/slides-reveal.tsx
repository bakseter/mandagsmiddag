import type { ReactNode } from 'react';

import type { RevealEntry } from '@/components/wrapped/reveal-slides';
import {
    Confetti,
    OutlineText,
    SlideShell,
    type SlideTheme,
} from '@/components/wrapped/slide-shell';

interface RevealSlideProps {
    theme: SlideTheme;
    variant: number;
    icon: ReactNode;
    heading: string;
    accent: string;
    kicker: string;
    place: number;
    entry: RevealEntry;
    footer?: string;
}

// One single ranking entry per slide, Spotify-Wrapped style: big place number,
// Then the name, then the score — revealed one slide at a time.
export const RevealSlide = ({
    theme,
    variant,
    icon,
    heading,
    accent,
    kicker,
    place,
    entry,
    footer,
}: RevealSlideProps) => (
    <SlideShell theme={theme} variant={variant}>
        {/* Confetti celebration on every number 1 reveal */}
        {place === 1 && <Confetti pieces={60} />}
        <div
            className="wrapped-pop mx-auto mb-[1.5cqmin]"
            style={{ color: accent }}
        >
            {icon}
        </div>
        <OutlineText animationDelay={150} size="xl">
            {place === 1 ? `🥇 ${heading}` : heading}
        </OutlineText>
        <p
            className="wrapped-reveal mt-[1cqmin] text-sm font-bold uppercase tracking-[0.3em] opacity-50"
            style={{ animationDelay: '300ms' }}
        >
            {kicker}
        </p>
        <div
            className="wrapped-pop mt-[1.5cqmin] font-black leading-none tracking-tighter"
            style={{
                color: accent,
                fontSize: 'clamp(4rem, 15cqmin, 11rem)',
                animationDelay: '450ms',
            }}
        >
            {String(place)}
        </div>
        <div
            className="wrapped-reveal mt-[1.5cqmin] px-4 text-3xl font-bold md:text-5xl"
            style={{ animationDelay: '650ms' }}
        >
            {entry.title}
            {entry.isSelf && ' (deg)'}
        </div>
        <p
            className="wrapped-reveal mt-[1cqmin] max-w-4xl px-4 text-xl opacity-70 md:text-2xl"
            style={{ animationDelay: '800ms' }}
        >
            {entry.subtitle}
        </p>
        <div
            className="wrapped-pop mt-[2cqmin] text-5xl font-black md:text-6xl"
            style={{ color: accent, animationDelay: '950ms' }}
        >
            {entry.value}
        </div>
        {footer && (
            <p
                className="wrapped-reveal mt-[1.5cqmin] max-w-4xl px-4 text-lg opacity-50"
                style={{ animationDelay: '1150ms' }}
            >
                {footer}
            </p>
        )}
    </SlideShell>
);

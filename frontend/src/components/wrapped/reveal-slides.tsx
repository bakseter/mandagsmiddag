import type { ReactNode } from 'react';

import {
    OutlineText,
    SlideShell,
    type SlideTheme,
} from '@/components/wrapped/slide-shell';
import { RevealSlide } from '@/components/wrapped/slides-reveal';

export interface RevealEntry {
    title: string;
    subtitle: string;
    value: ReactNode;
    isSelf?: boolean;
}

interface RevealOptions {
    keyPrefix: string;
    theme: SlideTheme;
    variant: number;
    icon: ReactNode;
    heading: string;
    accent: string;
    kickerPrefix: string;
    footer?: string;
    emptyText: string;
    entries: RevealEntry[];
}

// Builds one slide per ranking entry in countdown order — starting from the
// Last place and ending on number 1, so the winner is only revealed last.
export const revealSlides = ({
    keyPrefix,
    theme,
    variant,
    icon,
    heading,
    accent,
    kickerPrefix,
    footer,
    emptyText,
    entries,
}: RevealOptions): ReactNode[] => {
    if (entries.length === 0) {
        return [
            <SlideShell
                key={`${keyPrefix}-empty`}
                theme={theme}
                variant={variant}
            >
                <div
                    className="wrapped-pop mx-auto mb-[1.5cqmin]"
                    style={{ color: accent }}
                >
                    {icon}
                </div>
                <OutlineText animationDelay={150} size="xxl">
                    {heading}
                </OutlineText>
                <p
                    className="wrapped-reveal wrapped-body-lg mt-[1.5cqmin] opacity-70"
                    style={{ animationDelay: '400ms' }}
                >
                    {emptyText}
                </p>
            </SlideShell>,
        ];
    }

    const total = entries.length;

    return entries
        .map((entry, index) => ({ entry, place: index + 1 }))
        .reverse()
        .map(({ entry, place }) => (
            <RevealSlide
                key={`${keyPrefix}-${String(place)}`}
                theme={theme}
                variant={variant}
                icon={icon}
                heading={heading}
                accent={accent}
                kicker={`${kickerPrefix} ${String(place)} av ${String(total)}`}
                place={place}
                entry={entry}
                footer={footer}
            />
        ));
};

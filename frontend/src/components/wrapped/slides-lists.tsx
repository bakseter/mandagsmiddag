import { Snail, Star } from 'lucide-react';
import type { ReactNode } from 'react';

import {
    type RevealEntry,
    revealSlides,
} from '@/components/wrapped/reveal-slides';
import type {
    CombinedRaterStat,
    SlowRaterStat,
    WrappedStats,
} from '@/utils/wrapped';

const splitNote = (rater: CombinedRaterStat): string => {
    const parts: string[] = [];

    if (rater.avgFilm !== null) {
        parts.push(`film ${String(rater.avgFilm)}`);
    }

    if (rater.avgFood !== null) {
        parts.push(`mat ${String(rater.avgFood)}`);
    }

    if (parts.length === 0) {
        return '';
    }

    return ` (${parts.join(' + ')}/10)`;
};

const combinedEntries = (
    raters: CombinedRaterStat[],
    isPersonal: boolean
): RevealEntry[] =>
    raters.slice(0, 5).map((rater) => ({
        title: rater.name,
        isSelf: isPersonal,
        subtitle: `${String(rater.ratingsCount)} ${
            rater.ratingsCount === 1 ? 'mottatt rating' : 'mottatte ratings'
        }${splitNote(rater)}`,
        value: (
            <>
                {String(rater.avgCombined)}
                <span className="text-2xl opacity-60">/10</span>
            </>
        ),
    }));

const slowestEntries = (
    raters: SlowRaterStat[],
    isPersonal: boolean
): RevealEntry[] =>
    raters.slice(0, 5).map((rater) => ({
        title: rater.name,
        isSelf: isPersonal,
        subtitle: `${String(rater.ratingsCount)} ${
            rater.ratingsCount === 1 ? 'rating' : 'ratings'
        } lagt inn`,
        value: rater.timed ? (
            <>
                {String(rater.avgDaysLate)}{' '}
                <span className="text-2xl opacity-60">
                    {rater.avgDaysLate === 1 ? 'dag' : 'dager'} i snitt
                </span>
            </>
        ) : (
            <span className="text-2xl font-bold opacity-70">
                uten tidsstempel
            </span>
        ),
    }));

// Top 5 ranked by combined average of RECEIVED ratings (film + food) on the
// Dinners each person hosted — one slide per person, countdown from nr. 5.
export const combinedRaterSlides = (stats: WrappedStats): ReactNode[] =>
    revealSlides({
        keyPrefix: 'combined-rater',
        theme: { bg: '#431407', accent: '#fbbf24', dark: true },
        variant: 3,
        icon: <Star size={64} className="fill-current" />,
        heading: stats.isPersonal ? 'DITT SNITT SOM VERT' : 'TOP 5 SOM VERT',
        accent: '#fbbf24',
        kickerPrefix: stats.isPersonal ? 'Du er nr.' : 'Vert nr.',
        footer: 'Sortert på kombinert snitt av mottatte ratings — parentesen viser film- og mat-snitt hver for seg',
        emptyText: 'Ingen ratings enda.',
        entries: combinedEntries(stats.combinedRaters, stats.isPersonal),
    });

// Top 5 slowest to rate: average days between the dinner and the rating.
export const slowestRaterSlides = (stats: WrappedStats): ReactNode[] => {
    const shown = stats.slowestRaters.slice(0, 5);
    const anyTimed = shown.some((rater) => rater.timed);

    return revealSlides({
        keyPrefix: 'slowest-rater',
        theme: { bg: '#f5f5f4', accent: '#e11d48', dark: false },
        variant: 2,
        icon: <Snail size={64} />,
        heading: stats.isPersonal ? 'DIN RATING-HASTIGHET' : 'TREIGESTE RATERE',
        accent: '#e11d48',
        kickerPrefix: stats.isPersonal ? 'Du er nr.' : 'Tregeste rater nr.',
        footer: anyTimed
            ? 'Gjennomsnittlig antall dager fra middag til rating ble sendt — tregest først'
            : 'Ingen av ratingene har tidsstempel ennå — rangeringen følger hvem som har ratet mest',
        emptyText: 'Ingen har ratet noen middag ennå.',
        entries: slowestEntries(shown, stats.isPersonal),
    });
};

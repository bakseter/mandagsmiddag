import { Snail, Star } from 'lucide-react';

import { OutlineText, SlideShell } from '@/components/wrapped/slide-shell';
import type {
    CombinedRaterStat,
    SlowRaterStat,
    WrappedStats,
} from '@/utils/wrapped';

interface SlideProps {
    stats: WrappedStats;
}

const rankLabels = ['01', '02', '03', '04', '05'];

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

// Top 5 ranked by combined average of RECEIVED ratings (film + food) on
// The dinners each person hosted.
export const CombinedRatersSlide = ({ stats }: SlideProps) => {
    const shown = stats.combinedRaters.slice(0, 5);

    return (
        <SlideShell theme={{ bg: '#431407', accent: '#fbbf24', dark: true }}>
            <Star
                size={44}
                className="wrapped-pop mx-auto mb-8 fill-amber-400 text-amber-400"
            />
            <OutlineText animationDelay={150}>
                {stats.isPersonal ? 'DITT SNITT SOM VERT' : 'TOP 5 SOM VERT'}
            </OutlineText>
            <ul className="mt-8 w-full max-w-xl space-y-2 text-left">
                {shown.map((rater, index) => (
                    <li
                        key={rater.name}
                        className="wrapped-reveal flex items-center gap-5 border-l-4 border-amber-400 bg-white/5 px-5 py-3"
                        style={{
                            animationDelay: `${String(300 + index * 180)}ms`,
                        }}
                    >
                        <span className="w-10 text-2xl font-black text-amber-400">
                            {rankLabels[index] ?? String(index + 1)}
                        </span>
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-lg font-bold">
                                {rater.name}
                                {stats.isPersonal && ' (deg)'}
                            </div>
                            <div className="text-xs opacity-60">
                                {String(rater.ratingsCount)}{' '}
                                {rater.ratingsCount === 1
                                    ? 'mottatt rating'
                                    : 'mottatte ratings'}
                                {splitNote(rater)}
                            </div>
                        </div>
                        <div className="text-2xl font-black text-amber-400">
                            {String(rater.avgCombined)}
                            <span className="text-sm opacity-60">/10</span>
                        </div>
                    </li>
                ))}
                {shown.length === 0 && (
                    <li className="wrapped-reveal opacity-70">
                        Ingen ratings enda.
                    </li>
                )}
            </ul>
            <p
                className="wrapped-reveal mt-6 text-sm opacity-50"
                style={{ animationDelay: '1300ms' }}
            >
                Sortert på kombinert snitt av mottatte ratings — parentesen
                viser film- og mat-snitt hver for seg
            </p>
        </SlideShell>
    );
};

// Top 5 slowest to rate: average days between the dinner and the rating.
export const SlowestRatersSlide = ({ stats }: SlideProps) => {
    const shown = stats.slowestRaters.slice(0, 5);

    return (
        <SlideShell theme={{ bg: '#f5f5f4', accent: '#e11d48', dark: false }}>
            <Snail
                size={44}
                className="wrapped-pop mx-auto mb-8 text-rose-600"
            />
            <OutlineText animationDelay={150}>
                {stats.isPersonal ? 'DIN RATING-HASTIGHET' : 'TREIGESTE RATERE'}
            </OutlineText>
            <ul className="mt-8 w-full max-w-xl space-y-2 text-left">
                {shown.map((rater: SlowRaterStat, index: number) => (
                    <li
                        key={rater.userId}
                        className="wrapped-reveal flex items-center gap-5 border-l-4 border-rose-500 bg-zinc-900/5 px-5 py-3"
                        style={{
                            animationDelay: `${String(300 + index * 180)}ms`,
                        }}
                    >
                        <span className="w-10 text-2xl font-black text-rose-600">
                            {rankLabels[index] ?? String(index + 1)}
                        </span>
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-lg font-bold">
                                {rater.name}
                                {stats.isPersonal && ' (deg)'}
                            </div>
                            <div className="text-xs opacity-60">
                                {String(rater.ratingsCount)}{' '}
                                {rater.ratingsCount === 1
                                    ? 'rating'
                                    : 'ratings'}{' '}
                                lagt inn
                            </div>
                        </div>
                        <div className="text-2xl font-black text-rose-600">
                            {String(rater.avgDaysLate)}
                            <span className="text-sm opacity-60">
                                {' '}
                                {rater.avgDaysLate === 1 ? 'dag' : 'dager'} i
                                snitt
                            </span>
                        </div>
                    </li>
                ))}
                {shown.length === 0 && (
                    <li className="wrapped-reveal opacity-70">
                        Ingen ratet ennå — eller ingen tidsstempler.
                    </li>
                )}
            </ul>
            <p
                className="wrapped-reveal mt-6 text-sm opacity-50"
                style={{ animationDelay: '1300ms' }}
            >
                Gjennomsnittlig antall dager fra middag til rating ble sendt —
                tregest først
            </p>
        </SlideShell>
    );
};

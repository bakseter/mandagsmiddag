import { Snail, Star } from 'lucide-react';
import type { ReactNode } from 'react';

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

interface RankRowProps {
    rank: string;
    name: string;
    isSelf: boolean;
    subtitle: string;
    value: ReactNode;
    accent: string;
    dark: boolean;
    index: number;
}

// Shared big numbered row used by both ranking slides.
const RankRow = ({
    rank,
    name,
    isSelf,
    subtitle,
    value,
    accent,
    dark,
    index,
}: RankRowProps) => (
    <li
        className={`wrapped-reveal flex items-center gap-6 border-l-[6px] px-6 py-4 text-left ${
            dark ? 'bg-white/5' : 'bg-zinc-900/[0.04]'
        }`}
        style={{
            animationDelay: `${String(300 + index * 180)}ms`,
            borderColor: accent,
        }}
    >
        <span
            className="w-14 shrink-0 text-4xl font-black"
            style={{ color: accent }}
        >
            {rank}
        </span>
        <div className="min-w-0 flex-1">
            <div className="truncate text-2xl font-bold md:text-3xl">
                {name}
                {isSelf && ' (deg)'}
            </div>
            <div className="mt-1 text-base opacity-60 md:text-lg">
                {subtitle}
            </div>
        </div>
        <div
            className="shrink-0 text-4xl font-black md:text-5xl"
            style={{ color: accent }}
        >
            {value}
        </div>
    </li>
);

// Top 5 ranked by combined average of RECEIVED ratings (film + food) on
// The dinners each person hosted.
export const CombinedRatersSlide = ({ stats }: SlideProps) => {
    const shown = stats.combinedRaters.slice(0, 5);

    return (
        <SlideShell
            theme={{ bg: '#431407', accent: '#fbbf24', dark: true }}
            variant={3}
        >
            <Star
                size={64}
                className="wrapped-pop mx-auto mb-[1.5cqmin] fill-amber-400 text-amber-400"
            />
            <OutlineText animationDelay={150} size="xxl">
                {stats.isPersonal ? 'DITT SNITT SOM VERT' : 'TOP 5 SOM VERT'}
            </OutlineText>
            <ul className="mt-[1.5cqmin] w-full max-w-3xl space-y-[0.75cqmin] text-left">
                {shown.map((rater, index) => (
                    <RankRow
                        key={rater.name}
                        rank={rankLabels[index] ?? String(index + 1)}
                        name={rater.name}
                        isSelf={stats.isPersonal}
                        subtitle={`${String(rater.ratingsCount)} ${
                            rater.ratingsCount === 1
                                ? 'mottatt rating'
                                : 'mottatte ratings'
                        }${splitNote(rater)}`}
                        value={
                            <>
                                {String(rater.avgCombined)}
                                <span className="text-2xl opacity-60">/10</span>
                            </>
                        }
                        accent="#fbbf24"
                        dark
                        index={index}
                    />
                ))}
                {shown.length === 0 && (
                    <li className="wrapped-reveal text-xl opacity-70">
                        Ingen ratings enda.
                    </li>
                )}
            </ul>
            <p
                className="wrapped-reveal mt-6 max-w-4xl text-lg opacity-50"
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
    const anyTimed = shown.some((rater) => rater.timed);

    return (
        <SlideShell
            theme={{ bg: '#f5f5f4', accent: '#e11d48', dark: false }}
            variant={2}
        >
            <Snail
                size={64}
                className="wrapped-pop mx-auto mb-[1.5cqmin] text-rose-600"
            />
            <OutlineText animationDelay={150} size="xxl">
                {stats.isPersonal ? 'DIN RATING-HASTIGHET' : 'TREIGESTE RATERE'}
            </OutlineText>
            <ul className="mt-[1.5cqmin] w-full max-w-3xl space-y-[0.75cqmin] text-left">
                {shown.map((rater: SlowRaterStat, index: number) => (
                    <RankRow
                        key={rater.userId}
                        rank={rankLabels[index] ?? String(index + 1)}
                        name={rater.name}
                        isSelf={stats.isPersonal}
                        subtitle={`${String(rater.ratingsCount)} ${
                            rater.ratingsCount === 1 ? 'rating' : 'ratings'
                        } lagt inn`}
                        value={
                            rater.timed ? (
                                <>
                                    {String(rater.avgDaysLate)}
                                    <span className="text-2xl opacity-60">
                                        {' '}
                                        {rater.avgDaysLate === 1
                                            ? 'dag'
                                            : 'dager'}{' '}
                                        i snitt
                                    </span>
                                </>
                            ) : (
                                <span className="text-xl font-bold opacity-70">
                                    uten tidsstempel
                                </span>
                            )
                        }
                        accent="#e11d48"
                        dark={false}
                        index={index}
                    />
                ))}
                {shown.length === 0 && (
                    <li className="wrapped-reveal text-xl opacity-70">
                        Ingen har ratet noen middag ennå.
                    </li>
                )}
            </ul>
            <p
                className="wrapped-reveal mt-6 max-w-4xl text-lg opacity-50"
                style={{ animationDelay: '1300ms' }}
            >
                {anyTimed
                    ? 'Gjennomsnittlig antall dager fra middag til rating ble sendt — tregest først'
                    : 'Ingen av ratingene har tidsstempel ennå — rangeringen følger hvem som har ratet mest'}
            </p>
        </SlideShell>
    );
};

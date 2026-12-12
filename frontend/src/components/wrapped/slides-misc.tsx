import { Award, Crown, Medal, PartyPopper, Sparkles, Star } from 'lucide-react';

import {
    BigNumber,
    Confetti,
    SlideShell,
} from '@/components/wrapped/slide-shell';
import type { CombinedRaterStat, WrappedStats } from '@/utils/wrapped';

interface SlideProps {
    stats: WrappedStats;
}

export const IntroSlide = ({ stats }: SlideProps) => (
    <SlideShell gradient="from-violet-900 via-purple-800 to-fuchsia-700">
        <div className="wrapped-pop">
            <PartyPopper size={56} className="mx-auto mb-6 text-amber-300" />
        </div>
        <h1
            className="wrapped-reveal text-5xl font-black tracking-tight md:text-7xl"
            style={{ animationDelay: '150ms' }}
        >
            Mandagsmiddag
        </h1>
        <h2
            className="wrapped-shimmer wrapped-reveal mt-2 text-5xl font-black tracking-tight md:text-7xl"
            style={{ animationDelay: '350ms' }}
        >
            Wrapped
        </h2>
        <p
            className="wrapped-reveal mt-6 max-w-md text-lg text-white/80"
            style={{ animationDelay: '600ms' }}
        >
            {stats.isPersonal
                ? `Ditt år med mandagsmiddag, ${stats.userName} 🎬🍽️`
                : 'Hele gjengens år med mandagsmiddag 🎬🍽️'}
        </p>
        <p
            className="wrapped-reveal mt-10 text-xs uppercase tracking-[0.3em] text-white/50"
            style={{ animationDelay: '900ms' }}
        >
            Trykk eller bruk piltastene for å bla
        </p>
    </SlideShell>
);

export const CountSlide = ({ stats }: SlideProps) => (
    <SlideShell gradient="from-indigo-900 via-blue-800 to-cyan-600">
        <Sparkles
            size={48}
            className="wrapped-pop mx-auto mb-8 text-cyan-300"
        />
        <div className="flex flex-wrap items-center justify-center gap-10 md:gap-24">
            <BigNumber
                value={stats.dinnersCount}
                label="middager holdt"
                animationDelay={200}
            />
            <BigNumber
                value={stats.ratingsCount}
                label="middager/filmer ratet"
                animationDelay={500}
            />
        </div>
        <p
            className="wrapped-reveal mt-10 text-white/70"
            style={{ animationDelay: '900ms' }}
        >
            {stats.isPersonal
                ? 'Så mye har du vært med på i år'
                : 'Så mye har gjengen vært med på i år'}
        </p>
    </SlideShell>
);

export const PointsSlide = ({ stats }: SlideProps) => (
    <SlideShell gradient="from-amber-800 via-orange-700 to-rose-600">
        <Crown size={48} className="wrapped-pop mx-auto mb-8 text-amber-300" />
        <BigNumber
            value={stats.totalPoints}
            label="poeng"
            animationDelay={200}
        />
        {stats.ownRank && stats.leader && !stats.isPersonal && (
            <p
                className="wrapped-reveal mt-8 text-lg text-white/85"
                style={{ animationDelay: '600ms' }}
            >
                {stats.ownRank === 1
                    ? `🥇 Du leder an med ${String(stats.totalPoints)} poeng!`
                    : `Du er nr. ${String(stats.ownRank)} på tabellen — ${stats.leader.name} leder med ${String(stats.leader.totalPoints)} poeng`}
            </p>
        )}
        {stats.isPersonal && (
            <p
                className="wrapped-reveal mt-8 text-lg text-white/85"
                style={{ animationDelay: '600ms' }}
            >
                1 poeng per film + 1 poeng per middag, pluss bonus/trekk
            </p>
        )}
    </SlideShell>
);

export const FunFactsSlide = ({ stats }: SlideProps) => (
    <SlideShell gradient="from-purple-900 via-violet-800 to-indigo-700">
        <Sparkles
            size={48}
            className="wrapped-pop mx-auto mb-8 text-violet-300"
        />
        <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
            Fun facts
        </p>
        <ul className="mt-6 max-w-xl space-y-4 text-left">
            {stats.funFacts.map((fact, index) => (
                <li
                    key={fact}
                    className="wrapped-reveal rounded-xl bg-white/10 px-4 py-3 text-sm text-white/90 backdrop-blur"
                    style={{ animationDelay: `${String(250 + index * 180)}ms` }}
                >
                    {fact}
                </li>
            ))}
            {stats.funFacts.length === 0 && (
                <li className="wrapped-reveal text-white/70">
                    Ingen fun facts enda — kom på neste middag!
                </li>
            )}
        </ul>
    </SlideShell>
);

export const PersonalitySlide = ({ stats }: SlideProps) => (
    <SlideShell gradient="from-teal-900 via-emerald-800 to-green-700">
        <Award
            size={48}
            className="wrapped-pop mx-auto mb-8 text-emerald-300"
        />
        <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
            {stats.isPersonal ? 'Din rating-personlighet' : 'Gjengens snitt'}
        </p>
        <div className="mt-6 space-y-5">
            {stats.avgFilmScoreGiven !== null && (
                <div
                    className="wrapped-pop"
                    style={{ animationDelay: '250ms' }}
                >
                    <div className="text-5xl font-black">
                        {String(stats.avgFilmScoreGiven)}
                        <span className="text-2xl text-white/60">/10</span>
                    </div>
                    <div className="mt-1 text-xs uppercase tracking-widest text-white/60">
                        {stats.isPersonal
                            ? 'ditt filmsnitt'
                            : 'gjengens filmsnitt'}
                    </div>
                </div>
            )}
            {stats.avgFoodScoreGiven !== null && (
                <div
                    className="wrapped-pop"
                    style={{ animationDelay: '450ms' }}
                >
                    <div className="text-5xl font-black">
                        {String(stats.avgFoodScoreGiven)}
                        <span className="text-2xl text-white/60">/10</span>
                    </div>
                    <div className="mt-1 text-xs uppercase tracking-widest text-white/60">
                        {stats.isPersonal
                            ? 'ditt matsnitt'
                            : 'gjengens matsnitt'}
                    </div>
                </div>
            )}
        </div>
    </SlideShell>
);

const raterLabels = ['🥇', '🥈', '🥉', '4.', '5.'];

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
        <SlideShell gradient="from-amber-900 via-orange-800 to-rose-700">
            <Star
                size={48}
                className="wrapped-pop mx-auto mb-8 fill-amber-300 text-amber-300"
            />
            <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
                {stats.isPersonal
                    ? 'Ditt kombinerte snitt som vert'
                    : 'Top 5 — best mottatte middager (kombinert snitt)'}
            </p>
            <ul className="mt-6 w-full max-w-xl space-y-3">
                {shown.map((rater, index) => (
                    <li
                        key={rater.name}
                        className="wrapped-reveal flex items-center gap-4 rounded-xl bg-white/10 px-5 py-3 text-left backdrop-blur"
                        style={{
                            animationDelay: `${String(250 + index * 200)}ms`,
                        }}
                    >
                        <span className="w-8 text-2xl">
                            {raterLabels[index] ?? String(index + 1)}
                        </span>
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-lg font-bold">
                                {rater.name}
                                {stats.isPersonal && ' (deg)'}
                            </div>
                            <div className="text-xs text-white/60">
                                {String(rater.ratingsCount)}{' '}
                                {rater.ratingsCount === 1
                                    ? 'mottatt rating'
                                    : 'mottatte ratings'}
                                {splitNote(rater)}
                            </div>
                        </div>
                        <div className="text-xl font-black text-amber-300">
                            {String(rater.avgCombined)}
                            <span className="text-sm text-white/60">/10</span>
                        </div>
                    </li>
                ))}
                {shown.length === 0 && (
                    <li className="wrapped-reveal text-white/70">
                        Ingen ratings enda.
                    </li>
                )}
            </ul>
            <p
                className="wrapped-reveal mt-6 text-sm text-white/60"
                style={{ animationDelay: '1400ms' }}
            >
                Sortert på kombinert snitt av mottatte ratings — parentesen
                viser film- og mat-snitt hver for seg
            </p>
        </SlideShell>
    );
};

export const RaterSlide = ({ stats }: SlideProps) => (
    <SlideShell gradient="from-blue-900 via-indigo-800 to-violet-700">
        <Medal size={48} className="wrapped-pop mx-auto mb-8 text-indigo-300" />
        <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
            Gjengens ratere
        </p>
        <div className="mt-8 flex items-center justify-center gap-10">
            {stats.kindestRater && (
                <div
                    className="wrapped-pop text-center"
                    style={{ animationDelay: '250ms' }}
                >
                    <div className="text-2xl">😇</div>
                    <div className="mt-1 font-bold">
                        {stats.kindestRater.name}
                    </div>
                    <div className="text-sm text-emerald-300">
                        snillest — {String(stats.kindestRater.avg)}/10
                    </div>
                </div>
            )}
            {stats.harshestRater && (
                <div
                    className="wrapped-pop text-center"
                    style={{ animationDelay: '500ms' }}
                >
                    <div className="text-2xl">🧐</div>
                    <div className="mt-1 font-bold">
                        {stats.harshestRater.name}
                    </div>
                    <div className="text-sm text-rose-300">
                        tøffest — {String(stats.harshestRater.avg)}/10
                    </div>
                </div>
            )}
        </div>
        {(!stats.kindestRater || !stats.harshestRater) && (
            <p className="wrapped-reveal mt-6 text-white/70">
                Flere ratings trengs for å kåre snilleste og tøffeste rater.
            </p>
        )}
    </SlideShell>
);

export const OutroSlide = ({ stats }: SlideProps) => (
    <SlideShell gradient="from-fuchsia-900 via-purple-800 to-violet-900">
        <Confetti />
        <div className="wrapped-pop">
            <PartyPopper size={64} className="mx-auto mb-8 text-amber-300" />
        </div>
        <h2
            className="wrapped-shimmer wrapped-reveal text-5xl font-black md:text-6xl"
            style={{ animationDelay: '200ms' }}
        >
            Takk for året!
        </h2>
        {stats.leader && !stats.isPersonal && (
            <p
                className="wrapped-reveal mt-6 text-xl text-white/90"
                style={{ animationDelay: '500ms' }}
            >
                👑 {stats.leader.name} tar hjem seieren med{' '}
                {String(stats.leader.totalPoints)} poeng
            </p>
        )}
        {stats.isPersonal && (
            <p
                className="wrapped-reveal mt-6 text-xl text-white/90"
                style={{ animationDelay: '500ms' }}
            >
                Du samlet {String(stats.totalPoints)} poeng i år 🎉
            </p>
        )}
        <p
            className="wrapped-reveal mt-10 text-sm uppercase tracking-[0.3em] text-white/50"
            style={{ animationDelay: '800ms' }}
        >
            Vi sees neste mandag 🍽️🎬
        </p>
    </SlideShell>
);

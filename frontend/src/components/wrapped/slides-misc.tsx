import { Award, Crown, Medal, PartyPopper, Sparkles } from 'lucide-react';

import {
    BigNumber,
    Confetti,
    OutlineText,
    SlideShell,
    type SlideTheme,
} from '@/components/wrapped/slide-shell';
import type { WrappedFact, WrappedStats } from '@/utils/wrapped';

interface SlideProps {
    stats: WrappedStats;
}

const light = (bg: string, accent: string): SlideTheme => ({
    bg,
    accent,
    dark: false,
});

const dark = (bg: string, accent: string): SlideTheme => ({
    bg,
    accent,
    dark: true,
});

export const IntroSlide = ({ stats }: SlideProps) => (
    <SlideShell theme={dark('#0c0a09', '#fbbf24')}>
        <div className="wrapped-pop">
            <PartyPopper size={56} className="mx-auto mb-8 text-amber-400" />
        </div>
        <h1 className="wrapped-reveal text-6xl font-black tracking-tighter md:text-8xl">
            MANDAGS-
        </h1>
        <h2
            className="wrapped-reveal mt-1 text-6xl font-black tracking-tighter md:text-8xl"
            style={{ animationDelay: '200ms', color: '#fbbf24' }}
        >
            MIDDAG
        </h2>
        <OutlineText animationDelay={350}>WRAPPED</OutlineText>
        <p
            className="wrapped-reveal mt-8 max-w-md text-lg opacity-70"
            style={{ animationDelay: '600ms' }}
        >
            {stats.isPersonal
                ? `Ditt år med mandagsmiddag, ${stats.userName} 🎬🍽️`
                : 'Hele gjengens år med mandagsmiddag 🎬🍽️'}
        </p>
        <p
            className="wrapped-reveal mt-10 text-xs uppercase tracking-[0.3em] opacity-40"
            style={{ animationDelay: '900ms' }}
        >
            Klikk eller bruk piltastene for å bla
        </p>
    </SlideShell>
);

export const CountSlide = ({ stats }: SlideProps) => (
    <SlideShell theme={light('#fafaf9', '#0ea5e9')}>
        <Sparkles
            size={48}
            className="wrapped-pop mx-auto mb-10 text-sky-500"
        />
        <OutlineText animationDelay={150}>SÅ MYE</OutlineText>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-12 md:gap-28">
            <BigNumber
                value={stats.dinnersCount}
                label="middager holdt"
                accent="#0ea5e9"
                animationDelay={250}
            />
            <BigNumber
                value={stats.ratingsCount}
                label="middager/filmer ratet"
                accent="#0ea5e9"
                animationDelay={550}
            />
        </div>
        <p
            className="wrapped-reveal mt-12 opacity-60"
            style={{ animationDelay: '900ms' }}
        >
            {stats.isPersonal
                ? 'Så mye har du vært med på i år'
                : 'Så mye har gjengen vært med på i år'}
        </p>
    </SlideShell>
);

export const PointsSlide = ({ stats }: SlideProps) => (
    <SlideShell theme={dark('#1c1917', '#fb923c')}>
        <Crown
            size={48}
            className="wrapped-pop mx-auto mb-10 text-orange-400"
        />
        <OutlineText animationDelay={150}>DINE POENG</OutlineText>
        <div className="mt-8">
            <BigNumber
                value={stats.totalPoints}
                label="poeng totalt"
                accent="#fb923c"
                animationDelay={300}
            />
        </div>
        {stats.ownRank && stats.leader && !stats.isPersonal && (
            <p
                className="wrapped-reveal mt-10 text-lg opacity-80"
                style={{ animationDelay: '700ms' }}
            >
                {stats.ownRank === 1
                    ? `🥇 Du leder an med ${String(stats.totalPoints)} poeng!`
                    : `Du er nr. ${String(stats.ownRank)} på tabellen — ${stats.leader.name} leder med ${String(stats.leader.totalPoints)} poeng`}
            </p>
        )}
        {stats.isPersonal && (
            <p
                className="wrapped-reveal mt-10 text-lg opacity-80"
                style={{ animationDelay: '700ms' }}
            >
                1 poeng per film + 1 poeng per middag, pluss bonus/trekk
            </p>
        )}
    </SlideShell>
);

// One fun fact per slide, like a presentation.
export const FactSlide = ({ fact }: { fact: WrappedFact }) => (
    <SlideShell theme={light('#fefce8', '#ca8a04')}>
        <div
            className="wrapped-pop text-7xl"
            style={{ animationDelay: '100ms' }}
        >
            {fact.emoji}
        </div>
        <div className="mt-8">
            <OutlineText animationDelay={250}>{fact.title}</OutlineText>
        </div>
        <p
            className="wrapped-reveal mt-8 max-w-xl text-xl leading-relaxed opacity-80"
            style={{ animationDelay: '550ms' }}
        >
            {fact.detail}
        </p>
        <p
            className="wrapped-reveal mt-12 text-xs uppercase tracking-[0.3em] opacity-40"
            style={{ animationDelay: '850ms' }}
        >
            Fun fact
        </p>
    </SlideShell>
);

export const PersonalitySlide = ({ stats }: SlideProps) => (
    <SlideShell theme={dark('#042f2e', '#34d399')}>
        <Award
            size={48}
            className="wrapped-pop mx-auto mb-10 text-emerald-400"
        />
        <OutlineText animationDelay={150}>
            {stats.isPersonal ? 'DIN RATING-PERSONLIGHET' : 'GJENGENS SNITT'}
        </OutlineText>
        <div className="mt-10 flex items-center justify-center gap-14">
            {stats.avgFilmScoreGiven !== null && (
                <div
                    className="wrapped-pop text-center"
                    style={{ animationDelay: '300ms' }}
                >
                    <div
                        className="text-6xl font-black tracking-tighter md:text-7xl"
                        style={{ color: '#34d399' }}
                    >
                        {String(stats.avgFilmScoreGiven)}
                        <span className="text-3xl opacity-50">/10</span>
                    </div>
                    <div className="mt-2 text-xs font-bold uppercase tracking-[0.25em] opacity-60">
                        {stats.isPersonal
                            ? 'ditt filmsnitt'
                            : 'gjengens filmsnitt'}
                    </div>
                </div>
            )}
            {stats.avgFoodScoreGiven !== null && (
                <div
                    className="wrapped-pop text-center"
                    style={{ animationDelay: '500ms' }}
                >
                    <div
                        className="text-6xl font-black tracking-tighter md:text-7xl"
                        style={{ color: '#34d399' }}
                    >
                        {String(stats.avgFoodScoreGiven)}
                        <span className="text-3xl opacity-50">/10</span>
                    </div>
                    <div className="mt-2 text-xs font-bold uppercase tracking-[0.25em] opacity-60">
                        {stats.isPersonal
                            ? 'ditt matsnitt'
                            : 'gjengens matsnitt'}
                    </div>
                </div>
            )}
        </div>
    </SlideShell>
);

export const RaterSlide = ({ stats }: SlideProps) => (
    <SlideShell theme={dark('#172554', '#818cf8')}>
        <Medal size={44} className="wrapped-pop mx-auto mb-8 text-indigo-400" />
        <OutlineText animationDelay={150}>GJENGENS RATERE</OutlineText>
        <div className="mt-10 flex items-center justify-center gap-16">
            {stats.kindestRater && (
                <div
                    className="wrapped-pop text-center"
                    style={{ animationDelay: '300ms' }}
                >
                    <div className="text-3xl">😇</div>
                    <div className="mt-2 text-xl font-bold">
                        {stats.kindestRater.name}
                    </div>
                    <div className="text-sm text-emerald-400">
                        snillest — {String(stats.kindestRater.avg)}/10
                    </div>
                </div>
            )}
            {stats.harshestRater && (
                <div
                    className="wrapped-pop text-center"
                    style={{ animationDelay: '550ms' }}
                >
                    <div className="text-3xl">🧐</div>
                    <div className="mt-2 text-xl font-bold">
                        {stats.harshestRater.name}
                    </div>
                    <div className="text-sm text-rose-400">
                        tøffest — {String(stats.harshestRater.avg)}/10
                    </div>
                </div>
            )}
        </div>
        {(!stats.kindestRater || !stats.harshestRater) && (
            <p
                className="wrapped-reveal mt-8 opacity-70"
                style={{ animationDelay: '700ms' }}
            >
                Flere ratings trengs for å kåre snilleste og tøffeste rater.
            </p>
        )}
    </SlideShell>
);

export const OutroSlide = ({ stats }: SlideProps) => (
    <SlideShell theme={dark('#500724', '#f472b6')}>
        <Confetti />
        <div className="wrapped-pop">
            <PartyPopper size={56} className="mx-auto mb-8 text-pink-400" />
        </div>
        <h2
            className="wrapped-reveal text-6xl font-black tracking-tighter md:text-7xl"
            style={{ animationDelay: '200ms', color: '#f472b6' }}
        >
            TAKK FOR ÅRET!
        </h2>
        {stats.leader && !stats.isPersonal && (
            <p
                className="wrapped-reveal mt-8 text-xl opacity-85"
                style={{ animationDelay: '550ms' }}
            >
                👑 {stats.leader.name} tar hjem seieren med{' '}
                {String(stats.leader.totalPoints)} poeng
            </p>
        )}
        {stats.isPersonal && (
            <p
                className="wrapped-reveal mt-8 text-xl opacity-85"
                style={{ animationDelay: '550ms' }}
            >
                Du samlet {String(stats.totalPoints)} poeng i år 🎉
            </p>
        )}
        <p
            className="wrapped-reveal mt-12 text-xs uppercase tracking-[0.35em] opacity-40"
            style={{ animationDelay: '850ms' }}
        >
            Vi sees neste mandag 🍽️🎬
        </p>
    </SlideShell>
);

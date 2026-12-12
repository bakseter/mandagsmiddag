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

const dark = (bg: string, accent: string): SlideTheme => ({
    bg,
    accent,
    dark: true,
});

const light = (bg: string, accent: string): SlideTheme => ({
    bg,
    accent,
    dark: false,
});

export const IntroSlide = ({ stats }: SlideProps) => (
    <SlideShell theme={dark('#0c0a09', '#fbbf24')} variant={0}>
        <div className="wrapped-pop">
            <PartyPopper size={72} className="mx-auto mb-[1.5cqmin] text-amber-400" />
        </div>
        <h1
            className="wrapped-reveal font-black tracking-tighter"
            style={{ fontSize: 'clamp(3rem, 10cqmin, 10rem)' }}
        >
            MANDAGS-
        </h1>
        <h2
            className="wrapped-reveal mt-2 font-black tracking-tighter"
            style={{
                animationDelay: '200ms',
                color: '#fbbf24',
                fontSize: 'clamp(3rem, 10cqmin, 10rem)',
            }}
        >
            MIDDAG
        </h2>
        <OutlineText animationDelay={350} size="xxl">
            WRAPPED
        </OutlineText>
        <p
            className="wrapped-reveal mt-[1.75cqmin] max-w-3xl text-2xl opacity-70 md:text-3xl"
            style={{ animationDelay: '600ms' }}
        >
            {stats.isPersonal
                ? `Ditt år med mandagsmiddag, ${stats.userName} 🎬🍽️`
                : 'Hele gjengens år med mandagsmiddag 🎬🍽️'}
        </p>
        <p
            className="wrapped-reveal mt-[1.5cqmin] text-sm uppercase tracking-[0.3em] opacity-40"
            style={{ animationDelay: '900ms' }}
        >
            Klikk eller bruk piltastene for å bla
        </p>
    </SlideShell>
);

export const CountSlide = ({ stats }: SlideProps) => (
    <SlideShell theme={light('#fafaf9', '#0ea5e9')} variant={1}>
        <Sparkles size={64} className="wrapped-pop mx-auto mb-[1.5cqmin] text-sky-500" />
        <OutlineText animationDelay={150} size="xxl">
            SÅ MYE
        </OutlineText>
        <div className="mt-[1.75cqmin] flex flex-wrap items-center justify-center gap-[5cqmin]">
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
            className="wrapped-reveal mt-20 text-2xl opacity-60"
            style={{ animationDelay: '900ms' }}
        >
            {stats.isPersonal
                ? 'Så mye har du vært med på i år'
                : 'Så mye har gjengen vært med på i år'}
        </p>
    </SlideShell>
);

export const PointsSlide = ({ stats }: SlideProps) => (
    <SlideShell theme={dark('#1c1917', '#fb923c')} variant={2}>
        <Crown size={64} className="wrapped-pop mx-auto mb-[1.5cqmin] text-orange-400" />
        <OutlineText animationDelay={150} size="xxl">
            DINE POENG
        </OutlineText>
        <div className="mt-[2cqmin]">
            <BigNumber
                value={stats.totalPoints}
                label="poeng totalt"
                accent="#fb923c"
                animationDelay={300}
            />
        </div>
        {stats.ownRank && stats.leader && !stats.isPersonal && (
            <p
                className="wrapped-reveal mt-[2.5cqmin] max-w-3xl text-2xl opacity-80"
                style={{ animationDelay: '700ms' }}
            >
                {stats.ownRank === 1
                    ? `🥇 Du leder an med ${String(stats.totalPoints)} poeng!`
                    : `Du er nr. ${String(stats.ownRank)} på tabellen — ${stats.leader.name} leder med ${String(stats.leader.totalPoints)} poeng`}
            </p>
        )}
        {stats.isPersonal && (
            <p
                className="wrapped-reveal mt-[2.5cqmin] text-3xl opacity-80"
                style={{ animationDelay: '700ms' }}
            >
                1 poeng per film + 1 poeng per middag, pluss bonus/trekk
            </p>
        )}
    </SlideShell>
);

// One fun fact per slide, like a presentation.
export const FactSlide = ({ fact }: { fact: WrappedFact }) => (
    <SlideShell theme={light('#fefce8', '#ca8a04')} variant={3}>
        <div
            className="wrapped-pop leading-none"
            style={{
                animationDelay: '100ms',
                fontSize: 'clamp(4rem, 13cqmin, 9rem)',
            }}
        >
            {fact.emoji}
        </div>
        <div className="mt-[2cqmin]">
            <OutlineText animationDelay={250} size="xl">
                {fact.title}
            </OutlineText>
        </div>
        <p
            className="wrapped-reveal mt-[1.75cqmin] max-w-4xl text-2xl leading-relaxed opacity-80 md:text-3xl"
            style={{ animationDelay: '550ms' }}
        >
            {fact.detail}
        </p>
        <p
            className="wrapped-reveal mt-[1.5cqmin] text-sm uppercase tracking-[0.3em] opacity-40"
            style={{ animationDelay: '850ms' }}
        >
            Fun fact
        </p>
    </SlideShell>
);

export const PersonalitySlide = ({ stats }: SlideProps) => (
    <SlideShell theme={dark('#042f2e', '#34d399')} variant={0}>
        <Award
            size={64}
            className="wrapped-pop mx-auto mb-[1.5cqmin] text-emerald-400"
        />
        <OutlineText animationDelay={150} size="xl">
            {stats.isPersonal ? 'DIN PERSONLIGHET' : 'GJENGENS SNITT'}
        </OutlineText>
        <div className="mt-[1.75cqmin] flex items-center justify-center gap-[5cqmin]">
            {stats.avgFilmScoreGiven !== null && (
                <div
                    className="wrapped-pop text-center"
                    style={{ animationDelay: '300ms' }}
                >
                    <div
                        className="font-black tracking-tighter"
                        style={{
                            color: '#34d399',
                            fontSize: 'clamp(4rem, 13cqmin, 11rem)',
                        }}
                    >
                        {String(stats.avgFilmScoreGiven)}
                        <span className="text-5xl opacity-50">/10</span>
                    </div>
                    <div className="mt-4 text-base font-bold uppercase tracking-[0.25em] opacity-60">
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
                        className="font-black tracking-tighter"
                        style={{
                            color: '#34d399',
                            fontSize: 'clamp(4rem, 13cqmin, 11rem)',
                        }}
                    >
                        {String(stats.avgFoodScoreGiven)}
                        <span className="text-5xl opacity-50">/10</span>
                    </div>
                    <div className="mt-4 text-base font-bold uppercase tracking-[0.25em] opacity-60">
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
    <SlideShell theme={dark('#172554', '#818cf8')} variant={1}>
        <Medal size={64} className="wrapped-pop mx-auto mb-[1.5cqmin] text-indigo-400" />
        <OutlineText animationDelay={150} size="xl">
            GJENGENS RATERE
        </OutlineText>
        <div className="mt-[1.75cqmin] flex items-center justify-center gap-[6cqmin]">
            {stats.kindestRater && (
                <div
                    className="wrapped-pop text-center"
                    style={{ animationDelay: '300ms' }}
                >
                    <div style={{ fontSize: 'clamp(2.5rem, 6cqmin, 4.5rem)' }}>
                        😇
                    </div>
                    <div className="mt-4 text-3xl font-bold md:text-4xl">
                        {stats.kindestRater.name}
                    </div>
                    <div className="mt-2 text-xl text-emerald-400 md:text-2xl">
                        snillest — {String(stats.kindestRater.avg)}/10
                    </div>
                </div>
            )}
            {stats.harshestRater && (
                <div
                    className="wrapped-pop text-center"
                    style={{ animationDelay: '550ms' }}
                >
                    <div style={{ fontSize: 'clamp(2.5rem, 6cqmin, 4.5rem)' }}>
                        🧐
                    </div>
                    <div className="mt-4 text-3xl font-bold md:text-4xl">
                        {stats.harshestRater.name}
                    </div>
                    <div className="mt-2 text-xl text-rose-400 md:text-2xl">
                        tøffest — {String(stats.harshestRater.avg)}/10
                    </div>
                </div>
            )}
        </div>
        {(!stats.kindestRater || !stats.harshestRater) && (
            <p
                className="wrapped-reveal mt-[1.5cqmin] text-xl opacity-70"
                style={{ animationDelay: '700ms' }}
            >
                Flere ratings trengs for å kåre snilleste og tøffeste rater.
            </p>
        )}
    </SlideShell>
);

export const OutroSlide = ({ stats }: SlideProps) => (
    <SlideShell theme={dark('#500724', '#f472b6')} variant={2}>
        <Confetti />
        <div className="wrapped-pop">
            <PartyPopper size={72} className="mx-auto mb-[1.5cqmin] text-pink-400" />
        </div>
        <h2
            className="wrapped-reveal font-black tracking-tighter"
            style={{
                animationDelay: '200ms',
                color: '#f472b6',
                fontSize: 'clamp(3rem, 9.5cqmin, 9rem)',
            }}
        >
            TAKK FOR ÅRET!
        </h2>
        {stats.leader && !stats.isPersonal && (
            <p
                className="wrapped-reveal mt-[1.75cqmin] text-2xl opacity-85 md:text-3xl"
                style={{ animationDelay: '550ms' }}
            >
                👑 {stats.leader.name} tar hjem seieren med{' '}
                {String(stats.leader.totalPoints)} poeng
            </p>
        )}
        {stats.isPersonal && (
            <p
                className="wrapped-reveal mt-[1.75cqmin] text-2xl opacity-85 md:text-3xl"
                style={{ animationDelay: '550ms' }}
            >
                Du samlet {String(stats.totalPoints)} poeng i år 🎉
            </p>
        )}
        <p
            className="wrapped-reveal mt-[1.5cqmin] text-sm uppercase tracking-[0.35em] opacity-40"
            style={{ animationDelay: '850ms' }}
        >
            Vi sees neste mandag 🍽️🎬
        </p>
    </SlideShell>
);

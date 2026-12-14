import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { useGetDinnersQuery } from '@/api/dinner';
import { useGetPenaltiesQuery } from '@/api/penalty';
import { useGetRatingsByUserQuery, useGetRatingsQuery } from '@/api/rating';
import { useGetScoreForUserQuery, useGetScoresQuery } from '@/api/score';
import { useGetCurrentUserQuery, useGetUsersQuery } from '@/api/user';
import { ProgressDots } from '@/components/wrapped/slide-shell';
import { ScoreTrendSlide } from '@/components/wrapped/slides-charts';
import {
    bottomDishSlides,
    bottomFilmSlides,
    topDishSlides,
    topFilmSlides,
} from '@/components/wrapped/slides-dinner';
import {
    combinedRaterSlides,
    scoreboardSlides,
    slowestRaterSlides,
} from '@/components/wrapped/slides-lists';
import {
    CountSlide,
    FactSlide,
    IntroSlide,
    OutroSlide,
    PersonalitySlide,
    PointsSlide,
    RaterSlide,
} from '@/components/wrapped/slides-misc';
import { computeWrapped } from '@/utils/wrapped';
import { computeScoreTrend } from '@/utils/wrapped-charts';

// /rating is admin-only; non-admins must use /rating/user to get their own
// Ratings, otherwise the personal wrapped shows no ratings at all.
const useRatingsForScope = (isAdmin: boolean) => {
    const allRatings = useGetRatingsQuery(null, { skip: !isAdmin });
    const ownRatings = useGetRatingsByUserQuery(null, { skip: isAdmin });

    return {
        ratings: isAdmin ? (allRatings.data ?? []) : (ownRatings.data ?? []),
        isLoading: isAdmin ? allRatings.isLoading : ownRatings.isLoading,
    };
};

const WrappedPage = () => {
    const { data: currentUser } = useGetCurrentUserQuery();
    const isAdmin = currentUser?.isAdmin ?? false;

    const { data: dinners = [], isLoading: dinnersLoading } =
        useGetDinnersQuery();
    const { ratings, isLoading: ratingsLoading } = useRatingsForScope(isAdmin);
    const { data: penalties = [], isLoading: penaltiesLoading } =
        useGetPenaltiesQuery(null, { skip: !isAdmin });
    const { data: users = [], isLoading: usersLoading } = useGetUsersQuery({
        dummy: true,
    });
    const { data: scores = [], isLoading: scoresLoading } = useGetScoresQuery(
        null,
        { skip: !isAdmin }
    );
    // Everyone (admins included) can fetch their own score.
    const { data: ownScore, isLoading: ownScoreLoading } =
        useGetScoreForUserQuery(null);

    const [slideIndex, setSlideIndex] = useState(0);

    const stats = useMemo(() => {
        if (!currentUser) {
            return null;
        }

        return computeWrapped({
            currentUser,
            isAdmin,
            dinners,
            ratings,
            penalties,
            users,
            scores,
            ownScore: ownScore ?? null,
        });
    }, [
        currentUser,
        isAdmin,
        dinners,
        ratings,
        penalties,
        users,
        scores,
        ownScore,
    ]);

    const slides = useMemo(() => {
        if (!stats || !currentUser) {
            return [];
        }

        const scoreTrend = computeScoreTrend({ dinners, ratings });

        const base = [
            <IntroSlide key="intro" stats={stats} />,
            <CountSlide key="count" stats={stats} />,
            // Personal points slide only in the personal view — admins see
            // Group stats, and the scoreboard countdown covers points there.
            ...(stats.isPersonal
                ? [<PointsSlide key="points" stats={stats} />]
                : []),
            // Every ranking is revealed one entry per slide, countdown from
            // Last place to number 1 — the winner only on the final slide.
            ...topDishSlides(stats),
            ...bottomDishSlides(stats),
            ...topFilmSlides(stats),
            ...bottomFilmSlides(stats),
            <ScoreTrendSlide key="score-trend" trend={scoreTrend} />,
            ...combinedRaterSlides(stats),
            ...slowestRaterSlides(stats),
            // One slide per fun fact, like a presentation.
            ...stats.funFacts.map((fact, index) => (
                <FactSlide key={`fact-${String(index)}`} fact={fact} />
            )),
            <PersonalitySlide key="personality" stats={stats} />,
        ];

        base.push(<RaterSlide key="raters" stats={stats} />);
        // Final countdown: top 5 points winners, nr. 5 → nr. 1 (group only).
        if (!stats.isPersonal) {
            base.push(...scoreboardSlides(stats));
        }

        base.push(<OutroSlide key="outro" stats={stats} />);

        return base;
    }, [stats, currentUser, dinners, ratings]);

    const next = useCallback(() => {
        setSlideIndex((index) => (index + 1 >= slides.length ? 0 : index + 1));
    }, [slides.length]);

    const prev = useCallback(() => {
        setSlideIndex((index) =>
            index - 1 < 0 ? slides.length - 1 : index - 1
        );
    }, [slides.length]);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'ArrowRight' || event.key === ' ') {
                next();
            }

            if (event.key === 'ArrowLeft') {
                prev();
            }
        };

        globalThis.addEventListener('keydown', onKey);

        return () => {
            globalThis.removeEventListener('keydown', onKey);
        };
    }, [next, prev]);

    const isLoading =
        dinnersLoading ||
        ratingsLoading ||
        penaltiesLoading ||
        usersLoading ||
        ownScoreLoading ||
        (isAdmin ? scoresLoading : false);

    if (isLoading || !stats || !currentUser) {
        return (
            <div className="flex h-[calc(100dvh_-_8.5rem)] items-center justify-center bg-stone-950 text-zinc-50">
                <div className="text-center">
                    <Sparkles
                        size={40}
                        className="mx-auto mb-4 animate-pulse text-amber-400"
                    />
                    <p className="text-lg">Pakker inn året...</p>
                </div>
            </div>
        );
    }

    // Fixed-height column that exactly fills the viewport below the layout
    // Header + main padding (4rem + 3rem). The slide canvas fills the rest.
    return (
        <div className="relative mx-auto flex h-[calc(100dvh_-_7rem)] max-w-6xl flex-col">
            {/* Key forces remount so slide animations replay on every change */}
            <div key={slideIndex} className="min-h-0 flex-1">
                {slides[slideIndex]}
            </div>

            <div className="mt-3 flex items-center justify-between">
                <button
                    onClick={prev}
                    aria-label="Forrige slide"
                    className="inline-flex h-10 w-10 items-center justify-center bg-zinc-900 text-white transition hover:bg-zinc-700"
                >
                    <ChevronLeft size={22} />
                </button>

                <ProgressDots total={slides.length} current={slideIndex} />

                <button
                    onClick={next}
                    aria-label="Neste slide"
                    className="inline-flex h-10 w-10 items-center justify-center bg-zinc-900 text-white transition hover:bg-zinc-700"
                >
                    <ChevronRight size={22} />
                </button>
            </div>

            <p className="mt-2 text-center text-xs text-zinc-400">
                {isAdmin
                    ? 'Viser alle guttas wrapped (admin)'
                    : 'Viser din personlige wrapped, totale poeng for alle er admin-only'}
            </p>
        </div>
    );
};

export default WrappedPage;

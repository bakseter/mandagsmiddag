import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { useGetDinnersQuery } from '@/api/dinner';
import { useGetPenaltiesQuery } from '@/api/penalty';
import { useGetRatingsQuery } from '@/api/rating';
import { useGetScoreForUserQuery, useGetScoresQuery } from '@/api/score';
import { useGetCurrentUserQuery, useGetUsersQuery } from '@/api/user';
import { ProgressDots, SLIDE_MS } from '@/components/wrapped/slide-shell';
import {
    PointsChartSlide,
    ScoreTrendSlide,
} from '@/components/wrapped/slides-charts';
import {
    BottomDishesSlide,
    BottomFilmsSlide,
    TopDishesSlide,
    TopFilmsSlide,
} from '@/components/wrapped/slides-dinner';
import {
    CountSlide,
    FunFactsSlide,
    IntroSlide,
    OutroSlide,
    PersonalitySlide,
    PointsSlide,
    RaterSlide,
    StreakSlide,
} from '@/components/wrapped/slides-misc';
import { computeWrapped } from '@/utils/wrapped';
import {
    computePointsTimeline,
    computeScoreTrend,
} from '@/utils/wrapped-charts';

const WrappedPage = () => {
    const { data: currentUser } = useGetCurrentUserQuery();
    const isAdmin = currentUser?.isAdmin ?? false;

    const { data: dinners = [], isLoading: dinnersLoading } =
        useGetDinnersQuery();
    const { data: ratings = [], isLoading: ratingsLoading } =
        useGetRatingsQuery();
    const { data: penalties = [], isLoading: penaltiesLoading } =
        useGetPenaltiesQuery();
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
    const [paused, setPaused] = useState(false);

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

        const pointsSeries = computePointsTimeline({
            dinners,
            ratings,
            penalties,
            users,
            isAdmin,
            currentUserId: currentUser.id,
        });
        const scoreTrend = computeScoreTrend({ dinners, ratings });

        const base = [
            <IntroSlide key="intro" stats={stats} />,
            <CountSlide key="count" stats={stats} />,
            <PointsSlide key="points" stats={stats} />,
            <PointsChartSlide key="points-chart" series={pointsSeries} />,
            <TopDishesSlide key="top-dishes" stats={stats} />,
            <BottomDishesSlide key="bottom-dishes" stats={stats} />,
            <TopFilmsSlide key="top-films" stats={stats} />,
            <BottomFilmsSlide key="bottom-films" stats={stats} />,
            <ScoreTrendSlide key="score-trend" trend={scoreTrend} />,
            <FunFactsSlide key="facts" stats={stats} />,
            <StreakSlide key="streak" stats={stats} />,
            <PersonalitySlide key="personality" stats={stats} />,
        ];

        base.push(<RaterSlide key="raters" stats={stats} />);
        base.push(<OutroSlide key="outro" stats={stats} />);

        return base;
    }, [stats, currentUser, dinners, ratings, penalties, users, isAdmin]);

    const next = useCallback(() => {
        setSlideIndex((index) => (index + 1 >= slides.length ? 0 : index + 1));
    }, [slides.length]);

    const prev = useCallback(() => {
        setSlideIndex((index) =>
            index - 1 < 0 ? slides.length - 1 : index - 1
        );
    }, [slides.length]);

    useEffect(() => {
        if (paused || slides.length === 0) {
            // Nothing to schedule
        } else {
            const timer = setTimeout(next, SLIDE_MS);

            return () => {
                clearTimeout(timer);
            };
        }

        // eslint-disable-next-line no-undefined
        return undefined;
    }, [next, paused, slideIndex, slides.length]);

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
            <div className="flex min-h-[70vh] items-center justify-center rounded-3xl bg-gradient-to-br from-violet-900 via-purple-800 to-fuchsia-700 text-white shadow-2xl">
                <div className="text-center">
                    <Sparkles
                        size={40}
                        className="mx-auto mb-4 animate-pulse text-amber-300"
                    />
                    <p className="text-lg">Pakker inn året...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative mx-auto max-w-3xl">
            {/* Key forces remount so slide animations replay on every change */}
            <div
                key={slideIndex}
                onMouseEnter={() => {
                    setPaused(true);
                }}
                onMouseLeave={() => {
                    setPaused(false);
                }}
            >
                {slides[slideIndex]}
            </div>

            <div className="mt-4 flex items-center justify-between">
                <button
                    onClick={prev}
                    aria-label="Forrige slide"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-white transition hover:bg-zinc-700"
                >
                    <ChevronLeft size={20} />
                </button>

                <ProgressDots total={slides.length} current={slideIndex} />

                <button
                    onClick={next}
                    aria-label="Neste slide"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-white transition hover:bg-zinc-700"
                >
                    <ChevronRight size={20} />
                </button>
            </div>

            <p className="mt-3 text-center text-xs text-zinc-400">
                {isAdmin
                    ? 'Viser hele gjengens wrapped (admin)'
                    : 'Viser din personlige wrapped — totale poeng for alle er admin-only'}
            </p>
        </div>
    );
};

export default WrappedPage;

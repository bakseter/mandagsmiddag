import { differenceInCalendarWeeks, isPast } from 'date-fns';

import type { Dinner } from '@/api/dinner';
import type { Penalty } from '@/api/penalty';
import type { Rating } from '@/api/rating';
import type { Score } from '@/api/score';
import type { User } from '@/api/user';
import { buildFunFacts } from '@/utils/wrapped-facts';

export interface DinnerStat {
    dinner: Dinner;
    hostName: string;
    avgFilm: number | null;
    avgFood: number | null;
    ratingsCount: number;
}

export interface FilmStat {
    title: string;
    imdbUrl?: string;
    avgScore: number;
    ratingsCount: number;
    dinnerDate: string;
}

export interface WrappedStats {
    // Scope
    isPersonal: boolean;
    userName: string;

    // Headline numbers
    dinnersCount: number;
    ratingsCount: number;
    filmsWatched: number;
    foodsEaten: number;
    totalPoints: number;

    // Standings (group wrapped only)
    leader: Score | null;
    ownRank: number | null;
    ownScore: Score | null;

    // Best / worst
    bestDinner: DinnerStat | null;
    worstDinner: DinnerStat | null;
    bestFilm: FilmStat | null;
    worstFilm: FilmStat | null;

    // Spotify-style fun facts
    funFacts: string[];

    // Host stats
    hostedCount: number;
    mostCommonHost: { name: string; count: number } | null;

    // Penalties
    penaltyTotal: number;
    penaltyCount: number;
    biggestPenalty: Penalty | null;

    // Streaks
    longestAttendanceStreak: number;
    perfectAttendance: boolean;
    groupConsecutiveWeeks: number;

    // Rating habits
    avgFilmScoreGiven: number | null;
    avgFoodScoreGiven: number | null;
    harshestRater: { name: string; avg: number } | null;
    kindestRater: { name: string; avg: number } | null;
}

const round1 = (value: number): number => Math.round(value * 10) / 10;

const avg = (values: number[]): number | null =>
    values.length === 0
        ? null
        : round1(values.reduce((sum, value) => sum + value, 0) / values.length);

const maxBy = <T>(items: T[], score: (item: T) => number): T | null => {
    if (items.length === 0) {
        return null;
    }

    return items.reduce((best, item) =>
        score(item) > score(best) ? item : best
    );
};

const minBy = <T>(items: T[], score: (item: T) => number): T | null => {
    if (items.length === 0) {
        return null;
    }

    return items.reduce((worst, item) =>
        score(item) < score(worst) ? item : worst
    );
};

const nameOf = (users: User[], id: number): string =>
    users.find((user) => user.id === id)?.name ?? 'Ukjent';

const dinnerStats = (
    dinners: Dinner[],
    ratings: Rating[],
    users: User[]
): DinnerStat[] =>
    dinners.map((dinner) => {
        const dinnerRatings = ratings.filter(
            (rating) => rating.dinnerId === dinner.id
        );
        const foodScores = dinnerRatings
            .map((rating) => rating.dinnerScore)
            .filter((score): score is number => score !== null);

        return {
            dinner,
            hostName: nameOf(users, dinner.hostUserId),
            avgFilm: avg(dinnerRatings.map((rating) => rating.filmScore)),
            avgFood: avg(foodScores),
            ratingsCount: dinnerRatings.length,
        };
    });

const filmStats = (dinners: Dinner[], ratings: Rating[]): FilmStat[] => {
    const byFilm = new Map<string, { scores: number[]; dinner: Dinner }>();

    for (const dinner of dinners) {
        if (dinner.filmTitle) {
            const scores = ratings
                .filter((rating) => rating.dinnerId === dinner.id)
                .map((rating) => rating.filmScore);

            if (scores.length > 0) {
                byFilm.set(dinner.filmTitle, { scores, dinner });
            }
        }
    }

    return [...byFilm.entries()].map(([title, { scores, dinner }]) => ({
        title,
        imdbUrl: dinner.filmImdbUrl,
        avgScore: avg(scores) ?? 0,
        ratingsCount: scores.length,
        dinnerDate: dinner.date,
    }));
};

const attendanceStreak = (dinners: Dinner[], userId: number): number => {
    const attended = dinners
        .toSorted(
            (first, second) =>
                new Date(second.date).getTime() - new Date(first.date).getTime()
        )
        .filter(
            (dinner) =>
                isPast(new Date(dinner.date)) &&
                (dinner.participantIds ?? []).includes(userId)
        );

    let streak = 0;
    let expectedWeek: number | null = null;

    for (const dinner of attended) {
        const week = differenceInCalendarWeeks(
            new Date(),
            new Date(dinner.date)
        );

        if (expectedWeek === null) {
            // Most recent attended dinner must be within the last 2 weeks
            // To count as an active streak.
            if (week > 1) {
                break;
            }

            streak = 1;
            expectedWeek = week + 1;
        } else if (week === expectedWeek) {
            streak += 1;
            expectedWeek += 1;
        } else {
            break;
        }
    }

    return streak;
};

// Counts how many consecutive weeks have had at least one dinner,
// Anchored at the most recent week with a dinner. A dinner this week may
// Not have happened yet (today is Monday), so the anchor is the most
// Recent week in the set, not necessarily week 0.
const groupConsecutiveWeeks = (dinners: Dinner[]): number => {
    const weeks = [
        ...new Set(
            dinners
                .filter((dinner) => isPast(new Date(dinner.date)))
                .map((dinner) =>
                    differenceInCalendarWeeks(new Date(), new Date(dinner.date))
                )
        ),
    ].sort((first, second) => first - second);

    if (weeks.length === 0) {
        return 0;
    }

    const [anchor] = weeks;
    let streak = 0;
    let expected = anchor;

    for (;;) {
        if (!weeks.includes(expected)) {
            break;
        }

        streak += 1;
        expected += 1;
    }

    return streak;
};

const hostCounts = (
    dinners: Dinner[],
    users: User[]
): { name: string; count: number } | null => {
    const counts = new Map<string, number>();

    for (const dinner of dinners) {
        const name = nameOf(users, dinner.hostUserId);
        counts.set(name, (counts.get(name) ?? 0) + 1);
    }

    if (counts.size === 0) {
        return null;
    }

    const [name, count] = [...counts.entries()].reduce((best, entry) =>
        entry[1] > best[1] ? entry : best
    );

    return { name, count };
};

const raterPersonalities = (
    ratings: Rating[],
    users: User[]
): {
    harshest: { name: string; avg: number } | null;
    kindest: { name: string; avg: number } | null;
} => {
    const avgs: { name: string; avg: number }[] = [];

    for (const user of users) {
        if (!user.email.endsWith('@example.com')) {
            const userRatings = ratings.filter(
                (rating) => rating.userId === user.id
            );
            const filmAvg = avg(userRatings.map((rating) => rating.filmScore));

            if (filmAvg !== null) {
                avgs.push({ name: user.name, avg: filmAvg });
            }
        }
    }

    return {
        harshest: minBy(avgs, (rater) => rater.avg),
        kindest: maxBy(avgs, (rater) => rater.avg),
    };
};

export const computeWrapped = (input: {
    currentUser: User;
    isAdmin: boolean;
    dinners: Dinner[];
    ratings: Rating[];
    penalties: Penalty[];
    users: User[];
    scores: Score[];
    ownScore: Score | null;
}): WrappedStats => {
    const {
        currentUser,
        isAdmin,
        dinners,
        ratings,
        penalties,
        users,
        scores,
        ownScore,
    } = input;

    const pastDinners = dinners.filter((dinner) =>
        isPast(new Date(dinner.date))
    );

    const myRatings = ratings.filter(
        (rating) => rating.userId === currentUser.id
    );
    const myDinners = pastDinners.filter((dinner) =>
        (dinner.participantIds ?? []).includes(currentUser.id)
    );

    // Scope: the group view counts everything, the personal view only the
    // Current user's own activity.
    const scopeRatings = isAdmin ? ratings : myRatings;
    const scopeDinners = isAdmin ? pastDinners : myDinners;
    const scopeHosted = isAdmin
        ? pastDinners
        : pastDinners.filter((dinner) => dinner.hostUserId === currentUser.id);

    const dinnerStatsList = dinnerStats(pastDinners, ratings, users);
    const films = filmStats(pastDinners, ratings);

    const withFilm = dinnerStatsList.filter((stat) => stat.avgFilm !== null);

    const myPenalties = penalties.filter(
        (penalty) => penalty.userId === currentUser.id
    );

    const filmScoresGiven = scopeRatings.map((rating) => rating.filmScore);
    const foodScoresGiven = scopeRatings
        .map((rating) => rating.dinnerScore)
        .filter((score): score is number => score !== null);

    const personalities = raterPersonalities(ratings, users);

    const ownRank =
        ownScore && scores.length > 0
            ? scores.findIndex((score) => score.userId === ownScore.userId) + 1
            : null;

    const base: Omit<WrappedStats, 'funFacts'> = {
        isPersonal: !isAdmin,
        userName: currentUser.name,
        dinnersCount: scopeDinners.length,
        ratingsCount: scopeRatings.length,
        filmsWatched: scopeRatings.length,
        foodsEaten: foodScoresGiven.length,
        totalPoints: ownScore?.totalPoints ?? 0,
        leader: scores.at(0) ?? null,
        ownRank,
        ownScore,
        bestDinner: maxBy(withFilm, (stat) => stat.avgFilm ?? 0),
        worstDinner: minBy(withFilm, (stat) => stat.avgFilm ?? 0),
        bestFilm: maxBy(films, (film) => film.avgScore),
        worstFilm: minBy(films, (film) => film.avgScore),
        hostedCount: scopeHosted.length,
        mostCommonHost: hostCounts(pastDinners, users),
        penaltyTotal: myPenalties.reduce(
            (sum, penalty) => sum + penalty.points,
            0
        ),
        penaltyCount: myPenalties.length,
        biggestPenalty: maxBy(myPenalties, (penalty) =>
            Math.abs(penalty.points)
        ),
        longestAttendanceStreak: attendanceStreak(pastDinners, currentUser.id),
        perfectAttendance:
            !isAdmin &&
            pastDinners.length > 0 &&
            myDinners.length === pastDinners.length,
        groupConsecutiveWeeks: groupConsecutiveWeeks(pastDinners),
        avgFilmScoreGiven: avg(filmScoresGiven),
        avgFoodScoreGiven: avg(foodScoresGiven),
        harshestRater: personalities.harshest,
        kindestRater: personalities.kindest,
    };

    return {
        ...base,
        funFacts: buildFunFacts({
            stats: base,
            isAdmin,
            userName: currentUser.name,
            myDinnersCount: myDinners.length,
            pastDinnersCount: pastDinners.length,
        }),
    };
};

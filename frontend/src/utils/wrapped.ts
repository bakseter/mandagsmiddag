import { isPast } from 'date-fns';

import type { Dinner } from '@/api/dinner';
import type { Penalty } from '@/api/penalty';
import type { Rating } from '@/api/rating';
import type { Score } from '@/api/score';
import type { User } from '@/api/user';
import { buildFunFacts } from '@/utils/wrapped-facts';

export interface DishStat {
    dinner: Dinner;
    hostName: string;
    dish: string;
    avgFood: number;
    ratingsCount: number;
}

export interface FilmStat {
    title: string;
    imdbUrl?: string;
    avgScore: number;
    ratingsCount: number;
    dinnerDate: string;
}

export interface CombinedRaterStat {
    userId: number;
    name: string;
    // Pooled average of all film and food scores the person has RECEIVED
    // (ratings on the dinners they hosted).
    avgCombined: number;
    avgFilm: number | null;
    avgFood: number | null;
    ratingsCount: number;
}

export interface WrappedStats {
    // Scope
    isPersonal: boolean;
    userName: string;

    // Headline numbers
    dinnersCount: number;
    ratingsCount: number;
    totalPoints: number;

    // Standings (group wrapped only)
    leader: Score | null;
    ownRank: number | null;
    ownScore: Score | null;

    // Top / bottom five — dishes ranked by food score only, films by film
    // Score only (a dinner is never judged by a combined movie+food score).
    topDishes: DishStat[];
    bottomDishes: DishStat[];
    topFilms: FilmStat[];
    bottomFilms: FilmStat[];

    // Everyone ranked by their combined average of RECEIVED ratings (film +
    // Food pooled, on hosted dinners), best first. The slide shows the top 5
    // (group) or just yourself.
    combinedRaters: CombinedRaterStat[];

    // Spotify-style fun facts
    funFacts: string[];

    // Penalties
    penaltyTotal: number;
    penaltyCount: number;
    biggestPenalty: Penalty | null;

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

const maxBy = <T>(items: T[], score: (item: T) => number): T | null =>
    items.length === 0
        ? null
        : items.reduce((best, item) =>
              score(item) > score(best) ? item : best
          );

const minBy = <T>(items: T[], score: (item: T) => number): T | null =>
    items.length === 0
        ? null
        : items.reduce((worst, item) =>
              score(item) < score(worst) ? item : worst
          );

const nameOf = (users: User[], id: number): string =>
    users.find((user) => user.id === id)?.name ?? 'Ukjent';

// Dishes are ranked by their average food score alone.
const dishStats = (
    dinners: Dinner[],
    ratings: Rating[],
    users: User[]
): DishStat[] =>
    dinners.flatMap((dinner) => {
        const foodScores = ratings
            .filter((rating) => rating.dinnerId === dinner.id)
            .map((rating) => rating.dinnerScore)
            .filter((score): score is number => score !== null);

        const avgFood = avg(foodScores);

        if (avgFood === null) {
            return [];
        }

        return [
            {
                dinner,
                hostName: nameOf(users, dinner.hostUserId),
                dish: dinner.food ?? 'Ukjent rett',
                avgFood,
                ratingsCount: foodScores.length,
            },
        ];
    });

const rank = <T>(
    items: T[],
    score: (item: T) => number,
    count: number,
    descending: boolean
): T[] => {
    const direction = descending ? -1 : 1;

    return items
        .toSorted((first, second) => direction * (score(first) - score(second)))
        .slice(0, count);
};

// Films are grouped by title: a rewatch merges all ratings for that title
// Into one average instead of only counting the last dinner.
const filmStats = (dinners: Dinner[], ratings: Rating[]): FilmStat[] => {
    const byFilm = new Map<string, { scores: number[]; dinner: Dinner }>();

    for (const dinner of dinners) {
        if (dinner.filmTitle) {
            const scores = ratings
                .filter((rating) => rating.dinnerId === dinner.id)
                .map((rating) => rating.filmScore);

            if (scores.length > 0) {
                const existing = byFilm.get(dinner.filmTitle);

                if (existing) {
                    existing.scores.push(...scores);
                } else {
                    byFilm.set(dinner.filmTitle, { scores, dinner });
                }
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

// Everyone ranked by the pooled average of all ratings they have RECEIVED
// On the dinners they hosted (film and food scores combined), best first.
// Dummy users excluded.
const receivedRaterStats = (
    dinners: Dinner[],
    ratings: Rating[],
    users: User[]
): CombinedRaterStat[] =>
    users
        .filter((user) => !user.email.endsWith('@example.com'))
        .flatMap((user) => {
            const hostedIds = new Set(
                dinners
                    .filter((dinner) => dinner.hostUserId === user.id)
                    .map((dinner) => dinner.id)
            );
            const received = ratings.filter((rating) =>
                hostedIds.has(rating.dinnerId)
            );

            if (received.length === 0) {
                return [];
            }

            const filmScores = received.map((rating) => rating.filmScore);
            const foodScores = received
                .map((rating) => rating.dinnerScore)
                .filter((score): score is number => score !== null);
            const allScores = [...filmScores, ...foodScores];

            return [
                {
                    userId: user.id,
                    name: user.name,
                    avgCombined: avg(allScores) ?? 0,
                    avgFilm: avg(filmScores),
                    avgFood: avg(foodScores),
                    ratingsCount: received.length,
                },
            ];
        })
        .toSorted((first, second) => second.avgCombined - first.avgCombined);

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

    // Only ratings on past dinners count (same rule as the backend score).
    const pastDinnerIds = new Set(pastDinners.map((dinner) => dinner.id));
    const pastRatings = ratings.filter((rating) =>
        pastDinnerIds.has(rating.dinnerId)
    );

    const myRatings = pastRatings.filter(
        (rating) => rating.userId === currentUser.id
    );

    // Scope: the group view counts all ratings, the personal view only the
    // Current user's own. "Dinners held" is a group-level fact in both.
    const scopeRatings = isAdmin ? pastRatings : myRatings;

    const dishes = dishStats(pastDinners, pastRatings, users);
    const films = filmStats(pastDinners, pastRatings);

    const myPenalties = penalties.filter(
        (penalty) => penalty.userId === currentUser.id
    );

    const filmScoresGiven = scopeRatings.map((rating) => rating.filmScore);
    const foodScoresGiven = scopeRatings
        .map((rating) => rating.dinnerScore)
        .filter((score): score is number => score !== null);

    const personalities = raterPersonalities(pastRatings, users);

    const ownRank =
        ownScore && scores.length > 0
            ? scores.findIndex((score) => score.userId === ownScore.userId) + 1
            : null;

    const allRaters = receivedRaterStats(pastDinners, pastRatings, users);
    const combinedRaters = isAdmin
        ? allRaters
        : allRaters.filter((rater) => rater.userId === currentUser.id);

    const base: Omit<WrappedStats, 'funFacts'> = {
        isPersonal: !isAdmin,
        userName: currentUser.name,
        dinnersCount: pastDinners.length,
        ratingsCount: scopeRatings.length,
        totalPoints: ownScore?.totalPoints ?? 0,
        leader: scores.at(0) ?? null,
        ownRank,
        ownScore,
        topDishes: rank(dishes, (dish) => dish.avgFood, 5, true),
        bottomDishes: rank(dishes, (dish) => dish.avgFood, 5, false),
        topFilms: rank(films, (film) => film.avgScore, 5, true),
        bottomFilms: rank(films, (film) => film.avgScore, 5, false),
        combinedRaters,
        penaltyTotal: myPenalties.reduce(
            (sum, penalty) => sum + penalty.points,
            0
        ),
        penaltyCount: myPenalties.length,
        biggestPenalty: maxBy(myPenalties, (penalty) =>
            Math.abs(penalty.points)
        ),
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
            currentUserId: currentUser.id,
            dinners,
            ratings: pastRatings,
            penalties,
            users,
        }),
    };
};

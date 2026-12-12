import { differenceInCalendarDays } from 'date-fns';

import type { Dinner } from '@/api/dinner';
import type { Rating } from '@/api/rating';
import type { User } from '@/api/user';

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

export interface SlowRaterStat {
    userId: number;
    name: string;
    // Average number of days between the dinner and the rating being sent.
    avgDaysLate: number;
    ratingsCount: number;
}

// Ranked by how long each person on average waits before rating a dinner
// (Days between the dinner date and when the rating was created). Slowest
// First. Users without timestamps or without ratings are excluded.
export const slowestRaterStats = (
    dinners: Dinner[],
    ratings: Rating[],
    users: User[]
): SlowRaterStat[] => {
    const dinnerById = new Map(dinners.map((dinner) => [dinner.id, dinner]));

    return users
        .filter((user) => !user.email.endsWith('@example.com'))
        .flatMap((user) => {
            const delays = ratings
                .filter(
                    (rating) => rating.userId === user.id && rating.createdAt
                )
                .flatMap((rating) => {
                    const dinner = dinnerById.get(rating.dinnerId);

                    if (!dinner || !rating.createdAt) {
                        return [];
                    }

                    return [
                        differenceInCalendarDays(
                            new Date(rating.createdAt),
                            new Date(dinner.date)
                        ),
                    ];
                });

            if (delays.length === 0) {
                return [];
            }

            return [
                {
                    userId: user.id,
                    name: user.name,
                    avgDaysLate: avg(delays) ?? 0,
                    ratingsCount: delays.length,
                },
            ];
        })
        .toSorted((first, second) => second.avgDaysLate - first.avgDaysLate);
};

const filmAvgsByUser = (
    ratings: Rating[],
    users: User[]
): { name: string; avg: number }[] =>
    users
        .filter((user) => !user.email.endsWith('@example.com'))
        .flatMap((user) => {
            const userRatings = ratings.filter(
                (rating) => rating.userId === user.id
            );
            const filmAvg = avg(userRatings.map((rating) => rating.filmScore));

            if (filmAvg === null) {
                return [];
            }

            return [{ name: user.name, avg: filmAvg }];
        });

export const raterPersonalities = (
    ratings: Rating[],
    users: User[]
): {
    harshest: { name: string; avg: number } | null;
    kindest: { name: string; avg: number } | null;
} => {
    const avgs = filmAvgsByUser(ratings, users);

    return {
        harshest: minBy(avgs, (rater) => rater.avg),
        kindest: maxBy(avgs, (rater) => rater.avg),
    };
};

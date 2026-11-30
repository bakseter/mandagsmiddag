import { format, isPast } from 'date-fns';
import { nb } from 'date-fns/locale';

import type { Dinner } from '@/api/dinner';
import type { Penalty } from '@/api/penalty';
import type { Rating } from '@/api/rating';
import type { User } from '@/api/user';

export interface TimelinePoint {
    label: string;
    date: string;
    total: number;
}

export interface PointsSeries {
    userId: number;
    name: string;
    color: string;
    isCurrentUser: boolean;
    points: TimelinePoint[];
}

export interface TrendPoint {
    label: string;
    date: string;
    film: number | null;
    food: number | null;
}

export const SERIES_COLORS = [
    '#fbbf24',
    '#34d399',
    '#38bdf8',
    '#f472b6',
    '#a78bfa',
    '#fb923c',
    '#4ade80',
    '#f87171',
];

const MAX_SERIES = 6;

const isRealUser = (user: User): boolean =>
    !user.email.endsWith('@example.com');

const shortLabel = (date: string): string =>
    format(new Date(date), 'd. MMM', { locale: nb });

const pastDinnersAsc = (dinners: Dinner[]): Dinner[] =>
    dinners
        .filter((dinner) => isPast(new Date(dinner.date)))
        .toSorted(
            (first, second) =>
                new Date(first.date).getTime() - new Date(second.date).getTime()
        );

const round1 = (value: number): number => Math.round(value * 10) / 10;

// Points earned by a user at a single dinner, mirroring the backend rules:
// 1 film point per rating, 1 food point per food rating, hosts get 1 food
// Point per hosted dinner (unless they rated their own food).
const dinnerDelta = (
    dinner: Dinner,
    userId: number,
    ratings: Rating[]
): number => {
    const userRatings = ratings.filter(
        (rating) => rating.dinnerId === dinner.id && rating.userId === userId
    );

    let delta = userRatings.length > 0 ? 1 : 0;

    const foodRated = userRatings.some((rating) => rating.dinnerScore !== null);

    if (foodRated || dinner.hostUserId === userId) {
        delta += 1;
    }

    return delta;
};

// Cumulative points per user over time. Admins get one line per real user
// (capped to keep the chart readable); non-admins get only their own line.
export const computePointsTimeline = (input: {
    dinners: Dinner[];
    ratings: Rating[];
    penalties: Penalty[];
    users: User[];
    isAdmin: boolean;
    currentUserId: number;
}): PointsSeries[] => {
    const { dinners, ratings, penalties, users, isAdmin, currentUserId } =
        input;

    const timeline = pastDinnersAsc(dinners);
    const realUsers = users.filter(isRealUser);

    const visibleUsers = isAdmin
        ? realUsers
        : realUsers.filter((user) => user.id === currentUserId);

    const penaltiesByUser = new Map<number, Penalty[]>();

    for (const penalty of penalties) {
        const list = penaltiesByUser.get(penalty.userId) ?? [];
        list.push(penalty);
        penaltiesByUser.set(penalty.userId, list);
    }

    const series = visibleUsers.map((user) => {
        const points: TimelinePoint[] = [
            { label: 'Start', date: '', total: 0 },
        ];
        let total = 0;
        const userPenalties = penaltiesByUser.get(user.id) ?? [];

        for (const dinner of timeline) {
            total += dinnerDelta(dinner, user.id, ratings);
            points.push({
                label: shortLabel(dinner.date),
                date: dinner.date,
                total,
            });
        }

        // Fold penalties into the nearest timeline point (by assignedAt).
        for (const penalty of userPenalties) {
            const index = points.findIndex(
                (point) => point.date !== '' && point.date >= penalty.assignedAt
            );
            const target = index === -1 ? points.length - 1 : index;

            for (
                let pointIndex = target;
                pointIndex < points.length;
                pointIndex += 1
            ) {
                points[pointIndex] = {
                    ...points[pointIndex],
                    total: points[pointIndex].total + penalty.points,
                };
            }
        }

        return { user, points };
    });

    // Rank by final total so the leading lines get the good colors.
    const ranked = series.toSorted((first, second) => {
        const firstTotal = first.points.at(-1)?.total ?? 0;
        const secondTotal = second.points.at(-1)?.total ?? 0;

        return secondTotal - firstTotal;
    });

    const shown = isAdmin ? ranked.slice(0, MAX_SERIES) : ranked;

    return shown.map((item, index) => ({
        userId: item.user.id,
        name: item.user.name,
        color: SERIES_COLORS[index % SERIES_COLORS.length],
        isCurrentUser: item.user.id === currentUserId,
        points: item.points,
    }));
};

// Average film and food score per dinner over time — shows whether the
// Group has become harsher or kinder as the year went on.
export const computeScoreTrend = (input: {
    dinners: Dinner[];
    ratings: Rating[];
}): TrendPoint[] => {
    const { dinners, ratings } = input;

    return pastDinnersAsc(dinners).map((dinner) => {
        const dinnerRatings = ratings.filter(
            (rating) => rating.dinnerId === dinner.id
        );
        const filmScores = dinnerRatings.map((rating) => rating.filmScore);
        const foodScores = dinnerRatings
            .map((rating) => rating.dinnerScore)
            .filter((score): score is number => score !== null);

        return {
            label: shortLabel(dinner.date),
            date: dinner.date,
            film:
                filmScores.length > 0
                    ? round1(
                          filmScores.reduce((sum, value) => sum + value, 0) /
                              filmScores.length
                      )
                    : null,
            food:
                foodScores.length > 0
                    ? round1(
                          foodScores.reduce((sum, value) => sum + value, 0) /
                              foodScores.length
                      )
                    : null,
        };
    });
};

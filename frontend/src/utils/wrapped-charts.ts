import { format, isPast } from 'date-fns';
import { nb } from 'date-fns/locale';

import type { Dinner } from '@/api/dinner';
import type { Rating } from '@/api/rating';

export interface TrendPoint {
    label: string;
    date: string;
    film: number | null;
    food: number | null;
}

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

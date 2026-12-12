import { differenceInCalendarDays, format, isPast } from 'date-fns';
import { nb } from 'date-fns/locale';

import type { Dinner } from '@/api/dinner';
import type { Rating } from '@/api/rating';
import type { User } from '@/api/user';

// A fun fact is shown on its own slide, so it gets a headline and a detail
// Line instead of one flat string.
export interface WrappedFact {
    emoji: string;
    title: string;
    detail: string;
}

export interface InsightInput {
    isAdmin: boolean;
    userName: string;
    currentUserId: number;
    dinners: Dinner[];
    ratings: Rating[];
    users: User[];
}

const round1 = (value: number): number => Math.round(value * 10) / 10;

const avg = (values: number[]): number | null =>
    values.length === 0
        ? null
        : round1(values.reduce((sum, value) => sum + value, 0) / values.length);

const pastDinnersAsc = (dinners: Dinner[]): Dinner[] =>
    dinners
        .filter((dinner) => isPast(new Date(dinner.date)))
        .toSorted(
            (first, second) =>
                new Date(first.date).getTime() - new Date(second.date).getTime()
        );

const nameOf = (users: User[], id: number): string =>
    users.find((user) => user.id === id)?.name ?? 'Ukjent';

const formatDate = (date: string): string =>
    format(new Date(date), 'd. MMM yyyy', { locale: nb });

// Describes the dinner a fact is about: dish, host, date and film.
const dinnerSummary = (dinner: Dinner, users: User[]): string => {
    const dish = dinner.food ?? 'ukjent rett';
    const film = dinner.filmTitle ?? 'ukjent film';
    const host = nameOf(users, dinner.hostUserId);

    return `«${dish}» hos ${host} ${formatDate(dinner.date)} — med filmen «${film}»`;
};

interface DinnerInsight {
    dinner: Dinner;
    filmScores: number[];
    foodScores: number[];
    filmSpread: number;
    gap: number | null;
}

const dinnerInsights = (
    dinners: Dinner[],
    ratings: Rating[]
): DinnerInsight[] =>
    pastDinnersAsc(dinners).flatMap((dinner) => {
        const dinnerRatings = ratings.filter(
            (rating) => rating.dinnerId === dinner.id
        );
        const filmScores = dinnerRatings.map((rating) => rating.filmScore);
        const foodScores = dinnerRatings
            .map((rating) => rating.dinnerScore)
            .filter((score): score is number => score !== null);

        if (filmScores.length === 0) {
            return [];
        }

        const filmSpread = Math.max(...filmScores) - Math.min(...filmScores);
        const avgFilm = avg(filmScores);
        const avgFood = avg(foodScores);

        return [
            {
                dinner,
                filmScores,
                foodScores,
                filmSpread,
                gap:
                    avgFilm !== null && avgFood !== null
                        ? avgFilm - avgFood
                        : null,
            },
        ];
    });

const maxBy = <T>(items: T[], score: (item: T) => number): T | null =>
    items.length === 0
        ? null
        : items.reduce((best, item) =>
              score(item) > score(best) ? item : best
          );

// A "controversial" film is one where the group disagreed the most
// (Highest spread between highest and lowest film score at one dinner).
const mostControversial = (insights: DinnerInsight[]): DinnerInsight | null =>
    maxBy(insights, (item) => item.filmSpread);

// The dinner where film and food were rated most differently.
const biggestGap = (insights: DinnerInsight[]): DinnerInsight | null =>
    maxBy(
        insights.filter((item) => item.gap !== null),
        (item) => Math.abs(item.gap ?? 0)
    );

const gapDirection = (insight: DinnerInsight): string => {
    if (insight.gap === null) {
        return '';
    }

    return insight.gap > 0 ? 'filmen slo maten' : 'maten slo filmen';
};

const firstHalf = <T>(items: T[]): T[] =>
    items.slice(0, Math.floor(items.length / 2));

const secondHalf = <T>(items: T[]): T[] =>
    items.slice(Math.ceil(items.length / 2));

const driftFact = (insights: DinnerInsight[]): WrappedFact | null => {
    if (insights.length < 4) {
        return null;
    }

    const earlyFilm = avg(
        firstHalf(insights).flatMap((item) => item.filmScores)
    );
    const lateFilm = avg(
        secondHalf(insights).flatMap((item) => item.filmScores)
    );

    if (earlyFilm === null || lateFilm === null) {
        return null;
    }

    const diff = round1(lateFilm - earlyFilm);

    if (Math.abs(diff) < 0.5) {
        return {
            emoji: '🎭',
            title: 'Ingen sesongdrift',
            detail: 'Gjengen har vært like strenge hele året — film-scorene i første og andre halvdel av året er helt like.',
        };
    }

    return diff > 0
        ? {
              emoji: '📈',
              title: 'Filmer ble bedre ratet mot slutten',
              detail: `Film-scorene var ${String(diff)} poeng høyere i andre halvdel av året — kanskje bedre filmvalg, eller en snillere gjeng?`,
          }
        : {
              emoji: '📉',
              title: 'Kravene økte mot slutten',
              detail: `Film-scorene var ${String(Math.abs(diff))} poeng lavere i andre halvdel av året — gjengen ble tøffere!`,
          };
};

const perfectTenFact = (insights: DinnerInsight[]): WrappedFact | null => {
    const allFilm = insights.flatMap((item) => item.filmScores);
    const allFood = insights.flatMap((item) => item.foodScores);
    const total = allFilm.length + allFood.length;

    if (total < 10) {
        return null;
    }

    const tens = [...allFilm, ...allFood].filter((score) => score >= 10).length;

    if (tens === 0) {
        return null;
    }

    const pct = Math.round((tens / total) * 100);

    return {
        emoji: '💯',
        title: 'Andel perfekte 10-ere',
        detail: `${String(tens)} av ${String(total)} ratings (${String(pct)}%) var en perfekt 10'er — gjengen er sjenerøs!`,
    };
};

const personalBiasFact = (input: InsightInput): WrappedFact | null => {
    if (input.isAdmin) {
        return null;
    }

    const mine = input.ratings.filter(
        (rating) => rating.userId === input.currentUserId
    );
    const myFilm = avg(mine.map((rating) => rating.filmScore));
    const myFood = avg(
        mine
            .map((rating) => rating.dinnerScore)
            .filter((score): score is number => score !== null)
    );

    if (myFilm === null || myFood === null) {
        return null;
    }

    const diff = round1(myFilm - myFood);

    if (Math.abs(diff) < 0.5) {
        return null;
    }

    return diff > 0
        ? {
              emoji: '🎬🍽️',
              title: 'Du er et filmmenneske',
              detail: `Du rater filmer ${String(diff)} poeng høyere enn mat — på mandager er det film først, middag sist.`,
          }
        : {
              emoji: '🍽️🎬',
              title: 'Maten kommer først for deg',
              detail: `Du rater mat ${String(Math.abs(diff))} poeng høyere enn film — dette er middag først, film sist.`,
          };
};

const weekdayFact = (dinners: Dinner[]): WrappedFact | null => {
    const past = pastDinnersAsc(dinners);

    if (past.length < 3) {
        return null;
    }

    const weekdays = past.map((dinner) => new Date(dinner.date).getDay());
    const mondays = weekdays.filter((day) => day === 1).length;

    if (mondays !== past.length) {
        const otherDays = weekdays.filter((day) => day !== 1).length;
        const dayNames = [
            'søndag',
            'mandag',
            'tirsdag',
            'onsdag',
            'torsdag',
            'fredag',
            'lørdag',
        ];
        const offDays = [...new Set(weekdays.filter((day) => day !== 1))]
            .map((day) => dayNames[day])
            .join(' og ');

        return {
            emoji: '🗓️',
            title: 'Ikke alle var på mandag',
            detail: `${String(otherDays)} av ${String(past.length)} middager har faktisk ikke vært på mandag — de landet på ${offDays}!`,
        };
    }

    const spanDays = differenceInCalendarDays(
        new Date(past.at(-1)?.date ?? new Date()),
        new Date(past[0]?.date ?? new Date())
    );
    const weeks = Math.round(spanDays / 7);

    if (weeks <= 0) {
        return null;
    }

    return {
        emoji: '🗓️',
        title: 'Hver middag på mandag',
        detail: `Alle ${String(past.length)} middager har vært på mandag — ${String(weeks)} uker på rad uten unntak.`,
    };
};

const longestGapFact = (dinners: Dinner[]): WrappedFact | null => {
    const past = pastDinnersAsc(dinners);

    if (past.length < 2) {
        return null;
    }

    let longestGap = 0;

    for (let index = 1; index < past.length; index += 1) {
        const gap = differenceInCalendarDays(
            new Date(past[index].date),
            new Date(past[index - 1].date)
        );

        if (gap > longestGap) {
            longestGap = gap;
        }
    }

    if (longestGap <= 7) {
        return null;
    }

    return {
        emoji: '⏳',
        title: 'Lengste pause mellom middager',
        detail: `Lengste opphold mellom to middager var ${String(longestGap)} dager — det var stille en stund!`,
    };
};

type InsightFn = (
    input: InsightInput,
    insights: DinnerInsight[]
) => WrappedFact | null;

const insightFns: InsightFn[] = [
    (input, insights) => {
        const controversial = mostControversial(insights);

        if (!controversial || controversial.filmSpread < 3) {
            return null;
        }

        return {
            emoji: '🤯',
            title: `Mest omstridt: «${controversial.dinner.filmTitle ?? 'ukjent'}»`,
            detail: `${dinnerSummary(controversial.dinner, input.users)} — ${String(controversial.filmSpread)} poeng mellom høyeste og laveste rating!`,
        };
    },
    (input, insights) => {
        const gap = biggestGap(insights);

        if (!gap || Math.abs(gap.gap ?? 0) < 1.5) {
            return null;
        }

        return {
            emoji: '⚖️',
            title: 'Størst film-vs-mat-forskjell',
            detail: `${dinnerSummary(gap.dinner, input.users)} — her ${gapDirection(gap)} med ${String(Math.abs(round1(gap.gap ?? 0)))} poeng.`,
        };
    },
    (_input, insights) => driftFact(insights),
    (_input, insights) => perfectTenFact(insights),
    (input) => personalBiasFact(input),
    (input) => weekdayFact(input.dinners),
    (input) => longestGapFact(input.dinners),
];

export const buildDinnerInsights = (input: InsightInput): WrappedFact[] => {
    const insights = dinnerInsights(input.dinners, input.ratings);

    return insightFns
        .map((fn) => fn(input, insights))
        .filter((fact): fact is WrappedFact => fact !== null);
};

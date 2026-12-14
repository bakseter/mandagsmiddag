import { describe, expect, it } from 'vitest';

import type { Dinner } from '@/api/dinner';
import type { Rating } from '@/api/rating';
import type { InsightInput, WrappedFact } from '@/utils/wrapped-insights';
import { buildDinnerInsights } from '@/utils/wrapped-insights';
import {
    daysAgo,
    daysAhead,
    makeDinner,
    makeRating,
    makeUser,
    recentWeekday,
} from '@/utils/test-fixtures';

const baseUsers = () => [makeUser(1, 'Alice'), makeUser(2, 'Bob')];

const makeInput = (overrides: Partial<InsightInput> = {}): InsightInput => ({
    isAdmin: true,
    userName: 'Alice',
    currentUserId: 1,
    dinners: [],
    ratings: [],
    users: baseUsers(),
    ...overrides,
});

const findByEmoji = (
    facts: WrappedFact[],
    emoji: string
): WrappedFact | undefined => facts.find((fact) => fact.emoji === emoji);

describe('buildDinnerInsights — controversial film', () => {
    it('names the dinner AND film with host and date when spread >= 3', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(30), { filmTitle: 'Rolig' }),
            makeDinner(2, 2, daysAgo(23), { filmTitle: 'Omstridt' }),
        ];
        const ratings = [
            makeRating(1, 1, 1, 8, 8),
            makeRating(2, 2, 1, 8, 8),
            makeRating(3, 1, 2, 10, 8),
            makeRating(4, 2, 2, 3, 8),
        ];
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        const fact = findByEmoji(facts, '🤯');
        expect(fact?.title).toContain('Omstridt');
        // Detail states the actual dinner + film: dish, host, date, film.
        expect(fact?.detail).toContain('ukjent rett');
        expect(fact?.detail).toContain('Bob');
        expect(fact?.detail).toContain('Omstridt');
        expect(fact?.detail).toContain('7 poeng');
    });

    it('stays silent when the biggest spread is below 3', () => {
        const dinners = [makeDinner(1, 1, daysAgo(30), { filmTitle: 'Film' })];
        const ratings = [
            makeRating(1, 1, 1, 8, 8),
            makeRating(2, 2, 1, 6, 8), // Spread 2
        ];
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        expect(findByEmoji(facts, '🤯')).toBeUndefined();
    });
});

describe('buildDinnerInsights — film vs food gap', () => {
    it('reports the biggest gap with dinner+film details, film wins when positive', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(30), {
                food: 'Burger',
                filmTitle: 'Storfilm',
            }),
            makeDinner(2, 2, daysAgo(23), { food: 'Fisk', filmTitle: 'Liten' }),
        ];
        const ratings = [
            makeRating(1, 1, 1, 10, 4), // Film 10 vs food 4 -> gap +6
            makeRating(2, 2, 1, 9, 5),
            makeRating(3, 1, 2, 7, 8),
            makeRating(4, 2, 2, 8, 7),
        ];
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        const fact = findByEmoji(facts, '⚖️');
        expect(fact?.detail).toContain('filmen slo maten');
        expect(fact?.detail).toContain('5 poeng');
        // The actual dinner and film are named:
        expect(fact?.detail).toContain('«Burger»');
        expect(fact?.detail).toContain('Alice');
        expect(fact?.detail).toContain('«Storfilm»');
    });

    it('reports food winning when the gap is negative', () => {
        const dinners = [
            makeDinner(1, 2, daysAgo(30), { food: 'Konge', filmTitle: 'Flop' }),
        ];
        const ratings = [makeRating(1, 1, 1, 4, 10), makeRating(2, 2, 1, 5, 9)];
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        const fact = findByEmoji(facts, '⚖️');
        expect(fact?.detail).toContain('maten slo filmen');
        expect(fact?.detail).toContain('Bob');
        expect(fact?.detail).toContain('«Konge»');
        expect(fact?.detail).toContain('«Flop»');
    });

    it('stays silent when no dinner has both film and food scores', () => {
        const dinners = [makeDinner(1, 1, daysAgo(30))];
        const ratings = [makeRating(1, 1, 1, 9, null)];
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        expect(findByEmoji(facts, '⚖️')).toBeUndefined();
    });
});

describe('buildDinnerInsights — season drift', () => {
    const sixDinners = (
        filmScores: number[][]
    ): { dinners: Dinner[]; ratings: Rating[] } => {
        const dinners = filmScores.map((_, index) =>
            makeDinner(index + 1, 1, daysAgo(50 - index * 7))
        );
        const ratings = filmScores.flatMap((scores, index) =>
            scores.map((score, sub) =>
                makeRating(index * 10 + sub + 1, 2, index + 1, score, score)
            )
        );

        return { dinners, ratings };
    };

    const driftFact = (facts: WrappedFact[]) =>
        facts.find(
            (fact) =>
                fact.emoji === '📈' ||
                fact.emoji === '📉' ||
                fact.emoji === '🎭'
        );

    it('reports rising scores in the second half', () => {
        const { dinners, ratings } = sixDinners([
            [6, 5],
            [7, 6],
            [6, 6],
            [8, 9],
            [9, 8],
            [10, 9],
        ]);
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        const fact = driftFact(facts);
        // Early: 36/6 = 6.0 ; late: 53/6 = 8.8 -> +2.8
        expect(fact?.emoji).toBe('📈');
        expect(fact?.detail).toContain('2.8 poeng høyere');
    });

    it('reports falling scores in the second half', () => {
        const { dinners, ratings } = sixDinners([
            [9, 10],
            [8, 9],
            [9, 8],
            [6, 5],
            [6, 7],
            [5, 6],
        ]);
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        const fact = driftFact(facts);
        // Early: 53/6 = 8.8 ; late: 35/6 = 5.8 -> -3.0
        expect(fact?.emoji).toBe('📉');
        expect(fact?.detail).toContain('3 poeng lavere');
    });

    it('reports no drift when the halves are within 0.5', () => {
        const { dinners, ratings } = sixDinners([
            [7, 7],
            [8, 7],
            [7, 8],
            [8, 7],
            [7, 8],
            [8, 7],
        ]);
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        const fact = driftFact(facts);
        expect(fact?.emoji).toBe('🎭');
        expect(fact?.title).toContain('Ingen sesongdrift');
    });

    it('needs at least 4 dinners with ratings', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(30)),
            makeDinner(2, 1, daysAgo(23)),
            makeDinner(3, 1, daysAgo(16)),
        ];
        const ratings = [
            makeRating(1, 2, 1, 5, 5),
            makeRating(2, 2, 2, 10, 10),
            makeRating(3, 2, 3, 5, 5),
        ];
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        expect(driftFact(facts)).toBeUndefined();
    });
});

describe('buildDinnerInsights — perfect 10 share', () => {
    it('reports percentage of perfect tens when there are >= 10 scores', () => {
        const dinners = Array.from({ length: 5 }, (_, index) =>
            makeDinner(index + 1, 1, daysAgo(50 - index * 7))
        );
        const ratings = dinners.flatMap((dinner) => [
            makeRating(dinner.id * 10 + 1, 2, dinner.id, 10, 10),
            makeRating(dinner.id * 10 + 2, 1, dinner.id, 6, 5),
        ]);
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        const fact = findByEmoji(facts, '💯');
        // 10 tens out of 20 scores = 50%
        expect(fact?.detail).toContain('10 av 20 ratings (50%)');
    });

    it('stays silent when fewer than 10 scores exist', () => {
        const dinners = [makeDinner(1, 1, daysAgo(30))];
        const ratings = [
            makeRating(1, 1, 1, 10, 10),
            makeRating(2, 2, 1, 10, null),
        ];
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        expect(findByEmoji(facts, '💯')).toBeUndefined();
    });

    it('stays silent when there are no tens at all', () => {
        const dinners = Array.from({ length: 5 }, (_, index) =>
            makeDinner(index + 1, 1, daysAgo(50 - index * 7))
        );
        const ratings = dinners.flatMap((dinner) => [
            makeRating(dinner.id * 10 + 1, 2, dinner.id, 9, 9),
            makeRating(dinner.id * 10 + 2, 1, dinner.id, 8, 8),
        ]);
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        expect(findByEmoji(facts, '💯')).toBeUndefined();
    });
});

describe('buildDinnerInsights — personal bias', () => {
    it('reports film bias for non-admins', () => {
        const dinners = [
            makeDinner(1, 2, daysAgo(30)),
            makeDinner(2, 2, daysAgo(23)),
        ];
        const ratings = [makeRating(1, 1, 1, 9, 6), makeRating(2, 1, 2, 8, 5)];
        const facts = buildDinnerInsights(
            makeInput({ isAdmin: false, currentUserId: 1, dinners, ratings })
        );
        const fact = facts.find(
            (item) => item.emoji === '🎬🍽️' || item.emoji === '🍽️🎬'
        );
        expect(fact?.emoji).toBe('🎬🍽️');
        expect(fact?.detail).toContain('3 poeng høyere enn mat');
    });

    it('reports food bias when food scores are higher', () => {
        const dinners = [makeDinner(1, 2, daysAgo(30))];
        const ratings = [makeRating(1, 1, 1, 5, 9)];
        const facts = buildDinnerInsights(
            makeInput({ isAdmin: false, currentUserId: 1, dinners, ratings })
        );
        const fact = facts.find(
            (item) => item.emoji === '🎬🍽️' || item.emoji === '🍽️🎬'
        );
        expect(fact?.emoji).toBe('🍽️🎬');
        expect(fact?.detail).toContain('4 poeng høyere enn film');
    });

    it('is suppressed for admins and when the diff is below 0.5', () => {
        const dinners = [makeDinner(1, 2, daysAgo(30))];
        const ratings = [makeRating(1, 1, 1, 8, 8)];
        const adminFacts = buildDinnerInsights(
            makeInput({ isAdmin: true, dinners, ratings })
        );
        expect(
            adminFacts.some(
                (fact) => fact.emoji === '🎬🍽️' || fact.emoji === '🍽️🎬'
            )
        ).toBe(false);
        const closeFacts = buildDinnerInsights(
            makeInput({ isAdmin: false, currentUserId: 1, dinners, ratings })
        );
        expect(
            closeFacts.some(
                (fact) => fact.emoji === '🎬🍽️' || fact.emoji === '🍽️🎬'
            )
        ).toBe(false);
    });
});

describe('buildDinnerInsights — weekday check', () => {
    it('reports when all past dinners were on Mondays', () => {
        const dinners = [
            makeDinner(1, 1, recentWeekday(1, 3)),
            makeDinner(2, 1, recentWeekday(1, 2)),
            makeDinner(3, 1, recentWeekday(1, 1)),
        ];
        const facts = buildDinnerInsights(makeInput({ dinners }));
        const fact = findByEmoji(facts, '🗓️');
        expect(fact?.detail).toContain('Alle 3 middager har vært på mandag');
        expect(fact?.detail).toContain('2 uker på rad');
    });

    it('names the off-days when some dinners were not on Monday', () => {
        const dinners = [
            makeDinner(1, 1, recentWeekday(1, 3)),
            makeDinner(2, 1, recentWeekday(2, 2)), // Tuesday
            makeDinner(3, 1, recentWeekday(1, 1)),
        ];
        const facts = buildDinnerInsights(makeInput({ dinners }));
        const fact = findByEmoji(facts, '🗓️');
        expect(fact?.detail).toContain('1 av 3 middager');
        expect(fact?.detail).toContain('tirsdag');
    });

    it('needs at least 3 past dinners', () => {
        const dinners = [makeDinner(1, 1, recentWeekday(1, 1))];
        const facts = buildDinnerInsights(makeInput({ dinners }));
        expect(findByEmoji(facts, '🗓️')).toBeUndefined();
    });
});

describe('buildDinnerInsights — longest gap', () => {
    it('reports the longest gap between consecutive dinners when > 7 days', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(30)),
            makeDinner(2, 1, daysAgo(16)), // Gap of 14 days
            makeDinner(3, 1, daysAgo(9)), // Gap of 7
        ];
        const facts = buildDinnerInsights(makeInput({ dinners }));
        const fact = findByEmoji(facts, '⏳');
        expect(fact?.detail).toContain('14 dager');
    });

    it('stays silent for weekly cadence', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(21)),
            makeDinner(2, 1, daysAgo(14)),
            makeDinner(3, 1, daysAgo(7)),
        ];
        const facts = buildDinnerInsights(makeInput({ dinners }));
        expect(findByEmoji(facts, '⏳')).toBeUndefined();
    });
});

describe('buildDinnerInsights — future dinners are excluded everywhere', () => {
    it('ignores ratings and dinners in the future', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(30), { filmTitle: 'Gammel' }),
            makeDinner(2, 1, daysAhead(7), {
                filmTitle: 'Fremtidsfilm',
                food: 'Fremtidsmat',
            }),
        ];
        const ratings = [
            makeRating(1, 2, 1, 8, 8),
            makeRating(2, 2, 2, 10, 10), // On the future dinner
        ];
        const facts = buildDinnerInsights(makeInput({ dinners, ratings }));
        expect(facts.some((fact) => fact.detail.includes('Fremtidsfilm'))).toBe(
            false
        );
        // Only 2 scores total (< 10) -> no perfect-ten fact either.
        expect(findByEmoji(facts, '💯')).toBeUndefined();
    });
});

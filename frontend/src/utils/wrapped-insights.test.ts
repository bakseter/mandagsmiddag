import { describe, expect, it } from 'vitest';

import type { Dinner } from '@/api/dinner';
import type { Rating } from '@/api/rating';
import { buildInsights } from '@/utils/wrapped-insights';
import type { InsightInput } from '@/utils/wrapped-insights';
import {
    daysAgo,
    daysAhead,
    makeDinner,
    makePenalty,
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
    penalties: [],
    users: baseUsers(),
    ...overrides,
});

describe('buildInsights — controversial film', () => {
    it('reports the dinner with the biggest film spread when >= 3', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(30), {
                filmTitle: 'Rolig',
                hostUserId: 1,
            }),
            makeDinner(2, 2, daysAgo(23), {
                filmTitle: 'Omstridt',
                hostUserId: 2,
            }),
        ];
        const ratings = [
            makeRating(1, 1, 1, 8, 8),
            makeRating(2, 2, 1, 8, 8),
            makeRating(3, 1, 2, 10, 8),
            makeRating(4, 2, 2, 3, 8),
        ];
        const facts = buildInsights(makeInput({ dinners, ratings }));
        const controversial = facts.find((fact) => fact.startsWith('🤯'));
        expect(controversial).toContain('Omstridt');
        expect(controversial).toContain('7 poeng');
        expect(controversial).toContain('Bob'); // Host name
    });

    it('stays silent when the biggest spread is below 3', () => {
        const dinners = [makeDinner(1, 1, daysAgo(30), { filmTitle: 'Film' })];
        const ratings = [
            makeRating(1, 1, 1, 8, 8),
            makeRating(2, 2, 1, 6, 8), // Spread 2
        ];
        const facts = buildInsights(makeInput({ dinners, ratings }));
        expect(facts.some((fact) => fact.startsWith('🤯'))).toBe(false);
    });
});

describe('buildInsights — film vs food gap', () => {
    it('reports the biggest gap with direction, film wins when positive', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(30), { hostUserId: 1 }),
            makeDinner(2, 2, daysAgo(23), { hostUserId: 2 }),
        ];
        const ratings = [
            makeRating(1, 1, 1, 10, 4), // Film 10 vs food 4 -> gap +6
            makeRating(2, 2, 1, 9, 5),
            makeRating(3, 1, 2, 7, 8), // Film 7 vs food 8 -> gap -1
            makeRating(4, 2, 2, 8, 7),
        ];
        const facts = buildInsights(makeInput({ dinners, ratings }));
        const gap = facts.find((fact) => fact.startsWith('⚖️'));
        expect(gap).toContain('filmen slo maten');
        expect(gap).toContain('5 poeng'); // avgFilm 9.5 - avgFood 4.5 = 5.0
        expect(gap).toContain('Alice');
    });

    it('reports food winning when the gap is negative', () => {
        const dinners = [makeDinner(1, 2, daysAgo(30), { hostUserId: 2 })];
        const ratings = [makeRating(1, 1, 1, 4, 10), makeRating(2, 2, 1, 5, 9)];
        const facts = buildInsights(makeInput({ dinners, ratings }));
        const gap = facts.find((fact) => fact.startsWith('⚖️'));
        expect(gap).toContain('maten slo filmen');
        expect(gap).toContain('Bob');
    });

    it('stays silent when no dinner has both film and food scores', () => {
        const dinners = [makeDinner(1, 1, daysAgo(30))];
        const ratings = [makeRating(1, 1, 1, 9, null)];
        const facts = buildInsights(makeInput({ dinners, ratings }));
        expect(facts.some((fact) => fact.startsWith('⚖️'))).toBe(false);
    });
});

describe('buildInsights — season drift', () => {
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

    it('reports rising scores in the second half', () => {
        const { dinners, ratings } = sixDinners([
            [6, 5],
            [7, 6],
            [6, 6],
            [8, 9],
            [9, 8],
            [10, 9],
        ]);
        const facts = buildInsights(makeInput({ dinners, ratings }));
        const drift = facts.find(
            (fact) =>
                fact.startsWith('📈') ||
                fact.startsWith('📉') ||
                fact.startsWith('🎭')
        );
        // Early: (6+5+7+6+6+6)/6 = 6.0 ; late: (8+9+9+8+10+9)/6 = 8.8 -> +2.8
        expect(drift).toContain('📈');
        expect(drift).toContain('2.8 poeng høyere');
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
        const facts = buildInsights(makeInput({ dinners, ratings }));
        const drift = facts.find(
            (fact) =>
                fact.startsWith('📈') ||
                fact.startsWith('📉') ||
                fact.startsWith('🎭')
        );
        // Early: 53/6=8.8 ; late: 35/6=5.8 -> diff -3.0
        expect(drift).toContain('📉');
        expect(drift).toContain('3 poeng lavere');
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
        const facts = buildInsights(makeInput({ dinners, ratings }));
        const drift = facts.find(
            (fact) =>
                fact.startsWith('📈') ||
                fact.startsWith('📉') ||
                fact.startsWith('🎭')
        );
        expect(drift).toContain('🎭');
        expect(drift).toContain('ingen sesongdrift');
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
        const facts = buildInsights(makeInput({ dinners, ratings }));
        expect(
            facts.some(
                (fact) =>
                    fact.startsWith('📈') ||
                    fact.startsWith('📉') ||
                    fact.startsWith('🎭')
            )
        ).toBe(false);
    });
});

describe('buildInsights — perfect 10 share', () => {
    it('reports percentage of perfect tens when there are >= 10 scores', () => {
        const dinners = Array.from({ length: 5 }, (_, index) =>
            makeDinner(index + 1, 1, daysAgo(50 - index * 7))
        );
        // 5 film + 5 food per dinner = 10 per dinner... use 2 ratings per dinner
        // With films [10, x] and foods [10, x] -> 2 tens of 4 scores per dinner.
        const ratings = dinners.flatMap((dinner) => [
            makeRating(dinner.id * 10 + 1, 2, dinner.id, 10, 10),
            makeRating(dinner.id * 10 + 2, 1, dinner.id, 6, 5),
        ]);
        const facts = buildInsights(makeInput({ dinners, ratings }));
        const tens = facts.find((fact) => fact.startsWith('💯'));
        // 10 tens out of 20 scores = 50%
        expect(tens).toContain('10 av 20 ratings (50%)');
    });

    it('stays silent when fewer than 10 scores exist', () => {
        const dinners = [makeDinner(1, 1, daysAgo(30))];
        const ratings = [
            makeRating(1, 1, 1, 10, 10),
            makeRating(2, 2, 1, 10, null),
        ];
        const facts = buildInsights(makeInput({ dinners, ratings }));
        expect(facts.some((fact) => fact.startsWith('💯'))).toBe(false);
    });

    it('stays silent when there are no tens at all', () => {
        const dinners = Array.from({ length: 5 }, (_, index) =>
            makeDinner(index + 1, 1, daysAgo(50 - index * 7))
        );
        const ratings = dinners.flatMap((dinner) => [
            makeRating(dinner.id * 10 + 1, 2, dinner.id, 9, 9),
            makeRating(dinner.id * 10 + 2, 1, dinner.id, 8, 8),
        ]);
        const facts = buildInsights(makeInput({ dinners, ratings }));
        expect(facts.some((fact) => fact.startsWith('💯'))).toBe(false);
    });
});

describe('buildInsights — rewatch', () => {
    it('detects a repeated film title case-insensitively, keeps title secret', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(40), { filmTitle: 'Sharknado' }),
            makeDinner(2, 2, daysAgo(33), { filmTitle: 'Filmet' }),
            makeDinner(3, 1, daysAgo(26), { filmTitle: 'SHARKNADO' }),
        ];
        const facts = buildInsights(makeInput({ dinners }));
        const rewatch = facts.find((fact) => fact.startsWith('🔁'));
        expect(rewatch).toContain('2 ganger');
        expect(rewatch).not.toContain('Sharknado');
        expect(rewatch).toContain('sier vi ikke');
    });

    it('ignores future dinners and dinners without a title', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(40), { filmTitle: 'Film' }),
            makeDinner(2, 1, daysAhead(7), { filmTitle: 'Film' }),
            makeDinner(3, 1, daysAgo(20)),
        ];
        const facts = buildInsights(makeInput({ dinners }));
        expect(facts.some((fact) => fact.startsWith('🔁'))).toBe(false);
    });
});

describe('buildInsights — personal bias', () => {
    it('reports film bias for non-admins', () => {
        const dinners = [
            makeDinner(1, 2, daysAgo(30)),
            makeDinner(2, 2, daysAgo(23)),
        ];
        const ratings = [makeRating(1, 1, 1, 9, 6), makeRating(2, 1, 2, 8, 5)];
        const facts = buildInsights(
            makeInput({ isAdmin: false, currentUserId: 1, dinners, ratings })
        );
        const bias = facts.find(
            (fact) => fact.startsWith('🎬🍽️') || fact.startsWith('🍽️🎬')
        );
        expect(bias).toContain('🎬🍽️');
        expect(bias).toContain('3 poeng høyere enn mat'); // 8.5 - 5.5 = 3.0
    });

    it('reports food bias when food scores are higher', () => {
        const dinners = [makeDinner(1, 2, daysAgo(30))];
        const ratings = [makeRating(1, 1, 1, 5, 9)];
        const facts = buildInsights(
            makeInput({ isAdmin: false, currentUserId: 1, dinners, ratings })
        );
        const bias = facts.find(
            (fact) => fact.startsWith('🎬🍽️') || fact.startsWith('🍽️🎬')
        );
        expect(bias).toContain('🍽️🎬');
        expect(bias).toContain('4 poeng høyere enn film');
    });

    it('is suppressed for admins and when the diff is below 0.5', () => {
        const dinners = [makeDinner(1, 2, daysAgo(30))];
        const ratings = [makeRating(1, 1, 1, 8, 8)];
        const adminFacts = buildInsights(
            makeInput({ isAdmin: true, dinners, ratings })
        );
        expect(
            adminFacts.some(
                (fact) => fact.startsWith('🎬🍽️') || fact.startsWith('🍽️🎬')
            )
        ).toBe(false);
        const closeFacts = buildInsights(
            makeInput({ isAdmin: false, currentUserId: 1, dinners, ratings })
        );
        expect(
            closeFacts.some(
                (fact) => fact.startsWith('🎬🍽️') || fact.startsWith('🍽️🎬')
            )
        ).toBe(false);
    });
});

describe('buildInsights — penalties', () => {
    it('reports the biggest penalty by absolute points with reason', () => {
        const users = [makeUser(1, 'Alice'), makeUser(2, 'Bob')];
        const penalties = [
            makePenalty(1, 1, 3, 'Liten bonus'),
            makePenalty(2, 2, -7, 'Møtte for sent'),
        ];
        const facts = buildInsights(makeInput({ users, penalties }));
        const fact = facts.find(
            (item) => item.startsWith('🎁') || item.startsWith('😬')
        );
        expect(fact).toContain('😬');
        expect(fact).toContain('Bob');
        expect(fact).toContain('-7 poeng');
        expect(fact).toContain('Møtte for sent');
    });

    it('uses + prefix for positive penalties', () => {
        const penalties = [makePenalty(1, 1, 5, 'Vant')];
        const facts = buildInsights(makeInput({ penalties }));
        const fact = facts.find(
            (item) => item.startsWith('🎁') || item.startsWith('😬')
        );
        expect(fact).toContain('🎁');
        expect(fact).toContain('+5 poeng');
    });
});

describe('buildInsights — weekday check', () => {
    it('reports when all past dinners were on Mondays', () => {
        const dinners = [
            makeDinner(1, 1, recentWeekday(1, 3)),
            makeDinner(2, 1, recentWeekday(1, 2)),
            makeDinner(3, 1, recentWeekday(1, 1)),
        ];
        const facts = buildInsights(makeInput({ dinners }));
        const weekday = facts.find((fact) => fact.startsWith('🗓️'));
        expect(weekday).toContain('Alle 3 middager har vært på mandag');
        expect(weekday).toContain('2 uker på rad');
    });

    it('names the off-days when some dinners were not on Monday', () => {
        const dinners = [
            makeDinner(1, 1, recentWeekday(1, 3)),
            makeDinner(2, 1, recentWeekday(2, 2)), // Tuesday
            makeDinner(3, 1, recentWeekday(1, 1)),
        ];
        const facts = buildInsights(makeInput({ dinners }));
        const weekday = facts.find((fact) => fact.startsWith('🗓️'));
        expect(weekday).toContain('1 av middagene');
        expect(weekday).toContain('tirsdag');
    });

    it('needs at least 3 past dinners', () => {
        const dinners = [makeDinner(1, 1, recentWeekday(1, 1))];
        const facts = buildInsights(makeInput({ dinners }));
        expect(facts.some((fact) => fact.startsWith('🗓️'))).toBe(false);
    });
});

describe('buildInsights — longest gap', () => {
    it('reports the longest gap between consecutive dinners when > 7 days', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(30)),
            makeDinner(2, 1, daysAgo(16)), // Gap of 14 days
            makeDinner(3, 1, daysAgo(9)), // Gap of 7
        ];
        const facts = buildInsights(makeInput({ dinners }));
        const gap = facts.find((fact) => fact.startsWith('⏳'));
        expect(gap).toContain('14 dager');
    });

    it('stays silent for weekly cadence', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(21)),
            makeDinner(2, 1, daysAgo(14)),
            makeDinner(3, 1, daysAgo(7)),
        ];
        const facts = buildInsights(makeInput({ dinners }));
        expect(facts.some((fact) => fact.startsWith('⏳'))).toBe(false);
    });
});

describe('buildInsights — future dinners are excluded everywhere', () => {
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
        const facts = buildInsights(makeInput({ dinners, ratings }));
        expect(facts.some((fact) => fact.includes('Fremtidsfilm'))).toBe(false);
        // Only 2 scores total (< 10) -> no perfect-ten fact either.
        expect(facts.some((fact) => fact.startsWith('💯'))).toBe(false);
    });
});

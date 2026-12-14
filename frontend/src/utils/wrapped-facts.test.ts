import { describe, expect, it } from 'vitest';

import type { WrappedStats } from '@/utils/wrapped';
import { buildFunFacts } from '@/utils/wrapped-facts';
import {
    daysAgo,
    makeDinner,
    makePenalty,
    makeUser,
} from '@/utils/test-fixtures';

// A minimal stats object — only the fields the facts module reads.
const makeStats = (
    overrides: Partial<Omit<WrappedStats, 'funFacts'>> = {}
): Omit<WrappedStats, 'funFacts'> => ({
    isPersonal: false,
    userName: 'Alice',
    currentUserId: 1,
    dinnersCount: 3,
    ratingsCount: 6,
    totalPoints: 0,
    leader: null,
    ownRank: null,
    ownScore: null,
    scoreboard: [],
    topDishes: [],
    bottomDishes: [],
    topFilms: [],
    bottomFilms: [],
    combinedRaters: [],
    slowestRaters: [],
    penaltyTotal: 0,
    penaltyCount: 0,
    biggestPenalty: null,
    avgFilmScoreGiven: null,
    avgFoodScoreGiven: null,
    harshestRater: null,
    kindestRater: null,
    ...overrides,
});

const makeInput = (overrides: Record<string, unknown> = {}) => ({
    stats: makeStats(),
    isAdmin: true,
    userName: 'Alice',
    currentUserId: 1,
    dinners: [makeDinner(1, 1, daysAgo(30))],
    ratings: [],
    penalties: [],
    users: [makeUser(1, 'Alice'), makeUser(2, 'Bob'), makeUser(3, 'Carol')],
    ...overrides,
});

describe('buildFunFacts — most-penalized fact', () => {
    it('names who received the most bonus/deduction instances (>= 2)', () => {
        const penalties = [
            makePenalty(1, 2, 3),
            makePenalty(2, 2, -1),
            makePenalty(3, 2, 5),
            makePenalty(4, 3, 2),
        ];
        const facts = buildFunFacts(makeInput({ penalties }));
        const fact = facts.find((item) => item.emoji === '🃏');
        expect(fact?.title).toContain('Flest bonus/trekk mottatt');
        expect(fact?.detail).toContain('Bob');
        expect(fact?.detail).toContain('3 bonus- eller trekkpoeng');
    });

    it('stays silent when nobody has 2+ instances', () => {
        const penalties = [makePenalty(1, 2, 3), makePenalty(2, 3, -2)];
        const facts = buildFunFacts(makeInput({ penalties }));
        expect(facts.some((item) => item.emoji === '🃏')).toBe(false);
    });

    it('ignores penalties for dummy users', () => {
        const users = [
            makeUser(1, 'Alice'),
            { id: 99, name: 'Kino', email: 'kino@example.com', isAdmin: false },
        ];
        const penalties = [
            makePenalty(1, 99, 5),
            makePenalty(2, 99, -5),
            makePenalty(3, 99, 5),
        ];
        const facts = buildFunFacts(makeInput({ users, penalties }));
        expect(facts.some((item) => item.emoji === '🃏')).toBe(false);
    });
});

describe('buildFunFacts — personal penalty facts', () => {
    it('adds a positive personal bonus fact for non-admins', () => {
        const facts = buildFunFacts(
            makeInput({
                isAdmin: false,
                stats: makeStats({ isPersonal: true, penaltyTotal: 7 }),
            })
        );
        const fact = facts.find((item) => item.emoji === '🎁');
        expect(fact?.detail).toContain('7 ekstrapoeng');
    });

    it('adds a negative personal penalty fact for non-admins', () => {
        const facts = buildFunFacts(
            makeInput({
                isAdmin: false,
                stats: makeStats({ isPersonal: true, penaltyTotal: -4 }),
            })
        );
        const fact = facts.find((item) => item.emoji === '😬');
        expect(fact?.detail).toContain('-4 i trekkpoeng');
    });

    it('adds no penalty fact when the total is zero', () => {
        const facts = buildFunFacts(
            makeInput({
                isAdmin: false,
                stats: makeStats({ isPersonal: true, penaltyTotal: 0 }),
            })
        );
        expect(
            facts.some((fact) => fact.emoji === '🎁' || fact.emoji === '😬')
        ).toBe(false);
    });

    it('reports group penalty count and average over ALL penalties for admins', () => {
        // Regression: this used to divide the sum of all penalties by the
        // Admin's own penalty count and display that own count.
        const penalties = [
            makePenalty(1, 1, 10),
            makePenalty(2, 2, -4),
            makePenalty(3, 3, 2),
        ];
        const facts = buildFunFacts(
            makeInput({
                isAdmin: true,
                penalties,
                stats: makeStats({ penaltyCount: 1, penaltyTotal: 10 }),
            })
        );
        const fact = facts.find((item) => item.emoji === '⚖️');
        expect(fact?.detail).toContain('3 bonus/trekk utdelt'); // All 3, not the admin's 1
        expect(fact?.detail).toContain('i snitt 2.7 poeng'); // 8/3 = 2.667 -> 2.7
    });

    it('adds no admin penalty fact when there are no penalties', () => {
        const facts = buildFunFacts(
            makeInput({ isAdmin: true, penalties: [] })
        );
        expect(facts.some((fact) => fact.emoji === '⚖️')).toBe(false);
    });
});

describe('buildFunFacts — structured output', () => {
    it('every fact has emoji, title and detail', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(40), { filmTitle: 'Film' }),
            makeDinner(2, 2, daysAgo(33), { filmTitle: 'Film' }),
            makeDinner(3, 1, daysAgo(26), { filmTitle: 'Film' }),
        ];
        const facts = buildFunFacts(makeInput({ dinners }));
        expect(facts.length).toBeGreaterThan(0);
        for (const fact of facts) {
            expect(fact.emoji.length).toBeGreaterThan(0);
            expect(fact.title.length).toBeGreaterThan(0);
            expect(fact.detail.length).toBeGreaterThan(0);
        }
    });
});

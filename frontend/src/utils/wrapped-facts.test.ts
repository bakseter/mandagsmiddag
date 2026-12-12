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
    dinnersCount: 3,
    ratingsCount: 6,
    totalPoints: 0,
    leader: null,
    ownRank: null,
    ownScore: null,
    topDishes: [],
    bottomDishes: [],
    topFilms: [],
    bottomFilms: [],
    combinedRaters: [],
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
    users: [makeUser(1, 'Alice')],
    ...overrides,
});

describe('buildFunFacts — penalty facts', () => {
    it('adds a positive personal bonus fact for non-admins', () => {
        const facts = buildFunFacts(
            makeInput({
                isAdmin: false,
                stats: makeStats({ isPersonal: true, penaltyTotal: 7 }),
            })
        );
        expect(
            facts.some(
                (fact) =>
                    fact.startsWith('🎁') && fact.includes('7 ekstrapoeng')
            )
        ).toBe(true);
    });

    it('adds a negative personal penalty fact for non-admins', () => {
        const facts = buildFunFacts(
            makeInput({
                isAdmin: false,
                stats: makeStats({ isPersonal: true, penaltyTotal: -4 }),
            })
        );
        expect(
            facts.some(
                (fact) =>
                    fact.startsWith('😬') && fact.includes('-4 i trekkpoeng')
            )
        ).toBe(true);
    });

    it('adds no penalty fact when the total is zero', () => {
        const facts = buildFunFacts(
            makeInput({
                isAdmin: false,
                stats: makeStats({ isPersonal: true, penaltyTotal: 0 }),
            })
        );
        expect(
            facts.some((fact) => fact.startsWith('🎁') || fact.startsWith('😬'))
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
        const fact = facts.find((item) => item.startsWith('⚖️'));
        expect(fact).toContain('3 bonus/trekk utdelt'); // All 3, not the admin's 1
        expect(fact).toContain('i snitt 2.7 poeng'); // 8/3 = 2.667 -> 2.7
    });

    it('adds no admin penalty fact when there are no penalties', () => {
        const facts = buildFunFacts(
            makeInput({ isAdmin: true, penalties: [] })
        );
        expect(facts.some((fact) => fact.startsWith('⚖️'))).toBe(false);
    });
});

describe('buildFunFacts — insight pass-through', () => {
    it('includes insights computed from the raw data', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(40), { filmTitle: 'Film' }),
            makeDinner(2, 2, daysAgo(33), { filmTitle: 'Film' }), // Rewatch
            makeDinner(3, 1, daysAgo(26), { filmTitle: 'Film' }),
        ];
        const facts = buildFunFacts(makeInput({ dinners }));
        expect(facts.some((fact) => fact.startsWith('🔁'))).toBe(true);
    });
});

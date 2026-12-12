import { describe, expect, it } from 'vitest';

import type { Dinner } from '@/api/dinner';
import type { Penalty } from '@/api/penalty';
import type { Rating } from '@/api/rating';
import type { Score } from '@/api/score';
import type { User } from '@/api/user';
import {
    daysAgo,
    daysAhead,
    makeDinner,
    makeDummyUser,
    makePenalty,
    makeRating,
    makeScore,
    makeUser,
} from '@/utils/test-fixtures';
import { computeWrapped } from '@/utils/wrapped';

// Shared fixture:
// - 6 past dinners (d7 is in the future) hosted by Alice/Bob/Carol.
// - 13 ratings on past dinners + 1 rating on the future dinner (must be
//   Excluded everywhere) + 1 rating from the dummy user Kino (counts toward
//   Group averages but Kino never appears as a rater).
const buildFixture = () => {
    const users: User[] = [
        makeUser(1, 'Alice', { isAdmin: true }),
        makeUser(2, 'Bob'),
        makeUser(3, 'Carol'),
        makeDummyUser(99),
    ];

    const dinners: Dinner[] = [
        makeDinner(1, 1, daysAgo(40), {
            food: 'Pasta',
            filmTitle: 'Film A',
            filmImdbUrl: 'http://imdb/tt1',
        }),
        makeDinner(2, 2, daysAgo(33), { food: 'Taco' }),
        makeDinner(3, 2, daysAgo(26), { food: 'Fisk', filmTitle: 'Film B' }),
        makeDinner(4, 3, daysAgo(19), { food: 'Suppe', filmTitle: 'Film A' }),
        makeDinner(5, 1, daysAgo(12), { food: 'Pizza', filmTitle: 'Film C' }),
        makeDinner(6, 2, daysAgo(5), { filmTitle: 'Film D' }),
        makeDinner(7, 1, daysAhead(7), {
            food: 'Fremtid',
            filmTitle: 'Film F',
        }),
    ];

    const ratings: Rating[] = [
        makeRating(1, 2, 1, 8, 9),
        makeRating(2, 3, 1, 10, 7),
        makeRating(3, 99, 1, 5, 5), // Dummy user
        makeRating(4, 1, 2, 6, null), // Host rated food=null
        makeRating(5, 3, 2, 7, 8),
        makeRating(6, 1, 3, 9, 9),
        makeRating(7, 2, 3, 4, 4),
        makeRating(8, 2, 4, 9, 10),
        makeRating(9, 1, 4, 8, 8),
        makeRating(10, 2, 5, 10, 10),
        makeRating(11, 3, 5, 10, 10),
        makeRating(12, 1, 6, 3, null),
        makeRating(13, 2, 6, 3, null),
        makeRating(14, 1, 7, 10, 10), // Future dinner — excluded
    ];

    const penalties: Penalty[] = [
        makePenalty(1, 1, 3, 'Bra jobb'),
        makePenalty(2, 1, -1, 'Sen ankomst'),
        makePenalty(3, 2, 10, 'Vinn påskemiddag'),
    ];

    const scores: Score[] = [
        makeScore(2, 'Bob', 20),
        makeScore(1, 'Alice', 15),
        makeScore(3, 'Carol', 10),
    ];

    return { users, dinners, ratings, penalties, scores };
};

const computeAdmin = () => {
    const fixture = buildFixture();

    return computeWrapped({
        currentUser: fixture.users[0]!,
        isAdmin: true,
        dinners: fixture.dinners,
        ratings: fixture.ratings,
        penalties: fixture.penalties,
        users: fixture.users,
        scores: fixture.scores,
        ownScore: fixture.scores[1]!,
    });
};

describe('computeWrapped — admin (group) scope', () => {
    it('counts only past dinners and ratings on past dinners', () => {
        const stats = computeAdmin();
        expect(stats.isPersonal).toBe(false);
        expect(stats.dinnersCount).toBe(6); // Future dinner d7 excluded
        expect(stats.ratingsCount).toBe(13); // Rating on d7 excluded
    });

    it('ranks dishes by average food score only, nulls excluded, capped at 5', () => {
        const stats = computeAdmin();
        expect(stats.topDishes.map((dish) => dish.dish)).toEqual([
            'Pizza', // 10.0
            'Suppe', // 9.0
            'Taco', // 8.0 (host's null food score excluded)
            'Pasta', // (9+7+5)/3 = 7.0
            'Fisk', // (9+4)/2 = 6.5
        ]);
        // Dinner 6 has no food scores at all -> not a dish.
        expect(stats.topDishes).toHaveLength(5);
        expect(stats.topDishes[0]).toMatchObject({
            avgFood: 10,
            ratingsCount: 2,
            hostName: 'Alice',
        });
        expect(stats.bottomDishes.map((dish) => dish.dish)).toEqual([
            'Fisk',
            'Pasta',
            'Taco',
            'Suppe',
            'Pizza',
        ]);
    });

    it('ranks films by average film score and merges rewatches by title', () => {
        const stats = computeAdmin();
        // Film A seen twice: (8+10+5+9+8)/5 = 8.0 across both dinners.
        const filmA = stats.topFilms.find((film) => film.title === 'Film A');
        expect(filmA).toMatchObject({
            avgScore: 8,
            ratingsCount: 5,
            imdbUrl: 'http://imdb/tt1',
        });
        expect(stats.topFilms.map((film) => film.title)).toEqual([
            'Film C', // 10.0
            'Film A', // 8.0
            'Film B', // 6.5
            'Film D', // 3.0
        ]);
        // Future film excluded, dinner without filmTitle excluded.
        expect(stats.topFilms.some((film) => film.title === 'Film F')).toBe(
            false
        );
        expect(stats.bottomFilms.map((film) => film.title)).toEqual([
            'Film D',
            'Film B',
            'Film A',
            'Film C',
        ]);
    });

    it('ranks combined raters by RECEIVED ratings on hosted dinners, pooled', () => {
        const stats = computeAdmin();
        expect(stats.combinedRaters.map((rater) => rater.name)).toEqual([
            'Carol',
            'Alice',
            'Bob',
        ]);
        // Carol hosted d4: films [9,8], foods [10,8]
        expect(stats.combinedRaters[0]).toEqual({
            userId: 3,
            name: 'Carol',
            avgCombined: 8.8, // 35/4 = 8.75 -> 8.8
            avgFilm: 8.5,
            avgFood: 9,
            ratingsCount: 2,
        });
        // Alice hosted d1+d5: 5 received ratings; pooled (43+41)/10 = 8.4
        expect(stats.combinedRaters[1]).toMatchObject({
            userId: 1,
            avgCombined: 8.4,
            avgFilm: 8.6,
            avgFood: 8.2,
            ratingsCount: 5,
        });
        // Bob hosted d2+d3+d6: 6 ratings, 3 with food scores
        expect(stats.combinedRaters[2]).toMatchObject({
            userId: 2,
            avgCombined: 5.9, // 53/9 = 5.888 -> 5.9
            avgFilm: 5.3, // 32/6 = 5.333 -> 5.3
            avgFood: 7,
            ratingsCount: 6,
        });
        // Dummy user never appears even though it has ratings.
        expect(
            stats.combinedRaters.some((rater) => rater.name === 'Kino')
        ).toBe(false);
    });

    it('computes standings, own score and penalty stats', () => {
        const stats = computeAdmin();
        expect(stats.leader?.name).toBe('Bob');
        expect(stats.ownRank).toBe(2);
        expect(stats.ownScore?.totalPoints).toBe(15);
        expect(stats.totalPoints).toBe(15);
        // Only the current user's own penalties count.
        expect(stats.penaltyTotal).toBe(2);
        expect(stats.penaltyCount).toBe(2);
        expect(stats.biggestPenalty?.reason).toBe('Bra jobb');
    });

    it('computes given-score averages over all past ratings', () => {
        const stats = computeAdmin();
        expect(stats.avgFilmScoreGiven).toBe(7.1); // 92/13 = 7.077 -> 7.1
        expect(stats.avgFoodScoreGiven).toBe(8.0); // 80/10
    });

    it('finds harshest and kindest rater by film scores given, dummy excluded', () => {
        const stats = computeAdmin();
        // Film avgs given on past dinners: Alice 26/4=6.5, Bob 34/5=6.8,
        // Carol 27/3=9 (Kino excluded).
        expect(stats.harshestRater).toEqual({ name: 'Alice', avg: 6.5 });
        expect(stats.kindestRater).toEqual({ name: 'Carol', avg: 9 });
    });

    it('returns fun facts as structured facts', () => {
        const stats = computeAdmin();
        expect(Array.isArray(stats.funFacts)).toBe(true);
        for (const fact of stats.funFacts) {
            expect(fact.emoji).toBeTruthy();
            expect(fact.title).toBeTruthy();
            expect(fact.detail).toBeTruthy();
        }
    });

    it('ranks slowest raters by avg days between dinner and rating', () => {
        const fixture = buildFixture();
        // Carol rated dinner 1 (40 days ago) 30 days after it happened,
        // Bob rated dinner 1 the day after. Others have no timestamps.
        const ratings: Rating[] = [
            makeRating(1, 2, 1, 8, 9, daysAgo(39)), // 1 day after dinner
            makeRating(2, 3, 1, 10, 7, daysAgo(10)), // 30 days after dinner
            makeRating(3, 1, 2, 6, null), // No timestamp -> excluded
        ];
        const stats = computeWrapped({
            currentUser: fixture.users[0]!,
            isAdmin: true,
            dinners: fixture.dinners,
            ratings,
            penalties: [],
            users: fixture.users,
            scores: [],
            ownScore: null,
        });
        expect(stats.slowestRaters.map((rater) => rater.name)).toEqual([
            'Carol',
            'Bob',
        ]);
        expect(stats.slowestRaters[0]).toMatchObject({
            avgDaysLate: 30,
            ratingsCount: 1,
            timed: true,
        });
        expect(stats.slowestRaters[1]).toMatchObject({
            avgDaysLate: 1,
            ratingsCount: 1,
            timed: true,
        });
        // Alice has no timestamped ratings -> excluded.
        expect(
            stats.slowestRaters.some((rater) => rater.name === 'Alice')
        ).toBe(false);
    });

    it('falls back to received-ratings ranking (timed: false) when no rating has a timestamp', () => {
        const fixture = buildFixture();
        // No createdAt anywhere — the slide must still show real data.
        const ratings: Rating[] = [
            makeRating(1, 2, 1, 8, 9),
            makeRating(2, 3, 1, 10, 7),
            makeRating(3, 2, 2, 6, 8),
        ];
        const stats = computeWrapped({
            currentUser: fixture.users[0]!,
            isAdmin: true,
            dinners: fixture.dinners,
            ratings,
            penalties: [],
            users: fixture.users,
            scores: [],
            ownScore: null,
        });
        expect(stats.slowestRaters.length).toBeGreaterThan(0);
        // Fallback ranks by received ratings: Alice hosted dinner 1, which
        // Got two ratings (avg (8+9+10+7)/4 = 8.5) — she tops the list.
        expect(stats.slowestRaters[0]).toMatchObject({
            name: 'Alice',
            timed: false,
        });
        expect(stats.slowestRaters.every((rater) => !rater.timed)).toBe(true);
    });

    it('scopes slowest raters to the current user in personal mode', () => {
        const fixture = buildFixture();
        const bob = fixture.users[1]!;
        const ratings: Rating[] = [
            makeRating(1, 2, 1, 8, 9, daysAgo(35)), // 5 days late
            makeRating(2, 3, 1, 10, 7, daysAgo(10)), // 30 days late
        ];
        const stats = computeWrapped({
            currentUser: bob,
            isAdmin: false,
            dinners: fixture.dinners,
            ratings,
            penalties: [],
            users: fixture.users,
            scores: [],
            ownScore: null,
        });
        expect(stats.slowestRaters).toHaveLength(1);
        expect(stats.slowestRaters[0]?.name).toBe('Bob');
        expect(stats.slowestRaters[0]?.avgDaysLate).toBe(5);
        expect(stats.slowestRaters[0]?.timed).toBe(true);
    });
});

describe('computeWrapped — personal scope', () => {
    it('scopes ratings and raters to the current user, dinners stay group-wide', () => {
        const fixture = buildFixture();
        const bob = fixture.users[1]!;
        const stats = computeWrapped({
            currentUser: bob,
            isAdmin: false,
            dinners: fixture.dinners,
            ratings: fixture.ratings,
            penalties: fixture.penalties,
            users: fixture.users,
            scores: [], // Non-admins never fetch the group scores
            ownScore: makeScore(2, 'Bob', 20),
        });

        expect(stats.isPersonal).toBe(true);
        expect(stats.dinnersCount).toBe(6); // Group-level fact in both scopes
        expect(stats.ratingsCount).toBe(5); // Only Bob's own past ratings
        expect(stats.avgFilmScoreGiven).toBe(6.8); // 34/5
        expect(stats.avgFoodScoreGiven).toBe(8.3); // Bob's food scores: 9 (d1), 4 (d3), 10 (d4), 10 (d5); d6 is null -> 33/4 = 8.25 -> 8.3
        expect(stats.combinedRaters).toHaveLength(1);
        expect(stats.combinedRaters[0]?.userId).toBe(2);
        expect(stats.combinedRaters[0]?.avgCombined).toBe(5.9);
        // No group scores -> no leader/rank, but own score is shown.
        expect(stats.leader).toBeNull();
        expect(stats.ownRank).toBeNull();
        expect(stats.totalPoints).toBe(20);
        // Penalties still personal.
        expect(stats.penaltyTotal).toBe(10);
        expect(stats.penaltyCount).toBe(1);
    });
});

describe('computeWrapped — edge cases', () => {
    const empty = () => {
        const alice = makeUser(1, 'Alice', { isAdmin: true });

        return computeWrapped({
            currentUser: alice,
            isAdmin: true,
            dinners: [],
            ratings: [],
            penalties: [],
            users: [alice],
            scores: [],
            ownScore: null,
        });
    };

    it('handles completely empty data without crashing', () => {
        const stats = empty();
        expect(stats.dinnersCount).toBe(0);
        expect(stats.ratingsCount).toBe(0);
        expect(stats.topDishes).toEqual([]);
        expect(stats.bottomDishes).toEqual([]);
        expect(stats.topFilms).toEqual([]);
        expect(stats.bottomFilms).toEqual([]);
        expect(stats.combinedRaters).toEqual([]);
        expect(stats.leader).toBeNull();
        expect(stats.ownRank).toBeNull();
        expect(stats.ownScore).toBeNull();
        expect(stats.totalPoints).toBe(0);
        expect(stats.penaltyTotal).toBe(0);
        expect(stats.penaltyCount).toBe(0);
        expect(stats.biggestPenalty).toBeNull();
        expect(stats.avgFilmScoreGiven).toBeNull();
        expect(stats.avgFoodScoreGiven).toBeNull();
        expect(stats.harshestRater).toBeNull();
        expect(stats.kindestRater).toBeNull();
        expect(stats.funFacts).toEqual([]);
    });

    it('caps top/bottom lists at 5 even with more dishes', () => {
        const alice = makeUser(1, 'Alice');
        const dinners: Dinner[] = Array.from({ length: 7 }, (_, index) =>
            makeDinner(index + 1, 1, daysAgo(50 - index * 7), {
                food: `Rett ${String(index)}`,
            })
        );
        const ratings: Rating[] = dinners.flatMap((dinner, index) => [
            makeRating(index * 2 + 1, 1, dinner.id, 5, index + 1),
        ]);

        const stats = computeWrapped({
            currentUser: alice,
            isAdmin: true,
            dinners,
            ratings,
            penalties: [],
            users: [alice],
            scores: [],
            ownScore: null,
        });

        expect(stats.topDishes).toHaveLength(5);
        expect(stats.topDishes[0]?.avgFood).toBe(7); // Highest score 7
        expect(stats.bottomDishes).toHaveLength(5);
        expect(stats.bottomDishes[0]?.avgFood).toBe(1);
    });

    it('rounds averages to one decimal', () => {
        const alice = makeUser(1, 'Alice');
        const dinners = [makeDinner(1, 1, daysAgo(10), { food: 'Rett' })];
        const ratings = [
            makeRating(1, 1, 1, 7, 1),
            makeRating(2, 1, 1, 8, 2),
            makeRating(3, 1, 1, 7, 2),
        ];
        const stats = computeWrapped({
            currentUser: alice,
            isAdmin: true,
            dinners,
            ratings,
            penalties: [],
            users: [alice],
            scores: [],
            ownScore: null,
        });
        expect(stats.topDishes[0]?.avgFood).toBe(1.7); // 5/3 = 1.667 -> 1.7
        expect(stats.avgFilmScoreGiven).toBe(7.3); // 22/3 = 7.333 -> 7.3
    });

    it('falls back to "Ukjent rett" and "Ukjent" for missing food/host', () => {
        const alice = makeUser(1, 'Alice');
        const dinners = [makeDinner(1, 999, daysAgo(10))]; // Unknown host, no food
        const ratings = [makeRating(1, 1, 1, 8, 6)];
        const stats = computeWrapped({
            currentUser: alice,
            isAdmin: true,
            dinners,
            ratings,
            penalties: [],
            users: [alice],
            scores: [],
            ownScore: null,
        });
        expect(stats.topDishes[0]?.dish).toBe('Ukjent rett');
        expect(stats.topDishes[0]?.hostName).toBe('Ukjent');
    });

    it('excludes users with no received ratings from combined raters', () => {
        const alice = makeUser(1, 'Alice');
        const bob = makeUser(2, 'Bob');
        const dinners = [makeDinner(1, 1, daysAgo(10), { food: 'Rett' })];
        const ratings = [makeRating(1, 2, 1, 8, 9)]; // Only Bob rated Alice's dinner
        const stats = computeWrapped({
            currentUser: alice,
            isAdmin: true,
            dinners,
            ratings,
            penalties: [],
            users: [alice, bob],
            scores: [],
            ownScore: null,
        });
        // Bob never hosted -> no received ratings -> excluded.
        expect(stats.combinedRaters.map((rater) => rater.name)).toEqual([
            'Alice',
        ]);
    });
});

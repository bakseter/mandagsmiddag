import { describe, expect, it } from 'vitest';

import { computeScoreTrend } from '@/utils/wrapped-charts';
import {
    daysAgo,
    daysAhead,
    makeDinner,
    makeRating,
} from '@/utils/test-fixtures';

describe('computeScoreTrend', () => {
    it('computes per-dinner film/food averages in chronological order', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(30)),
            makeDinner(2, 1, daysAgo(20)),
            makeDinner(3, 1, daysAgo(10)),
        ];
        const ratings = [
            makeRating(1, 2, 1, 8, 6),
            makeRating(2, 2, 1, 10, 8),
            makeRating(3, 2, 2, 5, null), // No food score
            makeRating(4, 2, 3, 7, 7),
            makeRating(5, 2, 3, 9, 9),
        ];

        const trend = computeScoreTrend({ dinners, ratings });

        expect(trend).toHaveLength(3);
        expect(trend[0]?.film).toBe(9); // (8+10)/2
        expect(trend[0]?.food).toBe(7); // (6+8)/2
        expect(trend[1]?.film).toBe(5);
        expect(trend[1]?.food).toBeNull(); // Only null food score
        expect(trend[2]?.film).toBe(8); // (7+9)/2
        expect(trend[2]?.food).toBe(8);
        // Dates ascending
        expect(trend[0]?.date <= trend[1]!.date).toBe(true);
        expect(trend[1]!.date <= trend[2]!.date).toBe(true);
        // Norwegian short label, e.g. "5. des"
        expect(trend[0]?.label).toMatch(/\d+\. [a-zæøå]+/u);
    });

    it('excludes future dinners and dinners without ratings get nulls', () => {
        const dinners = [
            makeDinner(1, 1, daysAgo(30)),
            makeDinner(2, 1, daysAhead(5)), // Future
            makeDinner(3, 1, daysAgo(10)), // No ratings
        ];
        const ratings = [makeRating(1, 2, 1, 8, 9)];

        const trend = computeScoreTrend({ dinners, ratings });

        expect(trend).toHaveLength(2); // Future dinner gone
        expect(trend[0]?.date).toBe(dinners[0]!.date);
        expect(trend[1]?.film).toBeNull();
        expect(trend[1]?.food).toBeNull();
    });

    it('rounds averages to one decimal', () => {
        const dinners = [makeDinner(1, 1, daysAgo(30))];
        const ratings = [
            makeRating(1, 2, 1, 7, 7),
            makeRating(2, 2, 1, 8, 8),
            makeRating(3, 2, 1, 7, 8),
        ];
        const trend = computeScoreTrend({ dinners, ratings });
        expect(trend[0]?.film).toBe(7.3); // 22/3 = 7.333 -> 7.3
        expect(trend[0]?.food).toBe(7.7); // 23/3 = 7.667 -> 7.7
    });

    it('returns an empty array when there are no past dinners', () => {
        const trend = computeScoreTrend({
            dinners: [makeDinner(1, 1, daysAhead(5))],
            ratings: [],
        });
        expect(trend).toEqual([]);
    });
});

import type { Dinner } from '@/api/dinner';
import type { Penalty } from '@/api/penalty';
import type { Rating } from '@/api/rating';
import type { Score } from '@/api/score';
import type { User } from '@/api/user';

export const makeUser = (
    id: number,
    name: string,
    options: { email?: string; isAdmin?: boolean } = {}
): User => ({
    id,
    name,
    email: options.email ?? `${name.toLowerCase()}@acme.com`,
    isAdmin: options.isAdmin ?? false,
});

// Dummy users are placeholders identified by the example.com domain
// (Same convention as the backend's isDummyUser).
export const makeDummyUser = (id: number, name = 'Kino'): User => ({
    id,
    name,
    email: `${name.toLowerCase()}@example.com`,
    isAdmin: false,
});

export const daysAgo = (days: number): string =>
    new Date(Date.now() - days * 86400000).toISOString();

export const daysAhead = (days: number): string =>
    new Date(Date.now() + days * 86400000).toISOString();

// The most recent occurrence of the given weekday (0 = Sunday) that lies
// Strictly in the past — keeps weekday-dependent tests deterministic.
export const recentWeekday = (weekday: number, weeksAgo = 1): string => {
    const date = new Date(Date.now() - weeksAgo * 7 * 86400000);

    while (date.getDay() !== weekday) {
        date.setDate(date.getDate() - 1);
    }

    return date.toISOString();
};

// A fixed local date (noon, so the ISO string never shifts to another day).
export const localDate = (year: number, month: number, day: number): string =>
    new Date(year, month, day, 12).toISOString();

export const makeDinner = (
    id: number,
    hostUserId: number,
    date: string,
    extra: Partial<Dinner> = {}
): Dinner => ({ id, hostUserId, date, ...extra });

export const makeRating = (
    id: number,
    userId: number,
    dinnerId: number,
    filmScore: number,
    dinnerScore: number | null,
    createdAt?: string
): Rating => ({ id, userId, dinnerId, filmScore, dinnerScore, createdAt });

export const makePenalty = (
    id: number,
    userId: number,
    points: number,
    reason = 'Testårsak'
): Penalty => ({
    id,
    userId,
    points,
    reason,
    assignedBy: 'admin',
    assignedAt: daysAgo(1),
});

export const makeScore = (
    userId: number,
    name: string,
    totalPoints: number
): Score => ({
    userId,
    name,
    email: `${name.toLowerCase()}@acme.com`,
    filmPoints: totalPoints,
    foodPoints: 0,
    penaltyPoints: 0,
    totalPoints,
    dinnersAttended: 0,
});

import { differenceInCalendarWeeks, isPast } from 'date-fns';

import type { Dinner } from '@/api/dinner';

export const attendanceStreak = (dinners: Dinner[], userId: number): number => {
    const attended = dinners
        .toSorted(
            (first, second) =>
                new Date(second.date).getTime() - new Date(first.date).getTime()
        )
        .filter(
            (dinner) =>
                isPast(new Date(dinner.date)) &&
                (dinner.participantIds ?? []).includes(userId)
        );

    let streak = 0;
    let expectedWeek: number | null = null;

    for (const dinner of attended) {
        const week = differenceInCalendarWeeks(
            new Date(),
            new Date(dinner.date)
        );

        if (expectedWeek === null) {
            // Most recent attended dinner must be within the last 2 weeks
            // To count as an active streak.
            if (week > 1) {
                break;
            }

            streak = 1;
            expectedWeek = week + 1;
        } else if (week === expectedWeek) {
            streak += 1;
            expectedWeek += 1;
        } else {
            break;
        }
    }

    return streak;
};

// Counts how many consecutive weeks have had at least one dinner,
// Anchored at the most recent week with a dinner. A dinner this week may
// Not have happened yet (today is Monday), so the anchor is the most
// Recent week in the set, not necessarily week 0.
export const groupConsecutiveWeeks = (dinners: Dinner[]): number => {
    const weeks = [
        ...new Set(
            dinners
                .filter((dinner) => isPast(new Date(dinner.date)))
                .map((dinner) =>
                    differenceInCalendarWeeks(new Date(), new Date(dinner.date))
                )
        ),
    ].sort((first, second) => first - second);

    if (weeks.length === 0) {
        return 0;
    }

    const [anchor] = weeks;
    let streak = 0;
    let expected = anchor;

    for (;;) {
        if (!weeks.includes(expected)) {
            break;
        }

        streak += 1;
        expected += 1;
    }

    return streak;
};

import type { Dinner } from '@/api/dinner';
import type { Penalty } from '@/api/penalty';
import type { Rating } from '@/api/rating';
import type { User } from '@/api/user';
import type { WrappedStats } from '@/utils/wrapped';
import {
    buildDinnerInsights,
    type WrappedFact,
} from '@/utils/wrapped-insights';

// Counts bonus/deduction instances per user, dummy users excluded.
const countPenaltyInstances = (
    penalties: Penalty[],
    users: User[]
): { name: string; count: number }[] => {
    const instances = new Map<number, { name: string; count: number }>();

    for (const penalty of penalties) {
        const user = users.find((candidate) => candidate.id === penalty.userId);
        const known = user && !user.email.endsWith('@example.com');

        if (!known) {
            // Skip unknown and dummy users
        } else if (instances.has(penalty.userId)) {
            const existing = instances.get(penalty.userId);

            if (existing) {
                existing.count += 1;
            }
        } else {
            instances.set(penalty.userId, { name: user.name, count: 1 });
        }
    }

    return [...instances.values()];
};

interface FactInput {
    stats: Omit<WrappedStats, 'funFacts'>;
    isAdmin: boolean;
    userName: string;
    currentUserId: number;
    dinners: Dinner[];
    ratings: Rating[];
    penalties: Penalty[];
    users: User[];
}

// The personal penalty total is not shown anywhere else.
const personalPenaltyFacts = (
    stats: Omit<WrappedStats, 'funFacts'>,
    isAdmin: boolean,
    penalties: Penalty[]
): WrappedFact[] => {
    if (!isAdmin && stats.penaltyTotal > 0) {
        return [
            {
                emoji: '🎁',
                title: 'Dine bonuspoeng',
                detail: `Du fikk ${String(stats.penaltyTotal)} ekstrapoeng i bonus totalt i år.`,
            },
        ];
    }

    if (!isAdmin && stats.penaltyTotal < 0) {
        return [
            {
                emoji: '😬',
                title: 'Dine trekkpoeng',
                detail: `Du fikk ${String(stats.penaltyTotal)} i trekkpoeng totalt — skjerp deg!`,
            },
        ];
    }

    if (isAdmin && penalties.length > 0) {
        const totalPenaltyPoints = penalties.reduce(
            (sum, penalty) => sum + penalty.points,
            0
        );
        const avgPenalty =
            Math.round((totalPenaltyPoints / penalties.length) * 10) / 10;

        return [
            {
                emoji: '⚖️',
                title: 'Bonus og trekk i gjengen',
                detail: `${String(penalties.length)} bonus/trekk utdelt — i snitt ${String(avgPenalty)} poeng per tildeling.`,
            },
        ];
    }

    return [];
};

// Fun facts are things NOT already shown on the other slides — one fact
// Per slide, so each gets a headline and a detail line.
export const buildFunFacts = (input: FactInput): WrappedFact[] => {
    const { stats, isAdmin, penalties, users } = input;
    const facts: WrappedFact[] = buildDinnerInsights(input);

    // Penalty instances: who has been on the receiving end most often.
    const ranked = countPenaltyInstances(penalties, users).toSorted(
        (first, second) => second.count - first.count
    );
    const mostPenalized = ranked.length > 0 ? ranked[0] : null;

    if (mostPenalized !== null && mostPenalized.count >= 2) {
        facts.push({
            emoji: '🃏',
            title: 'Flest bonus/trekk mottatt',
            detail: `${mostPenalized.name} har fått ${String(mostPenalized.count)} bonus- eller trekkpoeng totalt — flest av gjengen!`,
        });
    }

    return [...facts, ...personalPenaltyFacts(stats, isAdmin, penalties)];
};

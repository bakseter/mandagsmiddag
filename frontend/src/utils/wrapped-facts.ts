import type { Dinner } from '@/api/dinner';
import type { Penalty } from '@/api/penalty';
import type { Rating } from '@/api/rating';
import type { User } from '@/api/user';
import type { WrappedStats } from '@/utils/wrapped';
import { buildInsights } from '@/utils/wrapped-insights';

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

// Fun facts should be things NOT already shown on the other slides —
// Cool, non-obvious stats computed from the raw data.
export const buildFunFacts = (input: FactInput): string[] => {
    const { stats, isAdmin, penalties } = input;
    const facts = buildInsights(input);

    // The personal penalty total is not shown anywhere else.
    if (!isAdmin && stats.penaltyTotal > 0) {
        facts.push(
            `🎁 Du fikk ${String(stats.penaltyTotal)} ekstrapoeng i bonus totalt`
        );
    }

    if (!isAdmin && stats.penaltyTotal < 0) {
        facts.push(
            `😬 Du fikk ${String(stats.penaltyTotal)} i trekkpoeng totalt — skjerp deg!`
        );
    }

    if (isAdmin && stats.penaltyCount > 0) {
        const avgPenalty =
            Math.round(
                (penalties.reduce((sum, penalty) => sum + penalty.points, 0) /
                    stats.penaltyCount) *
                    10
            ) / 10;
        facts.push(
            `⚖️ ${String(stats.penaltyCount)} bonus/trekk utdelt — i snitt ${String(avgPenalty)} poeng per tildeling`
        );
    }

    return facts;
};

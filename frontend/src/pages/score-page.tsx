import { Medal, Trophy } from 'lucide-react';

import {
    type Score,
    useGetScoreForUserQuery,
    useGetScoresQuery,
} from '@/api/score';
import { useGetCurrentUserQuery } from '@/api/user';
import AdminOnly from '@/components/admin-only';

const formatPoints = (points: number): string =>
    points > 0 ? `+${String(points)}` : String(points);

const penaltyClass = (points: number): string => {
    if (points > 0) {
        return 'text-emerald-600';
    }

    if (points < 0) {
        return 'text-rose-600';
    }

    return '';
};

const rankMedal = (rank: number): string => {
    switch (rank) {
        case 1:
            return '🥇';
        case 2:
            return '🥈';
        case 3:
            return '🥉';
        default:
            return String(rank);
    }
};

const pageDescription = (
    <p className="max-w-3xl text-sm leading-6 text-zinc-600">
        1 poeng for å møte opp til film (ved å rate filmen) og 1 poeng for å
        møte opp til mat (ved å rate middagen). Verter får automatisk 1 matpoeng
        siden de ikke rater sin egen mat. Bonus- og trekkpoeng legges til på
        totalen.
    </p>
);

const ScoreRow = ({
    score,
    rank,
    showRank,
    isCurrentUser,
}: {
    score: Score;
    rank?: number;
    showRank: boolean;
    isCurrentUser: boolean;
}) => (
    <tr
        className={`rounded-xl text-sm ${
            isCurrentUser
                ? 'bg-zinc-900 font-medium text-white'
                : 'bg-zinc-50 text-zinc-700'
        }`}
    >
        {showRank && (
            <td className="rounded-l-xl px-4 py-3 text-center font-semibold">
                {rankMedal(rank ?? 1)}
            </td>
        )}

        <td
            className={`px-4 py-3 font-medium ${showRank ? '' : 'rounded-l-xl'}`}
        >
            {score.name}
            {isCurrentUser && (
                <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs text-white">
                    Deg
                </span>
            )}
        </td>

        <td className="px-4 py-3 text-center tabular-nums">
            {String(score.dinnersAttended)}
        </td>

        <td className="px-4 py-3 text-center tabular-nums">
            {String(score.filmPoints)}
        </td>

        <td className="px-4 py-3 text-center tabular-nums">
            {String(score.foodPoints)}
        </td>

        <td className="px-4 py-3 text-center tabular-nums">
            <span className={penaltyClass(score.penaltyPoints)}>
                {formatPoints(score.penaltyPoints)}
            </span>
        </td>

        <td className="rounded-r-xl px-4 py-3 text-right text-base font-bold tabular-nums">
            {String(score.totalPoints)}
        </td>
    </tr>
);

const tableHead = (showRank: boolean) => (
    <thead>
        <tr className="text-left text-xs uppercase tracking-wide text-zinc-500">
            {showRank && <th className="pb-2 text-center font-medium">#</th>}
            <th className="pb-2 font-medium">Medlem</th>
            <th className="pb-2 text-center font-medium">Middager</th>
            <th className="pb-2 text-center font-medium">Film</th>
            <th className="pb-2 text-center font-medium">Mat</th>
            <th className="pb-2 text-center font-medium">Bonus/trekk</th>
            <th className="pb-2 text-right font-medium">Totalt</th>
        </tr>
    </thead>
);

const ScorePage = () => {
    const { data: currentUser } = useGetCurrentUserQuery();
    const isAdmin = currentUser?.isAdmin ?? false;

    // Admins fetch the full standings; non-admins only fetch their own score.
    const {
        data: scores = [],
        isLoading: scoresLoading,
        error: scoresError,
    } = useGetScoresQuery(null, { skip: !isAdmin });
    const {
        data: ownScore,
        isLoading: ownScoreLoading,
        error: ownScoreError,
    } = useGetScoreForUserQuery(null, { skip: isAdmin });

    const isLoading = isAdmin ? scoresLoading : ownScoreLoading;
    const error = isAdmin ? scoresError : ownScoreError;

    if (isLoading) {
        return (
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 shadow-sm">
                Laster poengoversikt...
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm">
                Klarte ikke hente poengoversikten :(
            </div>
        );
    }

    // Non-admins only see their own points, never anyone else's.
    if (!isAdmin) {
        return (
            <div className="space-y-8">
                <section className="space-y-3">
                    <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight text-zinc-900">
                        <Trophy size={28} className="text-amber-500" />
                        Poengoversikt
                    </h1>
                    {pageDescription}
                </section>

                <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
                    <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-4">
                        <h2 className="text-lg font-semibold text-zinc-900">
                            Dine poeng
                        </h2>
                    </div>

                    <div className="px-5 py-4">
                        {ownScore ? (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[640px] border-separate border-spacing-y-2">
                                    {tableHead(false)}

                                    <tbody>
                                        <ScoreRow
                                            score={ownScore}
                                            showRank={false}
                                            isCurrentUser
                                        />
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-sm text-zinc-500">
                                Ingen poeng registrert enda.
                            </p>
                        )}
                    </div>
                </section>
            </div>
        );
    }

    const leader = scores.at(0);

    return (
        <AdminOnly>
            <div className="space-y-8">
                <section className="space-y-3">
                    <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight text-zinc-900">
                        <Trophy size={28} className="text-amber-500" />
                        Poengoversikt
                    </h1>
                    {pageDescription}
                </section>

                {leader && (
                    <section className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 shadow-sm">
                        <Medal size={32} className="shrink-0 text-amber-500" />
                        <div>
                            <p className="text-xs uppercase tracking-wide text-amber-700">
                                Ligger øverst
                            </p>
                            <p className="text-lg font-semibold text-zinc-900">
                                {leader.name} ({String(leader.totalPoints)}{' '}
                                poeng)
                            </p>
                        </div>
                    </section>
                )}

                <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
                    <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-4">
                        <h2 className="text-lg font-semibold text-zinc-900">
                            Tabell
                        </h2>
                    </div>

                    <div className="px-5 py-4">
                        {scores.length === 0 ? (
                            <p className="text-sm text-zinc-500">
                                Ingen poeng registrert enda.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[720px] border-separate border-spacing-y-2">
                                    {tableHead(true)}

                                    <tbody>
                                        {scores.map((score, index) => (
                                            <ScoreRow
                                                key={score.userId}
                                                score={score}
                                                rank={index + 1}
                                                showRank
                                                isCurrentUser={
                                                    score.userId ===
                                                    currentUser?.id
                                                }
                                            />
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </AdminOnly>
    );
};

export default ScorePage;

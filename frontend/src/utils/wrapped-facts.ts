import type { WrappedStats } from '@/utils/wrapped';

interface FactInput {
    stats: Omit<WrappedStats, 'funFacts'>;
    isAdmin: boolean;
    userName: string;
    myDinnersCount: number;
    pastDinnersCount: number;
}

interface FactCandidate {
    when: boolean;
    text: string;
}

const plural = (count: number, singular: string, pluralForm: string): string =>
    count === 1 ? singular : pluralForm;

const buildCandidates = (input: FactInput): FactCandidate[] => {
    const { stats, isAdmin, userName, myDinnersCount, pastDinnersCount } =
        input;
    const name = isAdmin ? userName : 'Du';

    const pct =
        myDinnersCount > 0 && pastDinnersCount > 0
            ? Math.round((myDinnersCount / pastDinnersCount) * 100)
            : 0;

    const {
        topDishes,
        bottomDishes,
        topFilms,
        bottomFilms,
        mostCommonHost: commonHost,
        kindestRater: kindest,
        harshestRater: harshest,
    } = stats;

    const bestDish = topDishes.at(0) ?? null;
    const worstDish = bottomDishes.at(0) ?? null;
    const bestFilm = topFilms.at(0) ?? null;
    const worstFilm = bottomFilms.at(0) ?? null;

    const facts: FactCandidate[] = [
        {
            when: pastDinnersCount > 0,
            text: `${String(pastDinnersCount)} middager har blitt arrangert så langt`,
        },
        {
            when: !isAdmin && myDinnersCount > 0 && pastDinnersCount > 0,
            text: `${name} møtte opp på ${String(myDinnersCount)} av ${String(pastDinnersCount)} middager (${String(pct)}%)`,
        },
        {
            when: isAdmin,
            text: `Totalt ${String(stats.ratingsCount)} ratings og ${String(stats.filmsWatched)} filmer sett av gjengen`,
        },
        {
            when: !isAdmin && stats.perfectAttendance && pastDinnersCount > 0,
            text: '🏆 100% oppmøte — aldri sviktet en middag!',
        },
        {
            when: !isAdmin && stats.longestAttendanceStreak >= 3,
            text: `🔥 ${String(stats.longestAttendanceStreak)} middager på rad — en ekte streak!`,
        },
        {
            when: stats.hostedCount > 0,
            text: `${name} har vært vert ${String(stats.hostedCount)} ${plural(stats.hostedCount, 'gang', 'ganger')}`,
        },
        {
            when: bestFilm !== null,
            text: `🎬 Favorittfilmen ble «${bestFilm?.title ?? ''}» med ${String(bestFilm?.avgScore ?? 0)}/10 i snitt`,
        },
        {
            when: bestDish !== null,
            text: `🍽️ Beste retten var «${bestDish?.dish ?? ''}» hos ${bestDish?.hostName ?? ''} — ${String(bestDish?.avgFood ?? 0)}/10 på maten`,
        },
        {
            when: stats.avgFilmScoreGiven !== null,
            text: isAdmin
                ? `Gjengen gir filmer ${String(stats.avgFilmScoreGiven ?? 0)}/10 i snitt`
                : `${name} gir filmer ${String(stats.avgFilmScoreGiven ?? 0)}/10 i snitt`,
        },
        {
            when: !isAdmin && stats.penaltyTotal > 0,
            text: `🎁 ${String(stats.penaltyTotal)} ekstrapoeng totalt`,
        },
        {
            when: !isAdmin && stats.penaltyTotal < 0,
            text: `😬 ${String(stats.penaltyTotal)} i trekkpoeng totalt — skjerp deg!`,
        },
        {
            when: isAdmin && stats.penaltyCount > 0,
            text: `⚖️ ${String(stats.penaltyCount)} bonus/trekk utdelt totalt (${String(stats.penaltyTotal)} poeng i snitt per tildeling)`,
        },
        {
            when: commonHost !== null,
            text: `👑 ${commonHost?.name ?? ''} er den hyppigste verten (${String(commonHost?.count ?? 0)} ${plural(commonHost?.count ?? 0, 'middag', 'middager')})`,
        },
        {
            when:
                kindest !== null &&
                harshest !== null &&
                kindest.name !== harshest.name,
            text: `😇 ${kindest?.name ?? ''} er snillest på film (${String(kindest?.avg ?? 0)}/10), mens ${harshest?.name ?? ''} er tøffest (${String(harshest?.avg ?? 0)}/10)`,
        },
    ];

    // Worst picks only make sense as facts when they differ from the best.
    if (
        worstFilm !== null &&
        bestFilm !== null &&
        worstFilm.title !== bestFilm.title
    ) {
        facts.push({
            when: true,
            text: `💀 ${worstFilm.title} skuffet mest — bare ${String(worstFilm.avgScore)}/10`,
        });
    }

    if (
        worstDish !== null &&
        bestDish !== null &&
        worstDish.dish !== bestDish.dish
    ) {
        facts.push({
            when: true,
            text: `🤢 Verste retten var «${worstDish.dish}» hos ${worstDish.hostName} — bare ${String(worstDish.avgFood)}/10`,
        });
    }

    return facts;
};

export const buildFunFacts = (input: FactInput): string[] =>
    buildCandidates(input)
        .filter((candidate) => candidate.when)
        .map((candidate) => candidate.text);

import type { WrappedStats } from '@/utils/wrapped';

interface FactInput {
    stats: Omit<WrappedStats, 'funFacts'>;
    isAdmin: boolean;
    userName: string;
    pastDinnersCount: number;
}

interface FactCandidate {
    when: boolean;
    text: string;
}

const buildCandidates = (input: FactInput): FactCandidate[] => {
    const { stats, isAdmin, userName, pastDinnersCount } = input;
    const name = isAdmin ? userName : 'Du';

    const {
        topDishes,
        bottomDishes,
        topFilms,
        bottomFilms,
        combinedRaters,
        kindestRater: kindest,
        harshestRater: harshest,
    } = stats;

    const bestDish = topDishes.at(0) ?? null;
    const worstDish = bottomDishes.at(0) ?? null;
    const bestFilm = topFilms.at(0) ?? null;
    const worstFilm = bottomFilms.at(0) ?? null;
    const bestRater = combinedRaters.at(0) ?? null;

    const facts: FactCandidate[] = [
        {
            when: pastDinnersCount > 0,
            text: `${String(pastDinnersCount)} middager har blitt arrangert så langt`,
        },
        {
            when: stats.ratingsCount > 0,
            text: isAdmin
                ? `Totalt ${String(stats.ratingsCount)} middager og filmer har blitt ratet av gjengen`
                : `${name} har ratet ${String(stats.ratingsCount)} middager og filmer`,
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
            when: bestRater !== null,
            text: isAdmin
                ? `🌟 ${bestRater?.name ?? ''} fikk best kombinerte snitt på middagene sine (${String(bestRater?.avgCombined ?? 0)}/10)`
                : `🌟 Middager du var vert for fikk ${String(bestRater?.avgCombined ?? 0)}/10 i kombinert snitt`,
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

import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Film, Skull, Star, UtensilsCrossed } from 'lucide-react';

import { SlideShell } from '@/components/wrapped/slide-shell';
import type { WrappedStats } from '@/utils/wrapped';

const formatDate = (date: string): string =>
    format(new Date(date), 'd. MMM yyyy', { locale: nb });

interface SlideProps {
    stats: WrappedStats;
}

export const BestDinnerSlide = ({ stats }: SlideProps) => {
    const best = stats.bestDinner;

    return (
        <SlideShell gradient="from-emerald-900 via-teal-800 to-cyan-700">
            <UtensilsCrossed
                size={48}
                className="wrapped-pop mx-auto mb-8 text-emerald-300"
            />
            <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
                Beste middag
            </p>
            {best ? (
                <>
                    <h2
                        className="wrapped-pop mt-4 text-4xl font-black md:text-5xl"
                        style={{ animationDelay: '200ms' }}
                    >
                        Hos {best.hostName}
                    </h2>
                    <p
                        className="wrapped-reveal mt-2 text-white/75"
                        style={{ animationDelay: '400ms' }}
                    >
                        {formatDate(best.dinner.date)}
                        {best.dinner.food ? ` — ${best.dinner.food}` : ''}
                    </p>
                    <div className="mt-8 flex items-center gap-8">
                        <div
                            className="wrapped-pop text-center"
                            style={{ animationDelay: '600ms' }}
                        >
                            <div className="text-4xl font-black text-amber-300">
                                {String(best.avgFilm)}/10
                            </div>
                            <div className="mt-1 text-xs uppercase tracking-widest text-white/60">
                                Film
                            </div>
                        </div>
                        {best.avgFood !== null && (
                            <div
                                className="wrapped-pop text-center"
                                style={{ animationDelay: '800ms' }}
                            >
                                <div className="text-4xl font-black text-amber-300">
                                    {String(best.avgFood)}/10
                                </div>
                                <div className="mt-1 text-xs uppercase tracking-widest text-white/60">
                                    Mat
                                </div>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                <p className="wrapped-reveal mt-4 text-white/80">
                    Ingen middager med nok ratings enda.
                </p>
            )}
        </SlideShell>
    );
};

export const WorstDinnerSlide = ({ stats }: SlideProps) => {
    const worst = stats.worstDinner;

    return (
        <SlideShell gradient="from-zinc-900 via-neutral-800 to-stone-700">
            <Skull
                size={48}
                className="wrapped-pop mx-auto mb-8 text-rose-400"
            />
            <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
                Tøffeste middag
            </p>
            {worst && worst !== stats.bestDinner ? (
                <>
                    <h2
                        className="wrapped-pop mt-4 text-4xl font-black md:text-5xl"
                        style={{ animationDelay: '200ms' }}
                    >
                        Hos {worst.hostName}
                    </h2>
                    <p
                        className="wrapped-reveal mt-2 text-white/75"
                        style={{ animationDelay: '400ms' }}
                    >
                        {formatDate(worst.dinner.date)}
                        {worst.dinner.food ? ` — ${worst.dinner.food}` : ''}
                    </p>
                    <div
                        className="wrapped-pop mt-8 text-4xl font-black text-rose-400"
                        style={{ animationDelay: '600ms' }}
                    >
                        {String(worst.avgFilm)}/10 på filmen
                    </div>
                </>
            ) : (
                <p className="wrapped-reveal mt-4 text-white/80">
                    Ingen klar taper — alle middager har vært jevnt gode! ✨
                </p>
            )}
        </SlideShell>
    );
};

export const BestFilmSlide = ({ stats }: SlideProps) => {
    const best = stats.bestFilm;

    return (
        <SlideShell gradient="from-rose-900 via-pink-800 to-fuchsia-700">
            <Film
                size={48}
                className="wrapped-pop mx-auto mb-8 text-pink-300"
            />
            <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
                Årets beste film
            </p>
            {best ? (
                <>
                    <h2
                        className="wrapped-pop wrapped-shimmer mt-4 text-4xl font-black md:text-6xl"
                        style={{ animationDelay: '250ms' }}
                    >
                        {best.title}
                    </h2>
                    <div
                        className="wrapped-pop mt-8 inline-flex items-center gap-2 rounded-full bg-white/15 px-6 py-3"
                        style={{ animationDelay: '500ms' }}
                    >
                        <Star
                            size={24}
                            className="fill-amber-300 text-amber-300"
                        />
                        <span className="text-3xl font-black">
                            {String(best.avgScore)}/10
                        </span>
                    </div>
                    <p
                        className="wrapped-reveal mt-4 text-sm text-white/70"
                        style={{ animationDelay: '700ms' }}
                    >
                        {String(best.ratingsCount)}{' '}
                        {best.ratingsCount === 1 ? 'rating' : 'ratings'} — så
                        {formatDate(best.dinnerDate)}
                    </p>
                </>
            ) : (
                <p className="wrapped-reveal mt-4 text-white/80">
                    Ingen filmer ratet enda.
                </p>
            )}
        </SlideShell>
    );
};

export const WorstFilmSlide = ({ stats }: SlideProps) => {
    const worst = stats.worstFilm;

    return (
        <SlideShell gradient="from-slate-900 via-gray-800 to-zinc-700">
            <Skull
                size={48}
                className="wrapped-pop mx-auto mb-8 text-orange-400"
            />
            <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
                Årets skuffelse
            </p>
            {worst && worst !== stats.bestFilm ? (
                <>
                    <h2
                        className="wrapped-pop mt-4 text-4xl font-black md:text-6xl"
                        style={{ animationDelay: '250ms' }}
                    >
                        {worst.title}
                    </h2>
                    <div
                        className="wrapped-pop mt-8 inline-flex items-center gap-2 rounded-full bg-white/15 px-6 py-3"
                        style={{ animationDelay: '500ms' }}
                    >
                        <Star size={24} className="text-rose-400" />
                        <span className="text-3xl font-black text-rose-300">
                            {String(worst.avgScore)}/10
                        </span>
                    </div>
                    <p
                        className="wrapped-reveal mt-4 text-sm text-white/70"
                        style={{ animationDelay: '700ms' }}
                    >
                        Vi så den likevel — {formatDate(worst.dinnerDate)}
                    </p>
                </>
            ) : (
                <p className="wrapped-reveal mt-4 text-white/80">
                    Ingen film var så ille at den fortjener en egen slide.
                </p>
            )}
        </SlideShell>
    );
};

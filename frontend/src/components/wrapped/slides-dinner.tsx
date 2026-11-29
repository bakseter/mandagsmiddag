import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Film, Skull, Star, Trophy, UtensilsCrossed } from 'lucide-react';

import { SlideShell } from '@/components/wrapped/slide-shell';
import type { DishStat, FilmStat, WrappedStats } from '@/utils/wrapped';

const formatDate = (date: string): string =>
    format(new Date(date), 'd. MMM yyyy', { locale: nb });

interface SlideProps {
    stats: WrappedStats;
}

const topLabels = ['🥇', '🥈', '🥉'];
const bottomLabels = ['💀', '😬', '🙈'];

const DishRow = ({
    dish,
    index,
    labels,
}: {
    dish: DishStat;
    index: number;
    labels: string[];
}) => (
    <li
        className="wrapped-reveal flex items-center gap-4 rounded-xl bg-white/10 px-5 py-3 text-left backdrop-blur"
        style={{ animationDelay: `${String(250 + index * 200)}ms` }}
    >
        <span className="text-2xl">{labels[index] ?? String(index + 1)}</span>
        <div className="min-w-0 flex-1">
            <div className="truncate text-lg font-bold">{dish.dish}</div>
            <div className="text-sm text-white/65">
                Hos {dish.hostName} — {formatDate(dish.dinner.date)}
            </div>
        </div>
        <div className="text-xl font-black text-amber-300">
            {String(dish.avgFood)}
            <span className="text-sm text-white/60">/10</span>
        </div>
    </li>
);

const FilmRow = ({
    film,
    index,
    labels,
}: {
    film: FilmStat;
    index: number;
    labels: string[];
}) => (
    <li
        className="wrapped-reveal flex items-center gap-4 rounded-xl bg-white/10 px-5 py-3 text-left backdrop-blur"
        style={{ animationDelay: `${String(250 + index * 200)}ms` }}
    >
        <span className="text-2xl">{labels[index] ?? String(index + 1)}</span>
        <div className="min-w-0 flex-1">
            <div className="truncate text-lg font-bold">{film.title}</div>
            <div className="text-sm text-white/65">
                {String(film.ratingsCount)}{' '}
                {film.ratingsCount === 1 ? 'rating' : 'ratings'} — så
                {formatDate(film.dinnerDate)}
            </div>
        </div>
        <div className="flex items-center gap-1 text-xl font-black text-amber-300">
            <Star size={18} className="fill-amber-300" />
            {String(film.avgScore)}
            <span className="text-sm text-white/60">/10</span>
        </div>
    </li>
);

export const TopDishesSlide = ({ stats }: SlideProps) => (
    <SlideShell gradient="from-emerald-900 via-teal-800 to-cyan-700">
        <Trophy
            size={48}
            className="wrapped-pop mx-auto mb-8 text-emerald-300"
        />
        <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
            Årets beste retter — etter mat-score
        </p>
        <ul className="mt-6 w-full max-w-xl space-y-3">
            {stats.topDishes.map((dish, index) => (
                <DishRow
                    key={dish.dinner.id}
                    dish={dish}
                    index={index}
                    labels={topLabels}
                />
            ))}
            {stats.topDishes.length === 0 && (
                <li className="wrapped-reveal text-white/70">
                    Ingen retter ratet enda.
                </li>
            )}
        </ul>
        <p
            className="wrapped-reveal mt-6 flex items-center gap-2 text-sm text-white/60"
            style={{ animationDelay: '900ms' }}
        >
            <UtensilsCrossed size={16} /> Kun mat-score teller her — film teller
            ikke med
        </p>
    </SlideShell>
);

export const BottomDishesSlide = ({ stats }: SlideProps) => (
    <SlideShell gradient="from-zinc-900 via-neutral-800 to-stone-700">
        <Skull size={48} className="wrapped-pop mx-auto mb-8 text-rose-400" />
        <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
            Årets verste retter — etter mat-score
        </p>
        <ul className="mt-6 w-full max-w-xl space-y-3">
            {stats.bottomDishes.map((dish, index) => (
                <DishRow
                    key={dish.dinner.id}
                    dish={dish}
                    index={index}
                    labels={bottomLabels}
                />
            ))}
            {stats.bottomDishes.length === 0 && (
                <li className="wrapped-reveal text-white/70">
                    Ingen retter ratet enda.
                </li>
            )}
        </ul>
        <p
            className="wrapped-reveal mt-6 text-sm text-white/60"
            style={{ animationDelay: '900ms' }}
        >
            Alle fortjener en ny sjanse neste gang 💪
        </p>
    </SlideShell>
);

export const TopFilmsSlide = ({ stats }: SlideProps) => (
    <SlideShell gradient="from-rose-900 via-pink-800 to-fuchsia-700">
        <Film size={48} className="wrapped-pop mx-auto mb-8 text-pink-300" />
        <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
            Årets beste filmer — etter film-score
        </p>
        <ul className="mt-6 w-full max-w-xl space-y-3">
            {stats.topFilms.map((film, index) => (
                <FilmRow
                    key={film.title}
                    film={film}
                    index={index}
                    labels={topLabels}
                />
            ))}
            {stats.topFilms.length === 0 && (
                <li className="wrapped-reveal text-white/70">
                    Ingen filmer ratet enda.
                </li>
            )}
        </ul>
        <p
            className="wrapped-reveal mt-6 flex items-center gap-2 text-sm text-white/60"
            style={{ animationDelay: '900ms' }}
        >
            <Film size={16} /> Kun film-score teller her — mat teller ikke med
        </p>
    </SlideShell>
);

export const BottomFilmsSlide = ({ stats }: SlideProps) => (
    <SlideShell gradient="from-slate-900 via-gray-800 to-zinc-700">
        <Skull size={48} className="wrapped-pop mx-auto mb-8 text-orange-400" />
        <p className="wrapped-reveal text-xs uppercase tracking-[0.3em] text-white/60">
            Årets største skuffelser — etter film-score
        </p>
        <ul className="mt-6 w-full max-w-xl space-y-3">
            {stats.bottomFilms.map((film, index) => (
                <FilmRow
                    key={film.title}
                    film={film}
                    index={index}
                    labels={bottomLabels}
                />
            ))}
            {stats.bottomFilms.length === 0 && (
                <li className="wrapped-reveal text-white/70">
                    Ingen filmer ratet enda.
                </li>
            )}
        </ul>
        <p
            className="wrapped-reveal mt-6 text-sm text-white/60"
            style={{ animationDelay: '900ms' }}
        >
            Vi så dem likevel — det er derfor vi er her 🎬
        </p>
    </SlideShell>
);

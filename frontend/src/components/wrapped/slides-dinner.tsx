import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Film, Skull, Star, Trophy } from 'lucide-react';
import type { ReactNode } from 'react';

import {
    type RevealEntry,
    revealSlides,
} from '@/components/wrapped/reveal-slides';
import type { DishStat, FilmStat, WrappedStats } from '@/utils/wrapped';

const formatDate = (date: string): string =>
    format(new Date(date), 'd. MMM yyyy', { locale: nb });

const scoreValue = (score: number): ReactNode => (
    <>
        <span className="inline-flex items-center gap-2">
            <Star size={30} className="fill-current" />
            {String(score)}
        </span>
        <span className="text-2xl opacity-60">/10</span>
    </>
);

const dishEntries = (dishes: DishStat[]): RevealEntry[] =>
    dishes.map((dish) => ({
        title: dish.dish,
        subtitle: `Hos ${dish.hostName} — ${formatDate(dish.dinner.date)}`,
        value: scoreValue(dish.avgFood),
    }));

const filmEntries = (films: FilmStat[]): RevealEntry[] =>
    films.map((film) => ({
        title: film.title,
        subtitle: `${String(film.ratingsCount)} ${
            film.ratingsCount === 1 ? 'rating' : 'ratings'
        } — så ${formatDate(film.dinnerDate)}`,
        value: scoreValue(film.avgScore),
    }));

export const topDishSlides = (stats: WrappedStats): ReactNode[] =>
    revealSlides({
        keyPrefix: 'top-dish',
        theme: { bg: '#ecfdf5', accent: '#059669', dark: false },
        variant: 0,
        icon: <Trophy size={64} />,
        heading: 'ÅRETS BESTE RETTER',
        accent: '#059669',
        kickerPrefix: 'Beste rett nr.',
        footer: 'Kun mat-score teller her — film teller ikke med',
        emptyText: 'Ingen retter ratet enda.',
        entries: dishEntries(stats.topDishes),
    });

export const bottomDishSlides = (stats: WrappedStats): ReactNode[] =>
    revealSlides({
        keyPrefix: 'bottom-dish',
        theme: { bg: '#18181b', accent: '#fb7185', dark: true },
        variant: 1,
        icon: <Skull size={64} />,
        heading: 'ÅRETS VERSTE RETTER',
        accent: '#fb7185',
        kickerPrefix: 'Verste rett nr.',
        footer: 'Alle fortjener en ny sjanse neste gang 💪',
        emptyText: 'Ingen retter ratet enda.',
        entries: dishEntries(stats.bottomDishes),
    });

export const topFilmSlides = (stats: WrappedStats): ReactNode[] =>
    revealSlides({
        keyPrefix: 'top-film',
        theme: { bg: '#fdf2f8', accent: '#db2777', dark: false },
        variant: 2,
        icon: <Film size={64} />,
        heading: 'ÅRETS BESTE FILMER',
        accent: '#db2777',
        kickerPrefix: 'Beste film nr.',
        footer: 'Kun film-score teller her — mat teller ikke med',
        emptyText: 'Ingen filmer ratet enda.',
        entries: filmEntries(stats.topFilms),
    });

export const bottomFilmSlides = (stats: WrappedStats): ReactNode[] =>
    revealSlides({
        keyPrefix: 'bottom-film',
        theme: { bg: '#0f172a', accent: '#fb923c', dark: true },
        variant: 3,
        icon: <Skull size={64} />,
        heading: 'STØRSTE SKUFFELSER',
        accent: '#fb923c',
        kickerPrefix: 'Største skuffelse nr.',
        footer: 'Vi så dem likevel — det er derfor vi er her 🎬',
        emptyText: 'Ingen filmer ratet enda.',
        entries: filmEntries(stats.bottomFilms),
    });

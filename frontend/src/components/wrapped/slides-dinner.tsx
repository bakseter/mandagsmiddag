import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Film, Skull, Star, Trophy } from 'lucide-react';
import type { ReactNode } from 'react';

import {
    OutlineText,
    SlideShell,
    type SlideTheme,
} from '@/components/wrapped/slide-shell';
import type { DishStat, FilmStat, WrappedStats } from '@/utils/wrapped';

const formatDate = (date: string): string =>
    format(new Date(date), 'd. MMM yyyy', { locale: nb });

interface SlideProps {
    stats: WrappedStats;
}

const topLabels = ['01', '02', '03'];
const bottomLabels = ['💀', '😬', '🙈'];

const Row = ({
    label,
    title,
    subtitle,
    score,
    accent,
    index,
}: {
    label: string;
    title: string;
    subtitle: string;
    score: string;
    accent: string;
    index: number;
}) => (
    <li
        className="wrapped-reveal flex items-center gap-6 border-l-[6px] bg-zinc-900/[0.04] px-6 py-4 text-left"
        style={{
            animationDelay: `${String(250 + index * 180)}ms`,
            borderColor: accent,
        }}
    >
        <span
            className="w-14 shrink-0 text-4xl font-black"
            style={{ color: accent }}
        >
            {label}
        </span>
        <div className="min-w-0 flex-1">
            <div className="truncate text-2xl font-bold md:text-3xl">
                {title}
            </div>
            <div className="mt-1 text-base opacity-60 md:text-lg">
                {subtitle}
            </div>
        </div>
        <div
            className="flex shrink-0 items-center gap-2 text-4xl font-black md:text-5xl"
            style={{ color: accent }}
        >
            <Star size={30} className="fill-current" />
            {score}
            <span className="text-2xl opacity-60">/10</span>
        </div>
    </li>
);

const DishRow = ({
    dish,
    index,
    labels,
    accent,
}: {
    dish: DishStat;
    index: number;
    labels: string[];
    accent: string;
}) => (
    <Row
        label={labels[index] ?? String(index + 1)}
        title={dish.dish}
        subtitle={`Hos ${dish.hostName} — ${formatDate(dish.dinner.date)}`}
        score={String(dish.avgFood)}
        accent={accent}
        index={index}
    />
);

const FilmRow = ({
    film,
    index,
    labels,
    accent,
}: {
    film: FilmStat;
    index: number;
    labels: string[];
    accent: string;
}) => (
    <Row
        label={labels[index] ?? String(index + 1)}
        title={film.title}
        subtitle={`${String(film.ratingsCount)} ${
            film.ratingsCount === 1 ? 'rating' : 'ratings'
        } — så ${formatDate(film.dinnerDate)}`}
        score={String(film.avgScore)}
        accent={accent}
        index={index}
    />
);

const ListSlide = ({
    theme,
    variant,
    icon,
    heading,
    accent,
    children,
    footer,
}: {
    theme: SlideTheme;
    variant: number;
    icon: ReactNode;
    heading: string;
    accent: string;
    children: ReactNode;
    footer: string;
}) => (
    <SlideShell theme={theme} variant={variant}>
        <div className="wrapped-pop mx-auto mb-[1.5cqmin]" style={{ color: accent }}>
            {icon}
        </div>
        <OutlineText animationDelay={150} size="xxl">
            {heading}
        </OutlineText>
        <ul className="mt-[1.5cqmin] w-full max-w-3xl space-y-[0.75cqmin]">{children}</ul>
        <p
            className="wrapped-reveal mt-[1.5cqmin] text-lg opacity-50"
            style={{ animationDelay: '1100ms' }}
        >
            {footer}
        </p>
    </SlideShell>
);

export const TopDishesSlide = ({ stats }: SlideProps) => (
    <ListSlide
        theme={{ bg: '#ecfdf5', accent: '#059669', dark: false }}
        variant={0}
        icon={<Trophy size={64} />}
        heading="ÅRETS BESTE RETTER"
        accent="#059669"
        footer="Kun mat-score teller her — film teller ikke med"
    >
        {stats.topDishes.map((dish, index) => (
            <DishRow
                key={dish.dinner.id}
                dish={dish}
                index={index}
                labels={topLabels}
                accent="#059669"
            />
        ))}
        {stats.topDishes.length === 0 && (
            <li className="wrapped-reveal text-xl opacity-70">
                Ingen retter ratet enda.
            </li>
        )}
    </ListSlide>
);

export const BottomDishesSlide = ({ stats }: SlideProps) => (
    <ListSlide
        theme={{ bg: '#18181b', accent: '#fb7185', dark: true }}
        variant={1}
        icon={<Skull size={64} />}
        heading="ÅRETS VERSTE RETTER"
        accent="#fb7185"
        footer="Alle fortjener en ny sjanse neste gang 💪"
    >
        {stats.bottomDishes.map((dish, index) => (
            <DishRow
                key={dish.dinner.id}
                dish={dish}
                index={index}
                labels={bottomLabels}
                accent="#fb7185"
            />
        ))}
        {stats.bottomDishes.length === 0 && (
            <li className="wrapped-reveal text-xl opacity-70">
                Ingen retter ratet enda.
            </li>
        )}
    </ListSlide>
);

export const TopFilmsSlide = ({ stats }: SlideProps) => (
    <ListSlide
        theme={{ bg: '#fdf2f8', accent: '#db2777', dark: false }}
        variant={2}
        icon={<Film size={64} />}
        heading="ÅRETS BESTE FILMER"
        accent="#db2777"
        footer="Kun film-score teller her — mat teller ikke med"
    >
        {stats.topFilms.map((film, index) => (
            <FilmRow
                key={film.title}
                film={film}
                index={index}
                labels={topLabels}
                accent="#db2777"
            />
        ))}
        {stats.topFilms.length === 0 && (
            <li className="wrapped-reveal text-xl opacity-70">
                Ingen filmer ratet enda.
            </li>
        )}
    </ListSlide>
);

export const BottomFilmsSlide = ({ stats }: SlideProps) => (
    <ListSlide
        theme={{ bg: '#0f172a', accent: '#fb923c', dark: true }}
        variant={3}
        icon={<Skull size={64} />}
        heading="STØRSTE SKUFFELSER"
        accent="#fb923c"
        footer="Vi så dem likevel — det er derfor vi er her 🎬"
    >
        {stats.bottomFilms.map((film, index) => (
            <FilmRow
                key={film.title}
                film={film}
                index={index}
                labels={bottomLabels}
                accent="#fb923c"
            />
        ))}
        {stats.bottomFilms.length === 0 && (
            <li className="wrapped-reveal text-xl opacity-70">
                Ingen filmer ratet enda.
            </li>
        )}
    </ListSlide>
);

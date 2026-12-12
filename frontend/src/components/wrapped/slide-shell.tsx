import { type ReactNode, useMemo } from 'react';

// Slides never autoscroll — the user clicks/keys to proceed.

export interface SlideTheme {
    // Background color of the canvas.
    bg: string;
    // Accent color used for shapes, numbers and highlights.
    accent: string;
    // Whether the canvas is dark (decides text color).
    dark: boolean;
}

export const SlideShell = ({
    children,
    theme,
}: {
    children: ReactNode;
    theme: SlideTheme;
}) => (
    <div
        className={`relative flex min-h-[78vh] w-full flex-col items-center justify-center overflow-hidden p-8 text-center md:min-h-[82vh] md:p-14 ${
            theme.dark ? 'text-zinc-50' : 'text-zinc-900'
        }`}
        style={{ backgroundColor: theme.bg }}
    >
        {/* Bold background shapes — one solid block, one outline, one accent bar */}
        <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rotate-12"
            style={{ backgroundColor: theme.accent, opacity: 0.9 }}
        />
        <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -bottom-28 h-96 w-96 rotate-45 border-[28px]"
            style={{ borderColor: theme.accent, opacity: 0.35 }}
        />
        <div
            aria-hidden
            className="pointer-events-none absolute top-0 left-1/2 h-full w-24 -translate-x-1/2 opacity-[0.06]"
            style={{ backgroundColor: theme.dark ? '#ffffff' : '#000000' }}
        />
        <div className="relative z-10 flex w-full flex-col items-center">
            {children}
        </div>
    </div>
);

export const BigNumber = ({
    value,
    label,
    accent,
    animationDelay = 0,
}: {
    value: number | string;
    label: string;
    accent: string;
    animationDelay?: number;
}) => (
    <div
        className="wrapped-pop"
        style={{ animationDelay: `${String(animationDelay)}ms` }}
    >
        <div
            className="text-8xl font-black tracking-tighter md:text-9xl"
            style={{ color: accent }}
        >
            {String(value)}
        </div>
        <div className="mt-3 text-xs font-bold uppercase tracking-[0.35em] opacity-60">
            {label}
        </div>
    </div>
);

// Outlined display text for headlines.
export const OutlineText = ({
    children,
    animationDelay = 0,
}: {
    children: ReactNode;
    animationDelay?: number;
}) => (
    <span
        className="wrapped-reveal inline-block text-5xl font-black tracking-tighter uppercase md:text-7xl"
        style={{
            animationDelay: `${String(animationDelay)}ms`,
            WebkitTextStroke: '2px currentColor',
            color: 'transparent',
        }}
    >
        {children}
    </span>
);

const confettiColors = [
    '#a855f7',
    '#ec4899',
    '#f59e0b',
    '#22c55e',
    '#38bdf8',
    '#f43f5e',
];

// Deterministic pseudo-random generator so the confetti layout is stable
// Across renders (components must be pure).
const seededRandom = (seed: number): (() => number) => {
    let state = seed;

    return () => {
        state = (state * 1_664_525 + 1_013_904_223) % 2 ** 32;

        return state / 2 ** 32;
    };
};

export const Confetti = ({ pieces = 40 }: { pieces?: number }) => {
    const confetti = useMemo(() => {
        const random = seededRandom(pieces);

        return Array.from({ length: pieces }, (unused, index) => ({
            id: index,
            left: random() * 100,
            color: confettiColors[index % confettiColors.length],
            size: 6 + random() * 8,
            duration: 2.5 + random() * 2.5,
            delay: random() * 1.5,
            round: random() > 0.5,
        }));
    }, [pieces]);

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {confetti.map((piece) => (
                <span
                    key={piece.id}
                    className="wrapped-confetti-piece"
                    style={{
                        left: `${String(piece.left)}%`,
                        width: piece.size,
                        height: piece.round ? piece.size : piece.size / 2,
                        backgroundColor: piece.color,
                        borderRadius: piece.round ? '50%' : '2px',
                        animationDuration: `${String(piece.duration)}s`,
                        animationDelay: `${String(piece.delay)}s`,
                    }}
                />
            ))}
        </div>
    );
};

export const ProgressDots = ({
    total,
    current,
}: {
    total: number;
    current: number;
}) => (
    <div className="flex items-center gap-1.5">
        {Array.from({ length: total }, (unused, index) => {
            let className = 'w-3 bg-zinc-300';

            if (index === current) {
                className = 'w-8 bg-zinc-900';
            } else if (index < current) {
                className = 'w-3 bg-zinc-500';
            }

            return (
                <div
                    key={index}
                    className={`h-1.5 transition-all duration-500 ${className}`}
                />
            );
        })}
    </div>
);

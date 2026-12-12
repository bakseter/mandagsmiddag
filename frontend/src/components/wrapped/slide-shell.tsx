import { type ReactNode, useMemo } from 'react';

export const SLIDE_MS = 6500;

export const SlideShell = ({
    children,
    gradient,
}: {
    children: ReactNode;
    gradient: string;
}) => (
    <div
        className={`relative flex min-h-[70vh] w-full flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br ${gradient} p-8 text-center text-white shadow-2xl md:p-12`}
    >
        {children}
    </div>
);

export const BigNumber = ({
    value,
    label,
    animationDelay = 0,
}: {
    value: number | string;
    label: string;
    animationDelay?: number;
}) => (
    <div
        className="wrapped-pop"
        style={{ animationDelay: `${String(animationDelay)}ms` }}
    >
        <div className="wrapped-shimmer text-7xl font-black tracking-tight md:text-8xl">
            {String(value)}
        </div>
        <div className="mt-2 text-sm font-medium uppercase tracking-[0.2em] text-white/70">
            {label}
        </div>
    </div>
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
            let className = 'w-3 bg-white/25';

            if (index === current) {
                className = 'w-8 bg-white';
            } else if (index < current) {
                className = 'w-3 bg-white/60';
            }

            return (
                <div
                    key={index}
                    className={`h-1.5 rounded-full transition-all duration-500 ${className}`}
                />
            );
        })}
    </div>
);

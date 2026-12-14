import { type ReactNode, useMemo } from 'react';

// Slides never autoscroll — the user clicks/keys to proceed.
// The canvas is sized for TV/presentation viewing: big type, bold shapes.

export interface SlideTheme {
    // Background color of the canvas.
    bg: string;
    // Accent color used for shapes, numbers and highlights.
    accent: string;
    // Whether the canvas is dark (decides text color).
    dark: boolean;
}

// Four different background compositions so slides don't all look the same.
// Each is a mix of solid blocks, outlines, stripes and circles.
const BackgroundShapes = ({
    theme,
    variant,
}: {
    theme: SlideTheme;
    variant: number;
}) => {
    const { accent } = theme;
    const fg = theme.dark ? '#ffffff' : '#000000';

    if (variant % 4 === 1) {
        return (
            <>
                <div
                    aria-hidden
                    className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full"
                    style={{ backgroundColor: accent, opacity: 0.85 }}
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute -bottom-40 -left-24 h-[28rem] w-[28rem] -rotate-12 border-[36px]"
                    style={{ borderColor: fg, opacity: 0.12 }}
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute top-10 left-10 h-24 w-24 rotate-45"
                    style={{ backgroundColor: accent, opacity: 0.5 }}
                />
            </>
        );
    }

    if (variant % 4 === 2) {
        return (
            <>
                <div
                    aria-hidden
                    className="pointer-events-none absolute top-0 left-0 h-full w-40 md:w-56"
                    style={{ backgroundColor: accent }}
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full border-[32px]"
                    style={{ borderColor: accent, opacity: 0.4 }}
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute top-8 right-8 h-16 w-16"
                    style={{ backgroundColor: fg, opacity: 0.15 }}
                />
            </>
        );
    }

    if (variant % 4 === 3) {
        return (
            <>
                <div
                    aria-hidden
                    className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rotate-45"
                    style={{ backgroundColor: accent, opacity: 0.9 }}
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute right-0 bottom-0 h-64 w-2/3"
                    style={{
                        backgroundColor: fg,
                        opacity: 0.07,
                        clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
                    }}
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute bottom-10 left-10 h-20 w-20 rounded-full border-8"
                    style={{ borderColor: accent, opacity: 0.6 }}
                />
            </>
        );
    }

    return (
        <>
            <div
                aria-hidden
                className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rotate-12"
                style={{ backgroundColor: accent, opacity: 0.9 }}
            />
            <div
                aria-hidden
                className="pointer-events-none absolute -right-20 -bottom-28 h-96 w-96 rotate-45 border-[28px]"
                style={{ borderColor: accent, opacity: 0.35 }}
            />
            <div
                aria-hidden
                className="pointer-events-none absolute top-0 left-1/2 h-full w-24 -translate-x-1/2 opacity-[0.06]"
                style={{ backgroundColor: fg }}
            />
        </>
    );
};

export const SlideShell = ({
    children,
    theme,
    variant = 0,
}: {
    children: ReactNode;
    theme: SlideTheme;
    variant?: number;
}) => (
    <div
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-4 text-center md:p-8 ${
            theme.dark ? 'text-zinc-50' : 'text-zinc-900'
        }`}
        style={{ backgroundColor: theme.bg, containerType: 'size' }}
    >
        <BackgroundShapes theme={theme} variant={variant} />
        <div className="wrapped-text-shadow wrapped-slide-content relative z-10 flex w-full flex-col items-center">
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
            className="font-black tracking-tighter"
            style={{
                color: accent,
                fontSize: 'clamp(4rem, 18cqmin, 13rem)',
            }}
        >
            {String(value)}
        </div>
        <div className="wrapped-kicker mt-[1cqmin] font-bold uppercase tracking-[0.35em] opacity-60">
            {label}
        </div>
    </div>
);

// Outlined display text for headlines.
export const OutlineText = ({
    children,
    animationDelay = 0,
    size = 'lg',
}: {
    children: ReactNode;
    animationDelay?: number;
    size?: 'md' | 'lg' | 'xl' | 'xxl';
}) => {
    // Fluid sizes in container units (cqmin) — the shell is a size container,
    // So text scales with the actual slide area and always fits at 100% zoom.
    const sizes = {
        md: 'clamp(2rem, 7cqmin, 6rem)',
        lg: 'clamp(2.5rem, 9cqmin, 8rem)',
        xl: 'clamp(3rem, 11cqmin, 10rem)',
        xxl: 'clamp(3.5rem, 13cqmin, 12rem)',
    };

    return (
        <span
            className="wrapped-reveal inline-block font-black uppercase tracking-tighter"
            style={{
                fontSize: sizes[size],
                animationDelay: `${String(animationDelay)}ms`,
                WebkitTextStroke: '2.5px currentColor',
                // Transparent fill via text-fill-color so currentColor (the
                // Stroke) keeps the inherited text color instead of going
                // Transparent itself.
                WebkitTextFillColor: 'transparent',
            }}
        >
            {children}
        </span>
    );
};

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
}) => {
    // With many slides (countdown reveals) the dots must shrink to fit.
    const compact = total > 24;
    const gap = compact ? 'gap-1' : 'gap-2';
    const dot = compact ? 'w-2' : 'w-4';
    const active = compact ? 'w-6' : 'w-10';

    return (
        <div
            className={`flex min-w-0 flex-1 items-center justify-center ${gap}`}
        >
            {Array.from({ length: total }, (unused, index) => {
                let className = `${dot} bg-zinc-300`;

                if (index === current) {
                    className = `${active} bg-zinc-900`;
                } else if (index < current) {
                    className = `${dot} bg-zinc-500`;
                }

                return (
                    <div
                        key={index}
                        className={`h-2 shrink-0 transition-all duration-500 ${className}`}
                    />
                );
            })}
        </div>
    );
};

import { TrendingUp } from 'lucide-react';

import { OutlineText, SlideShell } from '@/components/wrapped/slide-shell';
import type { TrendPoint } from '@/utils/wrapped-charts';

const WIDTH = 640;
const HEIGHT = 300;
const PAD = { top: 16, right: 12, bottom: 30, left: 34 };

interface LineSpec {
    name: string;
    color: string;
    highlight: boolean;
    values: (number | null)[];
    baseDelay: number;
}

const xAt = (index: number, count: number): number =>
    PAD.left +
    (index / Math.max(count - 1, 1)) * (WIDTH - PAD.left - PAD.right);

const yAt = (value: number, max: number): number =>
    PAD.top + (1 - value / max) * (HEIGHT - PAD.top - PAD.bottom);

// Splits values into path segments at null gaps (missing data).
const buildSegments = (values: (number | null)[], max: number): string[] => {
    const segments: string[] = [];
    let current = '';

    values.forEach((value, index) => {
        if (value === null) {
            if (current !== '') {
                segments.push(current);
                current = '';
            }

            return;
        }

        const command = current === '' ? 'M' : 'L';
        current += `${command}${String(xAt(index, values.length))},${String(yAt(value, max))} `;
    });

    if (current !== '') {
        segments.push(current);
    }

    return segments;
};

const ChartGrid = ({ max }: { max: number }) => {
    const rows = [0, 0.5, 1].map((fraction) => {
        const value = max * fraction;

        return {
            yPos: yAt(value, max),
            label: String(Math.round(value)),
        };
    });

    return (
        <>
            {rows.map((row) => (
                <g key={row.label}>
                    <line
                        x1={PAD.left}
                        x2={WIDTH - PAD.right}
                        y1={row.yPos}
                        y2={row.yPos}
                        stroke="rgb(255 255 255 / 0.15)"
                        strokeDasharray="4 6"
                    />
                    <text
                        x={PAD.left - 6}
                        y={row.yPos + 4}
                        textAnchor="end"
                        fontSize="10"
                        fill="rgb(255 255 255 / 0.5)"
                    >
                        {row.label}
                    </text>
                </g>
            ))}
        </>
    );
};

const ChartLineShape = ({ line, max }: { line: LineSpec; max: number }) => {
    const segments = buildSegments(line.values, max);

    return (
        <g>
            {segments.map((segment, index) => (
                <path
                    key={index}
                    d={segment}
                    fill="none"
                    stroke={line.color}
                    strokeWidth={line.highlight ? 3.5 : 2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={1}
                    className="wrapped-line"
                    style={{
                        animationDelay: `${String(line.baseDelay + index * 120)}ms`,
                        opacity: line.highlight ? 1 : 0.75,
                    }}
                />
            ))}
            {line.values.map((value, index) => {
                if (value === null) {
                    return null;
                }

                return (
                    <circle
                        key={index}
                        cx={xAt(index, line.values.length)}
                        cy={yAt(value, max)}
                        r={line.highlight ? 4 : 2.5}
                        fill={line.color}
                        className="wrapped-dot"
                        style={{
                            animationDelay: `${String(line.baseDelay + 600 + index * 50)}ms`,
                        }}
                    />
                );
            })}
        </g>
    );
};

const XAxisLabels = ({
    labels,
    count,
}: {
    labels: { text: string; index: number }[];
    count: number;
}) => (
    <>
        {labels.map((label) => (
            <text
                key={label.text + String(label.index)}
                x={xAt(label.index, count)}
                y={HEIGHT - 8}
                textAnchor="middle"
                fontSize="10"
                fill="rgb(255 255 255 / 0.5)"
            >
                {label.text}
            </text>
        ))}
    </>
);

const pickXLabels = (count: number, labels: string[]) => {
    if (count <= 1) {
        return count === 1 ? [{ text: labels[0], index: 0 }] : [];
    }

    const middle = Math.floor((count - 1) / 2);

    return [
        { text: labels[0], index: 0 },
        { text: labels[middle], index: middle },
        { text: labels[count - 1], index: count - 1 },
    ];
};

const ChartLegend = ({ lines }: { lines: LineSpec[] }) => (
    <div className="mt-[1.5cqmin] flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
        {lines.map((line) => (
            <span
                key={line.name}
                className="wrapped-reveal inline-flex items-center gap-2.5 text-xl text-white/80"
                style={{ animationDelay: '1800ms' }}
            >
                <span
                    className="inline-block h-4 w-4 rounded-full"
                    style={{ backgroundColor: line.color }}
                />
                {line.name}
                {line.highlight ? ' (deg)' : ''}
            </span>
        ))}
    </div>
);

interface ChartProps {
    lines: LineSpec[];
    max: number;
    xLabels: string[];
}

const SvgChart = ({ lines, max, xLabels }: ChartProps) => {
    const count = xLabels.length;

    return (
        <>
            <svg
                viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
                className="w-full max-w-4xl"
                role="img"
            >
                <ChartGrid max={max} />
                <XAxisLabels
                    labels={pickXLabels(count, xLabels)}
                    count={count}
                />
                {lines.map((line) => (
                    <ChartLineShape key={line.name} line={line} max={max} />
                ))}
            </svg>
            <ChartLegend lines={lines} />
        </>
    );
};

export const ScoreTrendSlide = ({ trend }: { trend: TrendPoint[] }) => {
    const max = 10;
    const xLabels = trend.map((point) => point.label);

    const lines: LineSpec[] = [
        {
            name: 'Film',
            color: '#fbbf24',
            highlight: false,
            values: trend.map((point) => point.film),
            baseDelay: 200,
        },
        {
            name: 'Mat',
            color: '#34d399',
            highlight: false,
            values: trend.map((point) => point.food),
            baseDelay: 450,
        },
    ];

    return (
        <SlideShell
            theme={{ bg: '#0c0a09', accent: '#22d3ee', dark: true }}
            variant={1}
        >
            <TrendingUp
                size={64}
                className="wrapped-pop mx-auto mb-[1.5cqmin] text-cyan-400"
            />
            <OutlineText animationDelay={150} size="xxl">
                SMAK OVER TID
            </OutlineText>
            {trend.length > 0 ? (
                <div
                    className="wrapped-reveal mt-[1.5cqmin] w-full"
                    style={{ animationDelay: '250ms' }}
                >
                    <SvgChart lines={lines} max={max} xLabels={xLabels} />
                </div>
            ) : (
                <p className="wrapped-reveal mt-[1.5cqmin] text-xl opacity-70">
                    Ingen ratings enda.
                </p>
            )}
            <p
                className="wrapped-reveal mt-6 max-w-4xl text-lg opacity-50"
                style={{ animationDelay: '2200ms' }}
            >
                Gjennomsnittlig film- og mat-score per middag (0–10) — ble
                gjengen tøffere?
            </p>
        </SlideShell>
    );
};

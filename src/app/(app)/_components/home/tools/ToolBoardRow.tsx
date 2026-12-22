'use client';

import {
    motion,
    useMotionTemplate,
    useScroll,
    useTransform,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import {
    type CSSProperties,
    type PointerEvent,
    useId,
    useMemo,
    useRef,
} from 'react';

import { ChapterBody } from '~/app/(app)/_components/home/chapter/Chapter';
import { useReveal } from '~/app/(app)/_components/home/chapter/useReveal';
import { ChartAreaGradient } from '~/components/ui/chart/chart-area-gradient';
import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { type SiteTool } from '~/lib/site/content';
import { Sparkline } from '~/lib/site/Sparkline';

const CHART_WIDTH = 160;
const CHART_HEIGHT = 48;

export function ToolBoardRow({ tool }: { readonly tool: SiteTool }) {
    const row = useRef<HTMLAnchorElement>(null);
    const gradientId = useId();
    const isReducedMotion = useIsReducedMotion();
    const chart = useMemo(
        () => new Sparkline(tool.sparkline, CHART_WIDTH, CHART_HEIGHT),
        [tool.sparkline],
    );
    useReveal(row);
    const { scrollYProgress } = useScroll({
        offset: ['start 0.92', 'start 0.35'],
        target: row,
    });
    const hidden = useTransform(scrollYProgress, [0, 1], [100, 0]);
    const clipPath = useMotionTemplate`inset(-10% ${hidden}% -10% 0)`;

    const trackPointer = (event: PointerEvent<HTMLElement>) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        const share = (event.clientX - bounds.left) / bounds.width;
        const { style } = event.currentTarget;
        style.setProperty('--crosshair-x', `${String(share * 100)}%`);
        style.setProperty(
            '--crosshair-y',
            `${String(chart.heightShareAt(share) * 100)}%`,
        );
    };

    return (
        <Link
            className="tool-row group relative block overflow-clip border-t border-line text-ink focus-camel focus-visible:-outline-offset-2"
            href={tool.href}
            onPointerMove={trackPointer}
            ref={row}
        >
            <motion.span
                aria-hidden
                className="absolute inset-x-0 top-[46%] bottom-0"
                style={isReducedMotion ? undefined : { clipPath }}
            >
                <svg
                    className="tool-row__chart size-full overflow-visible"
                    preserveAspectRatio="none"
                    viewBox={`0 0 ${String(CHART_WIDTH)} ${String(CHART_HEIGHT)}`}
                >
                    <defs>
                        <ChartAreaGradient id={gradientId} />
                    </defs>
                    <polygon
                        fill={`url(#${gradientId})`}
                        points={chart.areaPoints}
                    />
                    <polyline
                        className="fill-none stroke-camel"
                        points={chart.source}
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
                <span className="tool-row__crosshair absolute inset-y-0 w-px bg-camel" />
                <span className="tool-row__dot absolute size-2.5 rounded-full bg-camel ring-4 ring-ground-alt" />
            </motion.span>

            <ChapterBody className="relative grid items-center gap-x-8 gap-y-3 py-9 md:grid-cols-[minmax(0,1fr)_auto] md:py-12 lg:grid-cols-[6rem_minmax(0,1fr)_17rem_auto]">
                <TickerFlaps ticker={tool.ticker} />
                <span className="tool-row__title type-display-board">
                    <span className="block">{tool.title}</span>
                    <em aria-hidden className="block text-camel">
                        {tool.title}
                    </em>
                </span>
                <span className="max-w-80 text-base text-ink-soft transition-colors duration-500 group-hover:text-ink max-lg:row-start-3">
                    {tool.description}
                </span>
                <span className="flex size-12 items-center justify-center rounded-full border border-line-hover bg-ground-alt transition duration-500 ease-out group-hover:rotate-45 group-hover:border-camel group-hover:selected-pill group-focus-visible:rotate-45 group-focus-visible:selected-pill motion-reduce:transition-none max-md:absolute max-md:top-7 max-md:right-6">
                    <ArrowUpRight
                        aria-hidden
                        className="size-5"
                        strokeWidth={1.4}
                    />
                </span>
            </ChapterBody>
        </Link>
    );
}

function TickerFlaps({ ticker }: { readonly ticker: string }) {
    return (
        <span className="type-ticker text-camel max-lg:col-span-full">
            <span className="sr-only">{ticker}</span>
            <span aria-hidden className="flex gap-0.5">
                {Array.from(ticker, (glyph, index) => (
                    <span
                        className="ticker-flap"
                        key={index}
                        style={{ '--flap-index': index } as CSSProperties}
                    >
                        {glyph}
                    </span>
                ))}
            </span>
        </span>
    );
}

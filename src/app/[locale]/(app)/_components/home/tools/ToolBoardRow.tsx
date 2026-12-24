'use client';

import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type CSSProperties, useRef } from 'react';

import { ChapterBody } from '~/app/[locale]/(app)/_components/home/chapter/Chapter';
import { useReveal } from '~/app/[locale]/(app)/_components/home/chapter/useReveal';
import { Link } from '~/lib/i18n/navigation';
import { type SiteTool } from '~/lib/site/content';

export function ToolBoardRow({ tool }: { readonly tool: SiteTool }) {
    const t = useTranslations('navigation');
    const row = useRef<HTMLAnchorElement>(null);
    useReveal(row);

    return (
        <Link
            className="tool-row group relative block overflow-clip border-t border-line text-ink focus-camel focus-visible:-outline-offset-2"
            href={tool.href}
            ref={row}
        >
            <ChapterBody className="relative grid items-center gap-x-8 gap-y-3 py-9 md:grid-cols-[minmax(0,1fr)_auto] md:py-12 lg:grid-cols-[6rem_minmax(0,1fr)_17rem_auto]">
                <TickerFlaps ticker={tool.ticker} />
                <span className="tool-row__title type-display-board">
                    <span className="block">{t(tool.titleKey)}</span>
                    <em aria-hidden className="block text-camel">
                        {t(tool.titleKey)}
                    </em>
                </span>
                <span className="max-w-80 text-base text-ink-soft transition-colors duration-500 group-hover:text-ink max-lg:row-start-3">
                    {t(tool.descriptionKey)}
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

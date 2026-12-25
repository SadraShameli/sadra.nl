'use client';

import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';

import { ChapterBody } from '~/app/[locale]/(app)/_components/home/chapter/Chapter';
import { useReveal } from '~/app/[locale]/(app)/_components/home/chapter/useReveal';
import { NAV_ENTRY_ICONS } from '~/app/[locale]/(app)/_components/navigation/navEntryIcons';
import { NavEntryId } from '~/app/[locale]/(app)/_components/navigation/siteNavigation';
import { Link } from '~/lib/i18n/navigation';
import { type SiteTool, ToolTicker } from '~/lib/site/content';

const TOOL_ICONS = {
    [ToolTicker.Checklist]: NAV_ENTRY_ICONS[NavEntryId.TradeChecklist],
    [ToolTicker.Lifting]: NAV_ENTRY_ICONS[NavEntryId.Lifting],
    [ToolTicker.PropCalculator]: NAV_ENTRY_ICONS[NavEntryId.PropCalculator],
} as const;

export function ToolBoardRow({ tool }: { readonly tool: SiteTool }) {
    const t = useTranslations('navigation');
    const Icon = TOOL_ICONS[tool.ticker];
    const row = useRef<HTMLAnchorElement>(null);
    useReveal(row);

    return (
        <Link
            className="tool-row group relative block overflow-clip border-t border-line text-ink focus-camel focus-visible:-outline-offset-2"
            href={tool.href}
            ref={row}
        >
            <ChapterBody className="relative grid items-center gap-x-8 gap-y-3 py-9 md:grid-cols-[minmax(0,1fr)_auto] md:py-12 lg:grid-cols-[6rem_minmax(0,1fr)_17rem_auto]">
                <span aria-hidden className="ticker-flap">
                    <Icon className="size-5" strokeWidth={1.6} />
                </span>
                <span className="tool-row__title type-display-board">
                    <span className="block">{t(tool.titleKey)}</span>
                    <em aria-hidden className="block text-camel">
                        {t(tool.titleKey)}
                    </em>
                </span>
                <span className="w-fit max-w-80 quiet-ground text-base text-ink-soft transition-colors duration-500 group-hover:text-ink max-lg:row-start-3">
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

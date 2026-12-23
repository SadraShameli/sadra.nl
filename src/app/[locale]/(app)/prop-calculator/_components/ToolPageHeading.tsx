'use client';

import { type ReactNode } from 'react';

import { type RouteSubnavItem } from '~/app/[locale]/(app)/_components/RouteSubnav';
import { activeSubnavGroup } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { SectionPageTabs } from '~/app/[locale]/(app)/_components/SectionPageTabs';
import { PageHeader } from '~/components/PageHeader';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';

import { CalculatorToolbar } from './CalculatorToolbar';
import {
    type OwnCodecToolId,
    type ToolCatalogEntry,
    toolCatalogEntry,
    type ToolId,
} from './toolCatalog';
import { useToolNavItems } from './useToolNavItems';

export type ToolPageHeadingProperties =
    | { ownQuery: string; pageQuery?: never; toolId: OwnCodecToolId }
    | {
          ownQuery?: never;
          pageQuery?: string;
          toolId: Exclude<ToolId, OwnCodecToolId>;
      };

export function ToolEntryHeader({
    actions,
    entry,
    tabs,
}: {
    readonly actions?: ReactNode;
    readonly entry: ToolCatalogEntry;
    readonly tabs?: ReactNode;
}) {
    const text = useText('navigation');
    const { t } = useText('propToolPages');
    return (
        <PageHeader
            actions={actions}
            eyebrow={siteToolTitle(text, ToolTicker.PropCalculator)}
            lead={t(`toolBlurbs.${entry.id}`)}
            tabs={tabs}
            title={text.t(entry.labelKey)}
        />
    );
}

export function toolGroupTabs(
    { t }: TextContext<'navigation'>,
    entry: ToolCatalogEntry,
    navItems: readonly RouteSubnavItem[],
): ReactNode {
    return activeSubnavGroup(entry.route, navItems) ===
        undefined ? undefined : (
        <SectionPageTabs
            items={navItems}
            label={t('calculatorTools.groupPages')}
        />
    );
}

export function ToolPageHeading({
    ownQuery,
    pageQuery,
    toolId,
}: ToolPageHeadingProperties) {
    const entry = toolCatalogEntry(toolId);
    const navItems = useToolNavItems();
    const text = useText('navigation');
    return (
        <ToolEntryHeader
            actions={
                entry.sharesState ? (
                    <CalculatorToolbar
                        ownQuery={ownQuery}
                        pageQuery={pageQuery}
                    />
                ) : undefined
            }
            entry={entry}
            tabs={toolGroupTabs(text, entry, navItems)}
        />
    );
}

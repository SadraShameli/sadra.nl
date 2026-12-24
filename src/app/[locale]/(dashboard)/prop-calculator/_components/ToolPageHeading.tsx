'use client';

import { type ReactNode } from 'react';

import { PageHeader } from '~/components/PageHeader';
import { useText } from '~/lib/i18n/useText';

import { CalculatorToolbar } from './CalculatorToolbar';
import {
    type OwnCodecToolId,
    type ToolCatalogEntry,
    toolCatalogEntry,
    type ToolId,
} from './toolCatalog';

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
}: {
    readonly actions?: ReactNode;
    readonly entry: ToolCatalogEntry;
}) {
    const text = useText('navigation');
    const { t } = useText('propToolPages');
    return (
        <PageHeader
            actions={actions}
            lead={t(`toolBlurbs.${entry.id}`)}
            title={text.t(entry.labelKey)}
        />
    );
}

export function ToolPageHeading({
    ownQuery,
    pageQuery,
    toolId,
}: ToolPageHeadingProperties) {
    const entry = toolCatalogEntry(toolId);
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
        />
    );
}

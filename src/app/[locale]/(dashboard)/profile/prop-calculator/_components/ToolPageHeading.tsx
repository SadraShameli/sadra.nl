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
    | {
          extraAction?: never;
          ownQuery: string;
          pageQuery?: never;
          toolId: OwnCodecToolId;
      }
    | {
          extraAction?: ReactNode;
          ownQuery?: never;
          pageQuery?: string;
          toolId: Exclude<ToolId, OwnCodecToolId>;
      };

export function ToolPageHeading(properties: ToolPageHeadingProperties) {
    const entry = toolCatalogEntry(properties.toolId);
    return (
        <ToolEntryHeader
            actions={
                entry.sharesState ? (
                    <CalculatorToolbar
                        extraAction={properties.extraAction}
                        ownTool={
                            properties.ownQuery === undefined
                                ? undefined
                                : {
                                      id: properties.toolId,
                                      query: properties.ownQuery,
                                  }
                        }
                        pageQuery={properties.pageQuery}
                    />
                ) : (
                    properties.extraAction
                )
            }
            entry={entry}
        />
    );
}

function ToolEntryHeader({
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

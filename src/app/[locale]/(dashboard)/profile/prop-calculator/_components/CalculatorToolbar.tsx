'use client';

import { type ReactNode } from 'react';

import {
    useCalculatorActions,
    useCalculatorInputs,
} from './CalculatorProvider';
import SavedScenarios from './SavedScenarios';
import { queryOfToolScenario } from './scenarioTool';
import { buildShareLink, shareLinkForQuery } from './shareLink';
import ShareLinkButton from './ShareLinkButton';
import { type OwnCodecToolId } from './toolCatalog';
import { decodeState, encodeState } from './urlState';

interface CalculatorToolbarProperties {
    extraAction?: ReactNode;
    ownTool?: { readonly id: OwnCodecToolId; readonly query: string };
    pageQuery?: string;
}

export function CalculatorToolbar({
    extraAction,
    ownTool,
    pageQuery = '',
}: CalculatorToolbarProperties) {
    return (
        <div className="flex flex-wrap items-center gap-2 md:justify-end">
            {ownTool === undefined ? (
                <CalculatorStateTools pageQuery={pageQuery} />
            ) : (
                <>
                    <ShareLinkButton
                        buildLink={(origin, pathname) =>
                            shareLinkForQuery(origin, pathname, ownTool.query)
                        }
                    />
                    <SavedScenarios
                        onLoad={(record) => {
                            const { origin, pathname } = window.location;
                            window.location.assign(
                                shareLinkForQuery(
                                    origin,
                                    pathname,
                                    queryOfToolScenario(record),
                                ),
                            );
                        }}
                        query={ownTool.query}
                        tool={ownTool.id}
                    />
                </>
            )}
            {extraAction}
        </div>
    );
}

function CalculatorStateTools({ pageQuery }: { pageQuery: string }) {
    const { encodeOptions, firms, state } = useCalculatorInputs();
    const { applyState } = useCalculatorActions();
    return (
        <>
            <ShareLinkButton
                buildLink={(origin, pathname) =>
                    buildShareLink(
                        origin,
                        pathname,
                        state,
                        encodeOptions,
                        pageQuery,
                    )
                }
            />
            <SavedScenarios
                onLoad={({ params }) =>
                    applyState(
                        decodeState(new URLSearchParams(params), firms, state),
                    )
                }
                query={encodeState(state, encodeOptions).toString()}
            />
        </>
    );
}

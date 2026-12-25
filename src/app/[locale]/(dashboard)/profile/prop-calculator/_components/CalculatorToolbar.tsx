'use client';

import { type ReactNode } from 'react';
import { toast } from 'sonner';

import { useText } from '~/lib/i18n/useText';

import {
    useCalculatorActions,
    useCalculatorInputs,
} from './CalculatorProvider';
import SavedScenarios from './SavedScenarios';
import { queryOfToolScenario } from './scenarioTool';
import { buildShareLink, shareLinkForQuery } from './shareLink';
import ShareLinkButton from './ShareLinkButton';
import { type OwnCodecToolId } from './toolCatalog';
import {
    decodeSavedScenario,
    encodeSavedScenario,
    type SavedScenarioRecord,
} from './urlState';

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
    const { format, t } = useText('propTools.savedScenarios');
    const loadScenario = ({ params }: SavedScenarioRecord) => {
        const loaded = decodeSavedScenario(params, firms, state);
        applyState(loaded.state);
        if (loaded.cleared.length === 0) return;
        const parts = loaded.cleared.map((parameter) =>
            t(`clearedPart.${parameter}`),
        );
        toast.info(t('cleared', { parts: format.disjunctionList(parts) }));
    };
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
                onLoad={loadScenario}
                query={encodeSavedScenario(state, encodeOptions)}
            />
        </>
    );
}

import { useMemo } from 'react';

import { useText } from '~/lib/i18n/useText';
import { type AccountsText } from '~/lib/prop-accounts/core';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import {
    buildOverview,
    type OverviewLedgerCards,
    type OverviewModel,
    OverviewSectionStatus,
    type PortfolioLoad,
    portfolioLoad,
    PortfolioSource,
} from './overviewModel';
import { type OverviewText } from './OverviewText';

const PENDING_DAY = '2000-01-01';

const NO_ROWS = { data: [], error: null };

export const PENDING_LOAD: PortfolioLoad = portfolioLoad({
    [PortfolioSource.Accounts]: NO_ROWS,
    [PortfolioSource.CopyGroups]: NO_ROWS,
    [PortfolioSource.Decisions]: NO_ROWS,
    [PortfolioSource.Events]: NO_ROWS,
    [PortfolioSource.Fees]: NO_ROWS,
    [PortfolioSource.FirmStatements]: NO_ROWS,
    [PortfolioSource.Payouts]: NO_ROWS,
    [PortfolioSource.Rounds]: NO_ROWS,
    [PortfolioSource.Rulebook]: { data: DEFAULT_RULEBOOK, error: null },
    [PortfolioSource.Snapshots]: NO_ROWS,
    [PortfolioSource.Transfers]: NO_ROWS,
    [PortfolioSource.Violations]: NO_ROWS,
});

export interface PendingOverviewModel {
    readonly cards: OverviewLedgerCards;
    readonly model: OverviewModel;
}

export function usePendingOverview(): PendingOverviewModel {
    const text = useText('propOverview');
    const accountsText = useText('propAccounts');
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    return useMemo(
        () => pendingOverviewOf(text, accountsText, engineText, toolText),
        [accountsText, engineText, text, toolText],
    );
}

function pendingOverviewOf(
    text: OverviewText,
    accountsText: AccountsText,
    engineText: EngineText,
    toolText: Parameters<typeof buildOverview>[3],
): PendingOverviewModel {
    const model = buildOverview(text, accountsText, engineText, toolText, {
        externalFirms: [],
        load: PENDING_LOAD,
        today: PENDING_DAY,
        userId: '',
    });
    if (model.ledger.kind !== OverviewSectionStatus.Ready) {
        throw new Error('The overview of an empty portfolio is not ready.');
    }
    return { cards: model.ledger, model };
}

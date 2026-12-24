import { compareText, payoutDebitedOn } from '~/lib/prop-accounts/core';

import { type LedgerAccount, type LedgerPayoutRow } from './PortfolioLedger';

export interface NumberedPayout {
    readonly ordinal: number;
    readonly payout: LedgerPayoutRow;
}

export function numberedPayoutsOf(
    entry: Pick<LedgerAccount, 'payouts'>,
): readonly NumberedPayout[] {
    return entry.payouts
        .filter((payout) => payoutDebitedOn(payout) !== null)
        .toSorted((a, b) => compareText(a.requestedOn, b.requestedOn))
        .map((payout, ordinal) => ({ ordinal, payout }));
}

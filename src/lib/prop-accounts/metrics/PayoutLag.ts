import {
    dayNumberOf,
    type FirmKey,
    firmKeyOf,
    groupByFirmKey,
} from '~/lib/prop-accounts/core';

import {
    copyKeyOf,
    type IndependentValue,
    independentValues,
} from './IndependentSamples';
import { numberedPayoutsOf } from './NumberedPayouts';
import {
    type LedgerAccount,
    type LedgerPayoutRow,
    type PortfolioLedger,
    type SampledEstimate,
    sampledMean,
} from './PortfolioLedger';

export interface FirmPayoutLag {
    readonly firmKey: FirmKey;
    readonly requestToApproval: null | SampledEstimate;
    readonly requestToPaid: null | SampledEstimate;
}

export interface PayoutLag {
    readonly perFirm: readonly FirmPayoutLag[];
}

export function payoutLag(ledger: PortfolioLedger): PayoutLag {
    return {
        perFirm: groupByFirmKey(ledger.accounts, (entry) =>
            firmKeyOf(entry.row),
        ).map(({ firmKey, items }) => ({
            firmKey,
            requestToApproval: meanLagOf(items, (row) => row.approvedOn),
            requestToPaid: meanLagOf(items, (row) => row.paidOn),
        })),
    };
}

function lagsOf(
    entry: LedgerAccount,
    dateOf: (payout: LedgerPayoutRow) => null | string,
): readonly IndependentValue[] {
    return numberedPayoutsOf(entry).flatMap(({ ordinal, payout }) => {
        const on = dateOf(payout);
        return on === null
            ? []
            : {
                  ...copyKeyOf(entry),
                  ordinal,
                  value: dayNumberOf(on) - dayNumberOf(payout.requestedOn),
              };
    });
}

function meanLagOf(
    entries: readonly LedgerAccount[],
    dateOf: (payout: LedgerPayoutRow) => null | string,
): null | SampledEstimate {
    return sampledMean(
        independentValues(entries.flatMap((entry) => lagsOf(entry, dateOf))),
    );
}

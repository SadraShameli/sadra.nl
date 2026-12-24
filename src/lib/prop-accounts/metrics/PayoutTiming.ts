import {
    compareText,
    isEndedStatus,
    isoDaysBetween,
    paidPayoutCash,
} from '~/lib/prop-accounts/core';
import { type FirmId } from '~/lib/prop-calculator';

import {
    copyKeyOf,
    type IndependentValue,
    independentValues,
} from './IndependentSamples';
import {
    fundedSince,
    type LedgerAccount,
    type PlanGroup,
    type PortfolioLedger,
    type SampledEstimate,
    sampledMean,
} from './PortfolioLedger';

export interface PayoutTiming {
    readonly perPlan: readonly PlanPayoutTiming[];
}

export interface PlanPayoutTiming {
    readonly betweenPayouts: null | SampledEstimate;
    readonly endedWithoutPayout: number;
    readonly firmId: FirmId;
    readonly fundedWithoutPayout: number;
    readonly oldestUnpaidDays: null | number;
    readonly planSerial: string;
    readonly toFirstPayout: null | SampledEstimate;
}

export function payoutTiming(
    ledger: PortfolioLedger,
    today: string,
): PayoutTiming {
    return {
        perPlan: ledger
            .planGroups()
            .map((group) => planPayoutTiming(group, today)),
    };
}

function daysBetweenDates(dates: readonly string[]): readonly number[] {
    return dates.slice(1).flatMap((date, index) => {
        const previous = dates[index];
        return previous === undefined ? [] : isoDaysBetween(previous, date);
    });
}

function paidDatesOf(entry: LedgerAccount): readonly string[] {
    return entry.payouts
        .map((row) => paidPayoutCash(row)?.paidOn)
        .filter((paidOn): paidOn is string => Boolean(paidOn))
        .toSorted(compareText);
}

function paidDatesSinceFunded(
    entry: LedgerAccount,
    fundedOn: string,
): readonly string[] {
    return paidDatesOf(entry).filter(
        (paidOn) => isoDaysBetween(fundedOn, paidOn) >= 0,
    );
}

function planPayoutTiming(group: PlanGroup, today: string): PlanPayoutTiming {
    const paidWaits: IndependentValue[] = [];
    const unpaidDays: number[] = [];
    let endedWithoutPayout = 0;
    for (const entry of group.accounts) {
        const funded = fundedSince(entry);
        if (funded === null) continue;
        const paidDates = paidDatesSinceFunded(entry, funded.on);
        if (paidDates.length === 0) {
            if (isEndedStatus(entry.row.status)) {
                endedWithoutPayout += 1;
            } else {
                unpaidDays.push(Math.max(0, isoDaysBetween(funded.on, today)));
            }
            continue;
        }
        paidWaits.push(
            ...daysBetweenDates([funded.on, ...paidDates]).map(
                (value, ordinal) => ({ ...copyKeyOf(entry), ordinal, value }),
            ),
        );
    }
    const waitsWhere = (isIncluded: (wait: IndependentValue) => boolean) =>
        independentValues(paidWaits.filter(isIncluded));
    return {
        betweenPayouts: sampledMean(waitsWhere((wait) => wait.ordinal !== 0)),
        endedWithoutPayout,
        firmId: group.firmId,
        fundedWithoutPayout: unpaidDays.length,
        oldestUnpaidDays:
            unpaidDays.length === 0 ? null : Math.max(...unpaidDays),
        planSerial: group.planSerial,
        toFirstPayout: sampledMean(waitsWhere((wait) => wait.ordinal === 0)),
    };
}

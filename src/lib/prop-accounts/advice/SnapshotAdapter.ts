import type {
    PropAccountEventRow,
    PropAccountRow,
    PropAccountSnapshotRow,
    PropPayoutRow,
} from '~/server/db/schemas/prop';

import {
    AccountEventKind,
    accountStageOn,
    type AccountStageStarts,
    compareText,
    dayNumberOf,
    isLedgerOnlyAccount,
    latestEventOn,
    type ModeledAccountRow,
    paidPayoutCash,
    payoutDebitedOn,
    payoutsDebitedBetween,
    PayoutStatus,
    personalMaxRiskOf,
    readPersonalRulesOrNull,
    type StoredFirmId,
    sumUsdCents,
    type TrackedAccountRow,
    usdCents,
    usdCentsFromDollars,
    usdCentsToDollars,
    weekdaysInRange,
} from '~/lib/prop-accounts/core';
import { SnapshotField } from '~/lib/prop-accounts/snapshots';
import { type Dollars, type Plan } from '~/lib/prop-calculator';
import {
    type AccountPendingPayoutCounts,
    type AccountSnapshotInput,
    type Assumption,
    AssumptionBias,
    AssumptionKind,
    inputAssumption,
    type PendingPayoutCountsOutcome,
    PendingPayoutCountsStatus,
    SizingStage,
} from '~/lib/prop-calculator/advisor';
import { payoutDebitDayOf } from '~/lib/prop-calculator/firms';

import { optionalDollars } from './AdvisorInputsAdapter';
import {
    type FirmPayoutCount,
    firmPayoutCountOf,
    otherAccountsRequestedPayoutCountOf,
    ownRequestedPayoutCountOf,
} from './FirmPayoutCount';

export enum AdviceUnavailableReason {
    LedgerOnly = 'ledger-only',
}

export enum SnapshotAdviceInputKind {
    LedgerOnly = 'ledger-only',
    Modeled = 'modeled',
}

export type SnapshotAccountRow = Pick<
    PropAccountRow,
    | 'accountSize'
    | 'dashboardConvention'
    | 'externalFirmId'
    | 'firmId'
    | 'firstFundedTradeOn'
    | 'fundedOn'
    | 'id'
    | 'liveStartBalanceCents'
    | 'planLabel'
    | 'planSerial'
    | 'purchasedOn'
    | 'stage'
    | 'tracking'
> & {
    readonly personalRules?: null | PropAccountRow['personalRules'];
};

export interface SnapshotAdapterResult {
    readonly assumptions: readonly Assumption[];
    readonly input: AccountSnapshotInput;
    readonly pendingPayoutCounts: AccountPendingPayoutCounts;
    readonly personalMaxRiskPerTrade: Dollars | null;
}

export type SnapshotAdviceInput =
    | {
          readonly kind: SnapshotAdviceInputKind.LedgerOnly;
          readonly reason: AdviceUnavailableReason;
      }
    | {
          readonly kind: SnapshotAdviceInputKind.Modeled;
          readonly result: SnapshotAdapterResult;
          readonly row: ModeledAccountRow<SnapshotAccountRow>;
      };

export type SnapshotEventRow = Pick<PropAccountEventRow, 'kind' | 'occurredOn'>;

export type SnapshotFirmCount = FirmPayoutCount | PendingPayoutCountsOutcome;

export type SnapshotPayoutRow = Pick<
    PropPayoutRow,
    | 'approvedOn'
    | 'grossCents'
    | 'netCents'
    | 'paidOn'
    | 'requestedOn'
    | 'status'
>;

export type SnapshotSnapshotRow = Pick<
    PropAccountSnapshotRow,
    | 'asOf'
    | 'balanceAtLastPayoutCents'
    | 'balanceCents'
    | 'cumulativePayoutCents'
    | 'cycleBestDayProfitCents'
    | 'dashboardFloorCents'
    | 'evalBestDayProfitCents'
    | 'floorAtLastPayoutCents'
    | 'highestEodBalanceCents'
    | 'highestIntradayBalanceCents'
    | 'lastPayoutOn'
    | 'lastTradedOn'
    | 'payoutsTaken'
    | 'qualifyingDaysSinceLastPayout'
    | 'tradingDays'
>;

export const SNAPSHOT_FIELD_TO_INPUT_FIELD: Readonly<
    Record<SnapshotField, keyof AccountSnapshotInput>
> = {
    [SnapshotField.AsOf]: 'asOf',
    [SnapshotField.Balance]: 'balance',
    [SnapshotField.BalanceAtLastPayout]: 'balanceAtLastPayout',
    [SnapshotField.CumulativePayout]: 'cumulativePayout',
    [SnapshotField.CycleBestDayProfit]: 'cycleBestDayProfit',
    [SnapshotField.DashboardFloor]: 'dashboardFloor',
    [SnapshotField.EvalBestDayProfit]: 'evalBestDayProfit',
    [SnapshotField.FloorAtLastPayout]: 'floorAtLastPayout',
    [SnapshotField.HighestEodBalance]: 'highestEodBalance',
    [SnapshotField.HighestIntradayBalance]: 'highestIntradayBalance',
    [SnapshotField.LastPayoutOn]: 'lastPayoutOn',
    [SnapshotField.LastTradedOn]: 'lastTradedOn',
    [SnapshotField.PayoutsTaken]: 'payoutsTaken',
    [SnapshotField.QualifyingDaysSinceLastPayout]:
        'qualifyingDaysSinceLastPayout',
    [SnapshotField.TradingDays]: 'tradingDays',
};

export function snapshotAdviceInputFor(
    plan: null | Pick<Plan, 'isInstantFunded'>,
    row: TrackedAccountRow<SnapshotAccountRow>,
    snapshot: null | SnapshotSnapshotRow,
    events: readonly SnapshotEventRow[],
    payouts: readonly SnapshotPayoutRow[],
    asOf: string,
    firmCount: FirmPayoutCount | null,
): SnapshotAdviceInput {
    if (isLedgerOnlyAccount(row)) {
        return {
            kind: SnapshotAdviceInputKind.LedgerOnly,
            reason: AdviceUnavailableReason.LedgerOnly,
        };
    }
    if (plan === null) {
        throw new Error(
            'A modeled account needs its resolved plan to build advice input',
        );
    }
    if (firmCount === null) {
        throw new Error(
            'A modeled account needs its firm payout count to build advice input',
        );
    }
    return {
        kind: SnapshotAdviceInputKind.Modeled,
        result: snapshotInputFrom(
            plan,
            row,
            snapshot,
            events,
            payouts,
            asOf,
            firmCount,
        ),
        row,
    };
}

export function snapshotInputFrom(
    plan: Pick<Plan, 'isInstantFunded'>,
    account: ModeledAccountRow<SnapshotAccountRow>,
    snapshot: null | SnapshotSnapshotRow,
    events: readonly SnapshotEventRow[],
    payouts: readonly SnapshotPayoutRow[],
    asOf: string,
    firmCount: SnapshotFirmCount,
): SnapshotAdapterResult {
    const assumptions: Assumption[] = [];
    const debitDay = payoutDebitDayOf(account.firmId);
    if (isFirmPayoutCount(firmCount)) {
        assertFirmCountMatches(firmCount, account.firmId, asOf);
    } else if (firmCount.status === PendingPayoutCountsStatus.NotChecked) {
        assumptions.push(
            inputAssumption(
                AssumptionKind.FirmPayoutCountNotChecked,
                AssumptionBias.Optimistic,
            ),
        );
    }

    const stageStarts: AccountStageStarts = {
        evalPassedOn: latestEventOn(events, AccountEventKind.EvalPassed),
        movedLiveOn: latestEventOn(events, AccountEventKind.MovedLive),
    };
    const resolvedAsOf = snapshot?.asOf ?? asOf;
    const stage = accountStageOn(
        {
            fundedOn: account.fundedOn,
            purchasedOn: account.purchasedOn,
            stage: account.stage,
        },
        plan,
        stageStarts,
        resolvedAsOf,
    );

    const fundedResetsUsed = events.filter(
        (event) =>
            event.kind === AccountEventKind.FundedReset &&
            compareText(event.occurredOn, resolvedAsOf) <= 0,
    ).length;
    if (fundedResetsUsed > 0) {
        assumptions.push(
            inputAssumption(
                AssumptionKind.FundedResetsFromEvents,
                AssumptionBias.Neutral,
            ),
        );
    }

    const paidPayouts = payouts.filter((payout) => {
        const debitedOn = payoutDebitedOn(payout, debitDay);
        return (
            payout.status === PayoutStatus.Paid &&
            debitedOn !== null &&
            compareText(debitedOn, resolvedAsOf) <= 0
        );
    });
    const paidCash = paidPayouts
        .map((payout) => paidPayoutCash(payout))
        .filter((cash) => cash !== null);
    const cumulativePayoutCents =
        snapshot?.cumulativePayoutCents ??
        (paidCash.length > 0
            ? sumUsdCents(paidCash.map((cash) => cash.cents))
            : usdCents(0));
    if (
        snapshot?.cumulativePayoutCents == null &&
        paidCash.some((cash) => cash.grossOnly)
    ) {
        assumptions.push(
            inputAssumption(
                AssumptionKind.GrossOnlyPayouts,
                AssumptionBias.Conservative,
            ),
        );
    }

    const requestedPayoutsAssumedInBalance = payouts.filter((payout) => {
        const debitedOn = payoutDebitedOn(payout, debitDay);
        return (
            debitedOn === resolvedAsOf ||
            (payout.status === PayoutStatus.Requested &&
                debitedOn !== null &&
                compareText(debitedOn, resolvedAsOf) < 0)
        );
    }).length;
    const newerPayouts = payoutsDebitedBetween(
        payouts,
        resolvedAsOf,
        asOf,
        debitDay,
    );

    const balanceCents =
        snapshot?.balanceCents ?? usdCentsFromDollars(account.accountSize);

    const input: AccountSnapshotInput = {
        asOf: resolvedAsOf,
        balance: usdCentsToDollars(balanceCents),
        balanceAtLastPayout: optionalDollars(
            snapshot?.balanceAtLastPayoutCents,
        ),
        cumulativePayout: usdCentsToDollars(cumulativePayoutCents),
        cycleBestDayProfit: optionalDollars(snapshot?.cycleBestDayProfitCents),
        dashboardConvention: account.dashboardConvention,
        dashboardFloor: optionalDollars(snapshot?.dashboardFloorCents),
        elapsedDaysSinceAttemptStart:
            stage === SizingStage.Eval
                ? weekdaysInRange(
                      dayNumberOf(account.purchasedOn),
                      dayNumberOf(resolvedAsOf) + 1,
                  )
                : undefined,
        evalBestDayProfit: optionalDollars(snapshot?.evalBestDayProfitCents),
        firstFundedTradeOn: account.firstFundedTradeOn ?? undefined,
        floorAtLastPayout: optionalDollars(snapshot?.floorAtLastPayoutCents),
        fundedOn: account.fundedOn ?? undefined,
        fundedResetsUsed,
        highestEodBalance: optionalDollars(snapshot?.highestEodBalanceCents),
        highestIntradayBalance: optionalDollars(
            snapshot?.highestIntradayBalanceCents,
        ),
        lastPayoutOn: snapshot?.lastPayoutOn ?? undefined,
        lastTradedOn: snapshot?.lastTradedOn ?? undefined,
        liveStartBalance: optionalDollars(account.liveStartBalanceCents),
        payoutsTaken: snapshot?.payoutsTaken ?? paidPayouts.length,
        pendingPayouts: usdCentsToDollars(
            sumUsdCents(newerPayouts.map((payout) => payout.grossCents)),
        ),
        pendingPayoutsTaken: newerPayouts.length,
        purchasedOn: account.purchasedOn,
        qualifyingDaysSinceLastPayout:
            snapshot?.qualifyingDaysSinceLastPayout ?? undefined,
        requestedPayoutsAssumedInBalance,
        stage,
        tradingDays: snapshot?.tradingDays ?? undefined,
    };

    const personalMaxRiskPerTrade = personalMaxRiskOf(
        readPersonalRulesOrNull(account.personalRules),
    );

    return {
        assumptions,
        input,
        pendingPayoutCounts: snapshotPendingCountsOf(
            firmCount,
            account.firmId,
            events,
            payouts,
            asOf,
        ),
        personalMaxRiskPerTrade,
    };
}

function assertFirmCountMatches(
    firmCount: FirmPayoutCount,
    firmId: StoredFirmId,
    asOf: string,
): void {
    if (firmCount.firmId !== firmId) {
        throw new Error(
            `The firm payout count is for firm ${firmCount.firmId}, not the account's firm ${firmId}`,
        );
    }
    if (firmCount.asOf !== asOf) {
        throw new Error(
            `The firm payout count was computed as of ${firmCount.asOf}, not ${asOf}`,
        );
    }
}

function isFirmPayoutCount(
    firmCount: SnapshotFirmCount,
): firmCount is FirmPayoutCount {
    return (
        'firmId' in firmCount &&
        'requestedPayoutsSinceLastLiveAccount' in firmCount
    );
}

function snapshotPendingCountsOf(
    firmCount: SnapshotFirmCount,
    firmId: StoredFirmId,
    events: readonly SnapshotEventRow[],
    payouts: readonly SnapshotPayoutRow[],
    asOf: string,
): AccountPendingPayoutCounts {
    if (isFirmPayoutCount(firmCount)) {
        return {
            otherAccountsPendingPayoutCount:
                otherAccountsRequestedPayoutCountOf(firmCount, payouts, asOf),
            pendingPayoutCount: ownRequestedPayoutCountOf(
                firmCount,
                payouts,
                asOf,
            ),
        };
    }
    switch (firmCount.status) {
        case PendingPayoutCountsStatus.Counted: {
            return firmCount.counts;
        }
        case PendingPayoutCountsStatus.NotChecked: {
            return {
                otherAccountsPendingPayoutCount: 0,
                pendingPayoutCount: ownRequestedPayoutCountOf(
                    firmPayoutCountOf(firmId, [{ events, payouts }], asOf),
                    payouts,
                    asOf,
                ),
            };
        }
    }
}

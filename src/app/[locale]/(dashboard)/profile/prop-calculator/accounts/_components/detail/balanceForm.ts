import {
    emptySnapshotFormValues,
    ledgerOnlySnapshotRules,
    parseSnapshotForm,
    type SnapshotDraftWarnings,
    snapshotDraftWarnings,
    type SnapshotFormResult,
    type SnapshotFormValues,
    validateSnapshotDraft,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/snapshotFieldRules';
import {
    AccountEventKind,
    type AccountStage,
    accountStageOn,
    isAccountDate,
    latestEventOn,
    PayoutStatus,
    type SnapshotEntryAccount,
    SnapshotField,
    type SnapshotFieldRule,
    snapshotFieldRules,
    usdCents,
    usdCentsToText,
} from '~/lib/prop-accounts';
import { type Plan } from '~/lib/prop-calculator';
import { type RouterOutputs } from '~/trpc/react';

export interface BalanceFormContext {
    readonly account: BalanceFormAccount;
    readonly events: readonly {
        readonly kind: AccountEventKind;
        readonly occurredOn: string;
    }[];
    readonly plan: null | Plan;
}

export type BalanceRow =
    RouterOutputs['propAccounts']['snapshot']['listForAccount'][number];

export interface NewBalanceContext extends BalanceFormContext {
    readonly payouts: readonly {
        readonly requestedOn: string;
        readonly status: PayoutStatus;
    }[];
    readonly previous: BalanceRow | null;
}

export interface NewBalanceValues {
    readonly carriedFrom: null | string;
    readonly values: SnapshotFormValues;
}

interface BalanceFormAccount extends SnapshotEntryAccount {
    readonly fundedOn: null | string;
    readonly purchasedOn: string;
    readonly stage: AccountStage;
}

const COUNT_FIELDS: ReadonlySet<SnapshotField> = new Set([
    SnapshotField.PayoutsTaken,
    SnapshotField.QualifyingDaysSinceLastPayout,
    SnapshotField.TradingDays,
]);

const LASTING_FIELDS = [
    SnapshotField.HighestEodBalance,
    SnapshotField.HighestIntradayBalance,
    SnapshotField.TradingDays,
] as const;

const PAYOUT_FIELDS = [
    SnapshotField.BalanceAtLastPayout,
    SnapshotField.CumulativePayout,
    SnapshotField.CycleBestDayProfit,
    SnapshotField.FloorAtLastPayout,
    SnapshotField.LastPayoutOn,
    SnapshotField.PayoutsTaken,
    SnapshotField.QualifyingDaysSinceLastPayout,
] as const;

const COUNTED_PAYOUTS: ReadonlySet<PayoutStatus> = new Set([
    PayoutStatus.Paid,
    PayoutStatus.Requested,
]);

const RESTARTING_EVENTS: ReadonlySet<AccountEventKind> = new Set([
    AccountEventKind.EvalPassed,
    AccountEventKind.FundedReset,
    AccountEventKind.MovedLive,
]);

const NO_WARNINGS: SnapshotDraftWarnings = {
    fieldWarnings: [],
    formWarnings: [],
};

export function balanceFormValuesOf(row: BalanceRow): SnapshotFormValues {
    const values = emptySnapshotFormValues(row.asOf);
    for (const field of Object.values(SnapshotField)) {
        const value = row[field];
        if (value === null) continue;
        values[field] =
            typeof value === 'string'
                ? value
                : COUNT_FIELDS.has(field)
                  ? String(value)
                  : usdCentsToText(usdCents(value));
    }
    return values;
}

export function balanceRulesOf(
    { account, events, plan }: BalanceFormContext,
    asOf: string,
): readonly SnapshotFieldRule[] {
    return plan === null
        ? ledgerOnlySnapshotRules()
        : snapshotFieldRules(plan, balanceStageOf(account, events, plan, asOf));
}

export function balanceWarningsOf(
    context: BalanceFormContext,
    values: SnapshotFormValues,
): SnapshotDraftWarnings {
    const { account, events, plan } = context;
    const asOf = values[SnapshotField.AsOf];
    return plan === null
        ? NO_WARNINGS
        : snapshotDraftWarnings(values, balanceRulesOf(context, asOf), {
              account,
              plan,
              stage: balanceStageOf(account, events, plan, asOf),
          });
}

export function checkBalanceForm(
    context: BalanceFormContext,
    values: SnapshotFormValues,
): SnapshotFormResult {
    const { account, events, plan } = context;
    const asOf = values[SnapshotField.AsOf];
    const rules = balanceRulesOf(context, asOf);
    return plan === null
        ? parseSnapshotForm(values, rules)
        : validateSnapshotDraft(values, rules, {
              account,
              plan,
              stage: balanceStageOf(account, events, plan, asOf),
          });
}

export function newBalanceValuesOf(
    { events, payouts, previous }: NewBalanceContext,
    today: string,
): NewBalanceValues {
    const values = emptySnapshotFormValues(today);
    if (previous === null) return { carriedFrom: null, values };
    const { asOf } = previous;
    const isRestarted = events.some(
        ({ kind, occurredOn }) =>
            RESTARTING_EVENTS.has(kind) && occurredOn >= asOf,
    );
    if (isRestarted) return { carriedFrom: null, values };
    const hasPayoutSince = payouts.some(
        ({ requestedOn, status }) =>
            requestedOn > asOf && COUNTED_PAYOUTS.has(status),
    );
    const known = balanceFormValuesOf(previous);
    const carried = [
        ...LASTING_FIELDS,
        ...(hasPayoutSince ? [] : PAYOUT_FIELDS),
    ].filter((field) => known[field] !== '');
    for (const field of carried) values[field] = known[field];
    return { carriedFrom: carried.length === 0 ? null : asOf, values };
}

function balanceStageOf(
    account: BalanceFormAccount,
    events: BalanceFormContext['events'],
    plan: Plan,
    asOf: string,
): AccountStage {
    return isAccountDate(asOf)
        ? accountStageOn(
              account,
              plan,
              {
                  evalPassedOn: latestEventOn(
                      events,
                      AccountEventKind.EvalPassed,
                  ),
                  movedLiveOn: latestEventOn(
                      events,
                      AccountEventKind.MovedLive,
                  ),
              },
              asOf,
          )
        : account.stage;
}

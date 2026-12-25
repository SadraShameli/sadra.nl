import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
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
    hasRestartedAfter,
    isAccountDate,
    latestEventOn,
    type PayoutDebitFields,
    payoutsDebitedBetween,
    type RecordedEvent,
    type SnapshotEntryAccount,
    SnapshotField,
    type SnapshotFieldRule,
    snapshotFieldRules,
    usdCents,
    usdCentsText,
    usdCentsToText,
} from '~/lib/prop-accounts';
import { type Plan } from '~/lib/prop-calculator';
import { payoutDebitDayOf } from '~/lib/prop-calculator/firms';
import { type RouterOutputs } from '~/trpc/react';

export interface BalanceFormContext {
    readonly account: BalanceFormAccount;
    readonly events: readonly RecordedEvent[];
    readonly plan: null | Plan;
}

export type BalanceRow =
    RouterOutputs['propAccounts']['snapshot']['listForAccount'][number];

export interface NewBalanceContext extends BalanceFormContext {
    readonly payouts: readonly PayoutDebitFields[];
    readonly previous: BalanceRow | null;
}

export interface NewBalanceValues {
    readonly carriedFrom: null | string;
    readonly previous: BalanceRow | null;
    readonly values: SnapshotFormValues;
}

interface BalanceFormAccount extends SnapshotEntryAccount {
    readonly firmId: null | string;
    readonly fundedOn: null | string;
    readonly purchasedOn: string;
    readonly stage: AccountStage;
}

const COUNT_FIELDS: ReadonlySet<SnapshotField> = new Set([
    SnapshotField.PayoutsTaken,
    SnapshotField.QualifyingDaysSinceLastPayout,
    SnapshotField.TradingDays,
]);

const ASKED_AGAIN_FIELDS = [
    SnapshotField.DashboardFloor,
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

type AskedAgainValues = Readonly<
    Record<(typeof ASKED_AGAIN_FIELDS)[number], null | number>
>;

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
    { account, events, payouts, plan, previous }: NewBalanceContext,
    today: string,
): NewBalanceValues {
    const values = emptySnapshotFormValues(today);
    if (
        previous === null ||
        hasRestartedAfter(account, plan, events, previous)
    ) {
        return { carriedFrom: null, previous: null, values };
    }
    const { asOf } = previous;
    const payoutsSince = payoutsDebitedBetween(
        payouts,
        asOf,
        today,
        payoutDebitDayOf(account.firmId),
    );
    const known = balanceFormValuesOf(previous);
    const carried =
        payoutsSince.length > 0
            ? []
            : PAYOUT_FIELDS.filter((field) => known[field] !== '');
    for (const field of carried) values[field] = known[field];
    return {
        carriedFrom: carried.length === 0 ? null : asOf,
        previous,
        values,
    };
}

export function previousValueNoteOf(
    { format, t }: AccountDetailText,
    previous: (AskedAgainValues & { readonly asOf: string }) | null,
    shown: SnapshotField,
): null | string {
    const field = ASKED_AGAIN_FIELDS.find((asked) => asked === shown);
    if (previous === null || field === undefined) return null;
    const value = previous[field];
    return value === null
        ? null
        : t('form.snapshot.previousValue', {
              date: format.date(previous.asOf),
              value: COUNT_FIELDS.has(field)
                  ? String(value)
                  : usdCentsText(format, usdCents(value)),
          });
}

export function withoutAskedAgain(
    values: SnapshotFormValues,
): SnapshotFormValues {
    const asked = { ...values };
    for (const field of ASKED_AGAIN_FIELDS) asked[field] = '';
    return asked;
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

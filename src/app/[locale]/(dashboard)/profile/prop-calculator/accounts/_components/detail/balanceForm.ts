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

import {
    checkNumber,
    type NumberRule,
    numberRuleText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/numberRule';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import {
    dollars,
    DrawdownKind,
    floorToWholeCents,
    type PayoutInputsRead,
    payoutInputsRead,
    type Plan,
} from '~/lib/prop-calculator';
import { PayoutPlannerUrlParameter } from '~/lib/schemas/payoutPlannerUrlParameter';

import {
    parsePayoutPlannerDate,
    type PayoutPlannerUrlState,
} from './payoutPlannerUrlState';

export type PayoutPlannerDateField =
    | PayoutPlannerUrlParameter.FirstFundedTradeOn
    | PayoutPlannerUrlParameter.LastPayoutOn;

export type PayoutPlannerDrafts = Readonly<
    Partial<Record<PayoutPlannerField, string>>
>;

export type PayoutPlannerField =
    PayoutPlannerDateField | PayoutPlannerNumberField;

export type PayoutPlannerNumberField =
    | PayoutPlannerUrlParameter.Balance
    | PayoutPlannerUrlParameter.BalanceAtLastPayout
    | PayoutPlannerUrlParameter.CycleBestDayProfit
    | PayoutPlannerUrlParameter.FloorAtLastPayout
    | PayoutPlannerUrlParameter.Payouts
    | PayoutPlannerUrlParameter.Peak
    | PayoutPlannerUrlParameter.QualifyingDays
    | PayoutPlannerUrlParameter.RequestSize;

interface FieldContext {
    readonly drafts: PayoutPlannerDrafts;
    readonly state: PayoutPlannerUrlState;
    readonly text: ToolPagesText;
    readonly today: string;
}

interface NumberFieldDefinition {
    readonly isRequired: boolean;
    readonly patchOf: (value: null | number) => Partial<PayoutPlannerUrlState>;
    readonly rule: NumberRule;
    readonly valueOf: (state: PayoutPlannerUrlState) => null | number;
}

const POSITIVE_MONEY_RULE: NumberRule = { max: 10_000_000, min: 1 };
const MONEY_RULE: NumberRule = { max: 10_000_000, min: 0 };

export const PAYOUT_PLANNER_NUMBERS: Readonly<
    Record<PayoutPlannerNumberField, NumberFieldDefinition>
> = {
    [PayoutPlannerUrlParameter.Balance]: {
        isRequired: true,
        patchOf: (value) =>
            value === null ? {} : { balance: dollarsOf(value) },
        rule: POSITIVE_MONEY_RULE,
        valueOf: ({ balance }) => balance,
    },
    [PayoutPlannerUrlParameter.BalanceAtLastPayout]: {
        isRequired: false,
        patchOf: (value) => ({ balanceAtLastPayout: optionalDollarsOf(value) }),
        rule: POSITIVE_MONEY_RULE,
        valueOf: ({ balanceAtLastPayout }) => balanceAtLastPayout,
    },
    [PayoutPlannerUrlParameter.CycleBestDayProfit]: {
        isRequired: false,
        patchOf: (value) => ({ cycleBestDayProfit: optionalDollarsOf(value) }),
        rule: MONEY_RULE,
        valueOf: ({ cycleBestDayProfit }) => cycleBestDayProfit,
    },
    [PayoutPlannerUrlParameter.FloorAtLastPayout]: {
        isRequired: false,
        patchOf: (value) => ({ floorAtLastPayout: optionalDollarsOf(value) }),
        rule: MONEY_RULE,
        valueOf: ({ floorAtLastPayout }) => floorAtLastPayout,
    },
    [PayoutPlannerUrlParameter.Payouts]: {
        isRequired: true,
        patchOf: (value) => (value === null ? {} : { payoutsTaken: value }),
        rule: { isWhole: true, max: 100, min: 0 },
        valueOf: ({ payoutsTaken }) => payoutsTaken,
    },
    [PayoutPlannerUrlParameter.Peak]: {
        isRequired: false,
        patchOf: (value) => ({ peak: optionalDollarsOf(value) }),
        rule: POSITIVE_MONEY_RULE,
        valueOf: ({ peak }) => peak,
    },
    [PayoutPlannerUrlParameter.QualifyingDays]: {
        isRequired: true,
        patchOf: (value) =>
            value === null ? {} : { qualifyingDaysSinceLastPayout: value },
        rule: { isWhole: true, max: 366, min: 0 },
        valueOf: ({ qualifyingDaysSinceLastPayout }) =>
            qualifyingDaysSinceLastPayout,
    },
    [PayoutPlannerUrlParameter.RequestSize]: {
        isRequired: true,
        patchOf: (value) =>
            value === null ? {} : { requestSize: dollarsOf(value) },
        rule: POSITIVE_MONEY_RULE,
        valueOf: ({ requestSize }) => requestSize,
    },
};

export function dateFieldText(
    { drafts, state }: Pick<FieldContext, 'drafts' | 'state'>,
    field: PayoutPlannerDateField,
): string {
    const stored =
        field === PayoutPlannerUrlParameter.LastPayoutOn
            ? state.lastPayoutOn
            : state.firstFundedTradeOn;
    return drafts[field] ?? stored ?? '';
}

export function isBestDayNeeded({
    balance,
    balanceAtLastPayout,
    payoutsTaken,
    plan,
}: PayoutPlannerUrlState): boolean {
    const base = payoutsTaken === 0 ? plan.accountSize : balanceAtLastPayout;
    return base === null || balance > base;
}

export function isPayoutPlannerDateField(
    field: PayoutPlannerField,
): field is PayoutPlannerDateField {
    return (
        field === PayoutPlannerUrlParameter.FirstFundedTradeOn ||
        field === PayoutPlannerUrlParameter.LastPayoutOn
    );
}

export function numberFieldText(
    { drafts, state }: Pick<FieldContext, 'drafts' | 'state'>,
    field: PayoutPlannerNumberField,
): string {
    return (
        drafts[field] ??
        PAYOUT_PLANNER_NUMBERS[field].valueOf(state)?.toString() ??
        ''
    );
}

export function payoutPlannerFieldErrors(
    context: FieldContext,
): ReadonlyMap<PayoutPlannerField, string> {
    const { state } = context;
    const read = shownPayoutInputs(state.plan, state.payoutsTaken);
    const fields: readonly PayoutPlannerField[] = [
        PayoutPlannerUrlParameter.Balance,
        PayoutPlannerUrlParameter.Peak,
        PayoutPlannerUrlParameter.RequestSize,
        PayoutPlannerUrlParameter.Payouts,
        PayoutPlannerUrlParameter.QualifyingDays,
        PayoutPlannerUrlParameter.FloorAtLastPayout,
        PayoutPlannerUrlParameter.LastPayoutOn,
        ...(read.cycleBestDayProfit
            ? [PayoutPlannerUrlParameter.CycleBestDayProfit as const]
            : []),
        ...(read.firstFundedTradeOn
            ? [PayoutPlannerUrlParameter.FirstFundedTradeOn as const]
            : []),
        ...(read.lastPayoutBalance && state.payoutsTaken > 0
            ? [PayoutPlannerUrlParameter.BalanceAtLastPayout as const]
            : []),
    ];
    const errors = new Map<PayoutPlannerField, string>();
    for (const field of fields) {
        const error = isPayoutPlannerDateField(field)
            ? dateError(context, field)
            : numberError(context, field);
        if (error !== null) errors.set(field, error);
    }
    return errors;
}

export function planChangeOf(
    current: Pick<PayoutPlannerUrlState, 'plan'>,
    plan: Plan,
): Partial<PayoutPlannerUrlState> {
    return plan.accountSize === current.plan.accountSize
        ? { plan }
        : {
              balance: dollars(plan.accountSize),
              balanceAtLastPayout: null,
              floorAtLastPayout: null,
              peak: null,
              plan,
          };
}

export function shownPayoutInputs(
    plan: Plan,
    payoutsTaken: number,
): PayoutInputsRead {
    return {
        ...payoutInputsRead(plan, payoutsTaken),
        lastPayoutBalance: payoutInputsRead(plan, Math.max(payoutsTaken, 1))
            .lastPayoutBalance,
    };
}

function dateError(
    context: FieldContext,
    field: PayoutPlannerDateField,
): null | string {
    const typed = dateFieldText(context, field);
    if (typed.trim() === '') return null;
    const date = parsePayoutPlannerDate(typed);
    if (date === null) {
        return context.text.t('payoutPlanner.input.dateInvalid');
    }
    return context.today !== '' && date > context.today
        ? context.text.t('payoutPlanner.input.dateInFuture')
        : null;
}

function dollarsOf(value: number) {
    return dollars(floorToWholeCents(value));
}

function numberError(
    context: FieldContext,
    field: PayoutPlannerNumberField,
): null | string {
    const { state, text } = context;
    const { isRequired, rule } = PAYOUT_PLANNER_NUMBERS[field];
    const { isRefused, value } = checkNumber(
        numberFieldText(context, field),
        rule,
    );
    if (isRefused || (value === null && isRequired)) {
        return numberRuleText(text, rule);
    }
    const isPeakTooLow =
        field === PayoutPlannerUrlParameter.Peak &&
        value !== null &&
        value < state.balance &&
        state.plan.fundedDrawdown.kind !== DrawdownKind.Static;
    return isPeakTooLow
        ? text.t('payoutPlanner.input.peakBelowBalance', {
              balance: text.format.wholeOrCentsCurrency(state.balance),
          })
        : null;
}

function optionalDollarsOf(value: null | number) {
    return value === null ? null : dollarsOf(value);
}

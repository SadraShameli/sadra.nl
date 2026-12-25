import { z } from 'zod';

import {
    type AccountValueColumns,
    AtRiskKind,
    type AtRiskView,
    ExpectedPayoutsKind,
    NextPayoutKind,
    type NextPayoutView,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountValueColumns';
import {
    type AccountFromStateModel,
    type AccountFromStateView,
    AccountFromStateViewKind,
    MilestoneValueViewKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/accountFromStateModel';
import { SizingStage } from '~/lib/prop-calculator/advisor';
import { MilestoneKind } from '~/lib/prop-calculator/advisor/value';

import {
    type ChainPositionView,
    ChainPositionViewKind,
    type RetireModel,
    type RetireView,
    RetireViewKind,
    type ValueChainPositionModel,
} from './fromStateDetail';

export interface AccountFigures {
    readonly account: AccountFromStateModel;
    readonly atRisk: AtRiskView | null;
    readonly chain: ValueChainPositionModel;
    readonly expected: ExpectedFigure;
    readonly nextPayout: NextPayoutView;
    readonly retire: RetireModel;
}

export interface OutlookViews {
    readonly account: AccountFromStateView;
    readonly chain: ChainPositionView;
    readonly retire: RetireView;
}

interface ExpectedFigure {
    readonly amount: string;
    readonly margin: null | string;
}

const text = z.string();
const maybeText = text.nullable();

const flag = z.boolean();
const amount = z.number();
const maybeAmount = amount.nullable();
const texts = z.array(text);
const rate = z.object({ amount: text, margin: text });
const unavailableStep = z.object({ reason: text, step: text });
const valuedStep = z.object({
    amount: text,
    isAccount: flag,
    label: maybeText,
    value: amount,
});
const assumptions = z.object({ heading: text, lines: texts });

const milestoneValue = z.discriminatedUnion('kind', [
    z.object({
        creditFree: text,
        creditInclusive: text,
        gain: text,
        kind: z.literal(MilestoneValueViewKind.Value),
    }),
    z.object({
        kind: z.literal(MilestoneValueViewKind.Unavailable),
        text,
    }),
]);

const milestone = z.object({
    debited: maybeText,
    gates: texts,
    kind: z.enum([MilestoneKind.Eval, MilestoneKind.Funded]),
    label: text,
    received: maybeText,
    value: milestoneValue,
});

const expectedPayout = z.object({
    accountLostBeforePayout: text,
    breachAtFirstPayout: maybeText,
    calendarDays: text,
    payingTrials: maybeText,
    resetFee: maybeText,
    sessionDays: maybeText,
});

const sortValues = z.object({
    accountLostBeforePayout: maybeAmount,
    calendarDays: maybeAmount,
    creditFree: amount,
    creditInclusive: amount,
});

export const accountFromStateModelSchema = z.object({
    asOf: text,
    creditBasis: text,
    liveTransferNotes: texts,
    milestone,
    nextPayout: expectedPayout.nullable(),
    sortValues,
    stage: z.enum([SizingStage.Eval, SizingStage.Funded]),
    startBasis: text,
    trials: text,
    value: z.object({ creditFree: text, creditInclusive: text }),
});

const atRisk = z.object({
    amount: maybeText,
    kind: z.enum(AtRiskKind),
    note: maybeText,
    text,
});

const chainModel = z.object({
    eligibleAssumptions: assumptions.nullable(),
    steps: z.array(valuedStep),
    unavailable: z.array(unavailableStep),
});

export const nextPayoutViewSchema = z.object({
    days: maybeAmount,
    detail: maybeText,
    headline: maybeText,
    isSoon: flag,
    kind: z.enum(NextPayoutKind),
    note: maybeText,
    payingShare: maybeAmount,
    text,
});

export const expectedPayoutsReadySchema = z.object({
    amount: text,
    creditFree: amount,
    kind: z.literal(ExpectedPayoutsKind.Ready),
    margin: maybeText,
    text,
});

const retireModel = z.object({
    comparedWith: text,
    isComparable: flag,
    keepRate: rate,
    liveTransferNotes: texts,
    reason: maybeText,
    remainingDays: text,
    switchCost: text,
    switchRate: rate,
    verdict: text,
});

export const accountFiguresSchema: z.ZodType<AccountFigures> = z.object({
    account: accountFromStateModelSchema,
    atRisk: atRisk.nullable(),
    chain: chainModel,
    expected: z.object({ amount: text, margin: maybeText }),
    nextPayout: nextPayoutViewSchema,
    retire: retireModel,
});

export function finishedFiguresOf(
    columns: AccountValueColumns | undefined,
    views: null | OutlookViews,
): AccountFigures | null {
    if (
        columns?.expectedPayouts.kind !== ExpectedPayoutsKind.Ready ||
        columns.atRisk?.kind === AtRiskKind.AtLeast ||
        views?.account.kind !== AccountFromStateViewKind.Ready ||
        views.chain.kind !== ChainPositionViewKind.Ready ||
        views.retire.kind !== RetireViewKind.Ready
    ) {
        return null;
    }
    const { expectedPayouts } = columns;
    return {
        account: views.account.model,
        atRisk: columns.atRisk,
        chain: views.chain.model,
        expected: {
            amount: expectedPayouts.amount,
            margin: expectedPayouts.margin,
        },
        nextPayout: columns.nextPayout,
        retire: views.retire.model,
    };
}

export function isOutlookPending(views: OutlookViews): boolean {
    return (
        views.account.kind === AccountFromStateViewKind.Pending ||
        views.chain.kind === ChainPositionViewKind.Pending ||
        views.retire.kind === RetireViewKind.Pending
    );
}

export function shownOutlookOf(
    views: OutlookViews,
    last: AccountFigures | null,
): OutlookViews {
    if (last === null) return views;
    return {
        account:
            views.account.kind === AccountFromStateViewKind.Pending
                ? { kind: AccountFromStateViewKind.Ready, model: last.account }
                : views.account,
        chain:
            views.chain.kind === ChainPositionViewKind.Pending
                ? { kind: ChainPositionViewKind.Ready, model: last.chain }
                : views.chain,
        retire:
            views.retire.kind === RetireViewKind.Pending
                ? { kind: RetireViewKind.Ready, model: last.retire }
                : views.retire,
    };
}

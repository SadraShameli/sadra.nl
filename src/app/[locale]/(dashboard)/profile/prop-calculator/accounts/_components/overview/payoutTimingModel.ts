import {
    compareText,
    sampleAdequacy,
    SampleKind,
    type SampleLevel,
} from '~/lib/prop-accounts/core';
import {
    type PayoutTiming,
    type PlanPayoutTiming,
    type SampledEstimate,
} from '~/lib/prop-accounts/metrics';
import { type SampleThresholds } from '~/lib/prop-calculator/advisor';

import { type OverviewText } from './OverviewText';

export interface PayoutTimingCardModel {
    readonly explanation: string;
    readonly rows: readonly PayoutTimingRow[];
}

export interface PayoutTimingFigure {
    readonly mean: string;
    readonly n: number;
    readonly sampleLevel: null | SampleLevel;
    readonly standardError: string;
    readonly value: null | number;
}

export interface PayoutTimingRow {
    readonly betweenPayouts: PayoutTimingFigure;
    readonly key: string;
    readonly plan: string;
    readonly toFirstPayout: PayoutTimingFigure;
    readonly unpaidNote: null | string;
}

interface PlanNames {
    of(planSerial: string): string;
}

export function payoutTimingCardOf(
    text: OverviewText,
    timing: PayoutTiming,
    names: PlanNames,
    thresholds: SampleThresholds,
): PayoutTimingCardModel {
    return {
        explanation: text.t('payoutTiming.explanation'),
        rows: timing.perPlan
            .map((plan) => payoutTimingRow(text, plan, names, thresholds))
            .toSorted((a, b) => compareText(a.plan, b.plan)),
    };
}

function days({ format, t }: OverviewText, value: number): string {
    return t('payoutTiming.days', { value: format.number(value, 1) });
}

function endedSentenceOf(
    { t }: OverviewText,
    plan: PlanPayoutTiming,
): null | string {
    return plan.endedWithoutPayout === 0
        ? null
        : t('payoutTiming.ended', { count: plan.endedWithoutPayout });
}

function figureOf(
    text: OverviewText,
    estimate: null | SampledEstimate,
    thresholds: SampleThresholds,
): PayoutTimingFigure {
    const n = estimate?.n ?? 0;
    const standardError = estimate?.standardError ?? null;
    return {
        mean:
            estimate === null
                ? text.format.notApplicable
                : days(text, estimate.value),
        n,
        sampleLevel: sampleAdequacy(SampleKind.FundedAccounts, n, thresholds),
        standardError:
            standardError === null
                ? text.format.notApplicable
                : days(text, standardError),
        value: estimate?.value ?? null,
    };
}

function payoutTimingRow(
    text: OverviewText,
    plan: PlanPayoutTiming,
    names: PlanNames,
    thresholds: SampleThresholds,
): PayoutTimingRow {
    return {
        betweenPayouts: figureOf(text, plan.betweenPayouts, thresholds),
        key: plan.planSerial,
        plan: names.of(plan.planSerial),
        toFirstPayout: figureOf(text, plan.toFirstPayout, thresholds),
        unpaidNote: unpaidNoteOf(text, plan),
    };
}

function unpaidNoteOf(
    text: OverviewText,
    plan: PlanPayoutTiming,
): null | string {
    const sentences = [
        waitingSentenceOf(text, plan),
        endedSentenceOf(text, plan),
    ].flatMap((sentence) => sentence ?? []);
    return sentences.length === 0 ? null : sentences.join('. ');
}

function waitingSentenceOf(
    { t }: OverviewText,
    plan: PlanPayoutTiming,
): null | string {
    if (plan.fundedWithoutPayout === 0 || plan.oldestUnpaidDays === null) {
        return null;
    }
    return t('payoutTiming.waiting', {
        count: plan.fundedWithoutPayout,
        days: plan.oldestUnpaidDays,
    });
}

import { compareText } from '~/lib/prop-accounts/core';
import {
    type PayoutTiming,
    type PlanPayoutTiming,
    type SampledEstimate,
} from '~/lib/prop-accounts/metrics';

import { type OverviewText } from './OverviewText';

const DAYS_WITHOUT_DECIMALS = 10;

export interface PayoutTimingCardModel {
    readonly explanation: string;
    readonly rows: readonly PayoutTimingRow[];
}

export interface PayoutTimingFigure {
    readonly mean: string;
    readonly n: number;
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
): PayoutTimingCardModel {
    return {
        explanation: text.t('payoutTiming.explanation'),
        rows: timing.perPlan
            .filter(
                (plan) =>
                    plan.toFirstPayout !== null ||
                    plan.betweenPayouts !== null ||
                    unpaidNoteOf(text, plan) !== null,
            )
            .map((plan) => payoutTimingRow(text, plan, names))
            .toSorted((a, b) => compareText(a.plan, b.plan)),
    };
}

function days({ format, t }: OverviewText, value: number): string {
    return t('payoutTiming.days', {
        value: format.number(value, value < DAYS_WITHOUT_DECIMALS ? 1 : 0),
    });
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
): PayoutTimingFigure {
    const n = estimate?.n ?? 0;
    const standardError = estimate?.standardError ?? null;
    return {
        mean:
            estimate === null
                ? text.format.notApplicable
                : days(text, estimate.value),
        n,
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
): PayoutTimingRow {
    return {
        betweenPayouts: figureOf(text, plan.betweenPayouts),
        key: plan.planSerial,
        plan: names.of(plan.planSerial),
        toFirstPayout: figureOf(text, plan.toFirstPayout),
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

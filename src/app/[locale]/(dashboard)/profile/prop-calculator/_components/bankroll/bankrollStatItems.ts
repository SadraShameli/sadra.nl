import { createElement, type ReactNode } from 'react';

import { largeCurrency } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/largeCurrency';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { MissingValue } from '~/components/MissingValue';
import { type StatStripItem } from '~/components/StatStrip';

import {
    bankrollCycleDescription,
    type BankrollCycleFigure,
    type BankrollProjectionSummary,
} from './bankrollModel';

const MOST_SHOWN = 999_000_000_000;

export function finalBankrollItems(
    { format, t }: ToolPagesText,
    summary: BankrollProjectionSummary | null,
): readonly StatStripItem[] {
    return [
        {
            id: 'final-bankroll-p10',
            label: t('bankroll.growth.finalBad'),
            value: readyValue(summary, (ready) =>
                format.currency(ready.finalCashP10),
            ),
        },
        {
            id: 'final-bankroll-p50',
            label: t('bankroll.growth.finalMiddle'),
            value: readyValue(summary, (ready) =>
                format.currency(ready.finalCashP50),
            ),
        },
        {
            id: 'final-bankroll-p90',
            label: t('bankroll.growth.finalGood'),
            value: readyValue(summary, (ready) =>
                format.currency(ready.finalCashP90),
            ),
        },
    ];
}

export function growthStatItems(
    { format, t }: ToolPagesText,
    summary: BankrollProjectionSummary | null,
): readonly StatStripItem[] {
    return [
        {
            id: 'multiple',
            label: t('bankroll.growth.multiple'),
            value: readyValue(summary, (ready) =>
                ready.multiple === null
                    ? createElement(MissingValue)
                    : format.multiple(ready.multiple),
            ),
        },
        {
            id: 'measured-cycle-days',
            label: t('bankroll.growth.measuredCycleDays'),
            value: readyValue(summary, (ready) =>
                ready.measuredCycleDays === null
                    ? createElement(MissingValue)
                    : format.number(ready.measuredCycleDays, 1),
            ),
        },
    ];
}

export function ownGrowthItem(
    text: ToolPagesText,
    figure: BankrollCycleFigure,
    missingReason: string,
): StatStripItem {
    const { t } = text;
    return {
        caption: t('bankroll.growth.ownCaption', {
            cycle: bankrollCycleDescription(text, figure),
        }),
        id: 'own-growth',
        label: t('bankroll.growth.own'),
        value:
            figure.quantity.value === null
                ? createElement(MissingValue, { reason: missingReason })
                : ownGrowthText(text, figure.quantity.value),
    };
}

export function ownGrowthText(
    { format }: ToolPagesText,
    amount: number,
): string {
    return amount > MOST_SHOWN
        ? `>${format.compactCurrency(MOST_SHOWN)}`
        : largeCurrency(format, amount);
}

export function readyValue<T, TValue = ReactNode>(
    data: null | T,
    format: (ready: T) => TValue,
): null | TValue {
    return data === null ? null : format(data);
}

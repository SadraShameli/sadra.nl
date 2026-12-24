import { createElement, type ReactNode } from 'react';

import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { MissingValue } from '~/components/MissingValue';
import { type StatStripItem } from '~/components/StatStrip';

import { type BankrollProjectionSummary } from './bankrollModel';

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
                    : `${format.fixed(ready.multiple, 2)}x`,
            ),
        },
        {
            id: 'measured-cycle-days',
            label: t('bankroll.growth.measuredCycleDays'),
            value: readyValue(summary, (ready) =>
                ready.measuredCycleDays === null
                    ? createElement(MissingValue)
                    : format.fixed(ready.measuredCycleDays, 1),
            ),
        },
    ];
}

export function readyValue<T, TValue = ReactNode>(
    data: null | T,
    format: (ready: T) => TValue,
): null | TValue {
    return data === null ? null : format(data);
}

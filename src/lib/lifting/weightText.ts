import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import { type UnitWeight } from '~/lib/lifting/types';

import { WeightUnit } from './format';

const SHOWN_DECIMALS = 2;

export function readWeight(
    text: string,
    unit: UnitWeight,
    storedKg?: null | number,
): null | number {
    if (text.trim() === '') return null;
    return storedKg != null && writeWeight(storedKg, unit) === text
        ? storedKg
        : WeightUnit.fromDisplay(Number(text), unit);
}

export function weightTextSchema(heaviestKg: number, unit: UnitWeight) {
    const max = Math.floor(WeightUnit.toDisplay(heaviestKg, unit));
    return z
        .string()
        .refine((text) => text.trim() === '' || Number(text) > 0, {
            abort: true,
            error: errorText('validation.enterPositiveNumber'),
        })
        .refine((text) => Number(text) <= max, {
            error: errorText('validation.atMost', { max }),
        });
}

export function writeWeight(
    kg: null | number | undefined,
    unit: UnitWeight,
): string {
    return kg == null
        ? ''
        : String(
              Number(WeightUnit.toDisplay(kg, unit).toFixed(SHOWN_DECIMALS)),
          );
}

import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import { CENTS_PER_DOLLAR } from '~/lib/prop-calculator/core';

const LARGEST_SHOWN_CENTS = 1_000_000_000;

export function formCentsSchema({
    max,
    min,
}: {
    readonly max: number;
    readonly min: number;
}) {
    const notCents = errorText('validation.dollarsAndCents');
    return z
        .number({ error: notCents })
        .int({ error: notCents })
        .min(min, {
            error:
                min === 1
                    ? errorText('validation.dollarsAbove', { bound: 0 })
                    : min <= -LARGEST_SHOWN_CENTS
                      ? errorText('validation.checkValue')
                      : errorText('validation.dollarsAtLeast', {
                            min: min / CENTS_PER_DOLLAR,
                        }),
        })
        .max(max, {
            error:
                max >= LARGEST_SHOWN_CENTS
                    ? errorText('validation.dollarsTooLarge')
                    : errorText('validation.dollarsAtMost', {
                          max: max / CENTS_PER_DOLLAR,
                      }),
        });
}

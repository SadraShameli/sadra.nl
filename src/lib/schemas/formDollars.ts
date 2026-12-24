import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import { CENTS_PER_DOLLAR } from '~/lib/prop-calculator/core';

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
                    : errorText('validation.dollarsAtLeast', {
                          min: min / CENTS_PER_DOLLAR,
                      }),
        })
        .max(max, {
            error: errorText('validation.dollarsAtMost', {
                max: max / CENTS_PER_DOLLAR,
            }),
        });
}

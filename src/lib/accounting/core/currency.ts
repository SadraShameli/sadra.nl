import * as currencies from 'dinero.js/currencies';
import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';

const KNOWN_CURRENCY_CODES = new Set<string>(
    Object.values(currencies).map((c) => c.code),
);

export const currencyCodeSchema = z
    .string()
    .refine((value) => KNOWN_CURRENCY_CODES.has(value), {
        error: errorText('accounting.currencyUnknown'),
    })
    .brand('CurrencyCode');
export type CurrencyCode = z.infer<typeof currencyCodeSchema>;

export const EUR_CODE = currencyCodeSchema.parse(currencies.EUR.code);
export const USD_CODE = currencyCodeSchema.parse(currencies.USD.code);

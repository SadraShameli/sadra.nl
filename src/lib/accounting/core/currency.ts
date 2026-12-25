import * as currencies from 'dinero.js/currencies';
import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';

export const CURRENCY_CODES: readonly string[] = Object.values(currencies)
    .map(({ code }) => code)
    .toSorted((a, b) => a.localeCompare(b));

const KNOWN_CURRENCY_CODES = new Set(CURRENCY_CODES);

export const currencyCodeSchema = z
    .string()
    .refine((value) => KNOWN_CURRENCY_CODES.has(value), {
        error: errorText('accounting.currencyUnknown'),
    })
    .brand('CurrencyCode');
export type CurrencyCode = z.infer<typeof currencyCodeSchema>;

export const EUR_CODE = currencyCodeSchema.parse(currencies.EUR.code);
export const USD_CODE = currencyCodeSchema.parse(currencies.USD.code);

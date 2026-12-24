import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import {
    ExplainedError,
    explanationOf,
} from '~/lib/accounting/core/ExplainedError';
import {
    ApiError,
    payloadFromResponse,
} from '~/lib/accounting/providers/eboekhouden/errors';
import { MoneybirdApiError } from '~/lib/accounting/providers/moneybird/errors';
import { failureOf } from '~/lib/accounting/runs/failureOf';
import { errorText } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';

const inDutch = errorTextIn(Locale.Dutch);

describe('ExplainedError', () => {
    it('keeps an English message for the books and the logs, and a translated one for the screen', () => {
        const error = new ExplainedError(
            errorText('accounting.csvColumnMissing', {
                column: 'Amount',
                label: 'Rise',
            }),
        );

        expect(error.message).toBe(
            'Rise CSV is missing expected column "Amount"',
        );
        expect(inDutch(explanationOf(error))).toBe(
            'In de CSV van Rise ontbreekt de kolom "Amount"',
        );
    });

    it('passes the text of a provider on as it came', () => {
        expect(explanationOf(new Error('Rejected credentials'))).toBe(
            'Rejected credentials',
        );
    });

    it('explains a failed parse per field, in the language of the reader', () => {
        const { error } = z
            .object({ currency: currencyCodeSchema, sent: currencyCodeSchema })
            .safeParse({ currency: 'XYZ', sent: 'QQQ' });

        expect(errorTextIn(Locale.English)(explanationOf(error))).toBe(
            'currency: Not a known ISO 4217 currency code; sent: Not a known ISO 4217 currency code',
        );
        expect(inDutch(explanationOf(error))).toBe(
            'currency: Geen bekende ISO 4217-valutacode; sent: Geen bekende ISO 4217-valutacode',
        );
    });

    it('frames what Moneybird answers in the language of the reader', () => {
        const error = new MoneybirdApiError(401, { error: 'invalid_token' });

        expect(error.message).toBe(
            'Moneybird API error (status=401): invalid_token',
        );
        expect(inDutch(explanationOf(error))).toBe(
            'Moneybird gaf een fout (status 401): invalid_token',
        );
    });

    it.each([
        ['a link', '<a href="/x?state=hidden0value">retry</a>'],
        [
            'a field cut off halfway',
            `{"detail":"${'x'.repeat(150)}","token":"hidden0value${'y'.repeat(60)}"}`,
        ],
    ])(
        'stays readable without its secret when Moneybird answers with %s',
        (_name, body) => {
            const { error, errorText: keyed } = failureOf(
                explanationOf(new MoneybirdApiError(500, body)),
            );

            expect(error).toContain('Moneybird API error (status=500)');
            expect(inDutch(keyed ?? '')).toContain(
                'Moneybird gaf een fout (status 500)',
            );
            expect(`${error}${keyed}`).not.toContain('hidden0value');
        },
    );

    it('leaves the secret out of what eBoekhouden answers', () => {
        const error = new ApiError(
            payloadFromResponse(500, 'GET /x?token=hidden0value failed'),
        );

        expect(error.message).not.toContain('hidden0value');
        expect(explanationOf(error)).not.toContain('hidden0value');
    });
});

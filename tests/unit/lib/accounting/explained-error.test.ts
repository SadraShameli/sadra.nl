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
import { withoutRawAnswers } from '~/lib/accounting/runs/withoutRawAnswers';
import { errorText, errorTextList } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import { serializeError } from '~/lib/observability/Redaction';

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
            'The column “Amount” is missing from the CSV file of Rise.',
        );
        expect(inDutch(explanationOf(error))).toBe(
            'In het CSV-bestand van Rise ontbreekt de kolom “Amount”.',
        );
    });

    it.each([
        [
            'a failure without a text of its own',
            new Error('Rejected credentials'),
            'Er ging iets onverwachts mis. Herlaad de pagina en probeer het opnieuw.',
        ],
        [
            'a provider that does not answer',
            new TypeError('fetch failed'),
            'Er kwam geen antwoord. Probeer het later opnieuw.',
        ],
    ])('never shows the words of the program: %s', (_name, error, shown) => {
        expect(inDutch(explanationOf(error))).toBe(shown);
    });

    it('explains a failed parse in the language of the reader', () => {
        const known = z
            .object({ currency: currencyCodeSchema })
            .safeParse({ currency: 'XYZ' });
        const unknown = z.object({ id: z.number() }).safeParse({ id: 'x' });

        expect(inDutch(explanationOf(known.error))).toBe(
            'Deze valuta is niet bekend. Gebruik een code zoals EUR of USD.',
        );
        expect(inDutch(explanationOf(unknown.error))).toBe(
            'De gegevens hebben een andere vorm dan verwacht en konden niet worden gelezen.',
        );
    });

    it('says what to do in the language of the reader and keeps the answer for the log', () => {
        const error = new MoneybirdApiError(401, { error: 'invalid_token' });

        expect(inDutch(explanationOf(error))).toBe(
            'Moneybird weigert de sleutel. Bewerk de koppeling en vul een nieuwe sleutel in.',
        );
        expect(serializeError(error)).toMatchObject({
            cause: { message: 'invalid_token (status=401)' },
        });
    });

    it('names a blocked ledger account', () => {
        const error = new ApiError(
            payloadFromResponse(400, {
                code: 'MUTA_014',
                title: 'The ledger account is blocked for new bookings',
            }),
        );

        expect(inDutch(explanationOf(error))).toBe(
            'Deze grootboekrekening is geblokkeerd in eBoekhouden. Kies een andere grootboekrekening.',
        );
    });

    it('rewrites the raw answer that an earlier import stored', () => {
        const stored = errorText('accounting.runLog.connectFailed', {
            label: 'eBoekhouden',
            reason: errorTextList(
                ['[invalid_token] The API token is not valid (status=401)'],
                '',
            ),
        });

        expect(withoutRawAnswers(inDutch(stored), inDutch)).toBe(
            'Geen verbinding met eBoekhouden, dus deze poging heeft niets geboekt. Wat al geboekt was, blijft geboekt. eBoekhouden weigert de sleutel. Bewerk de koppeling en vul een nieuwe sleutel in.',
        );
    });

    it('keeps the words of the provider in a refusal that an earlier import stored', () => {
        expect(
            withoutRawAnswers(
                '[MUTA_020] The VAT code is not valid (status=422)',
                inDutch,
            ),
        ).toBe(
            'eBoekhouden accepteert dit niet. Controleer de grootboekrekening, de btw-code, de datum en het bedrag. eBoekhouden meldt: “The VAT code is not valid”.',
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

            expect(error).toContain('Moneybird cannot be reached');
            expect(inDutch(keyed ?? '')).toContain(
                'Moneybird is nu niet bereikbaar',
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

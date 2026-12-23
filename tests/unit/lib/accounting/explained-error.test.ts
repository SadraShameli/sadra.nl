import { describe, expect, it } from 'vitest';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import {
    ExplainedError,
    explanationOf,
} from '~/lib/accounting/core/ExplainedError';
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

    it('never leaks an encoded message out of a failed parse', () => {
        const { error } = currencyCodeSchema.safeParse('XYZ');

        expect(explanationOf(error)).toContain(
            '"Not a known ISO 4217 currency code"',
        );
        expect(explanationOf(error)).not.toContain('error-text:');
    });
});

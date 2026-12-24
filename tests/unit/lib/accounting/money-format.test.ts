import { describe, expect, it } from 'vitest';

import {
    currencyCodeSchema,
    EUR_CODE,
    USD_CODE,
} from '~/lib/accounting/core/currency';
import { ConversionNote } from '~/lib/accounting/core/money';
import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import { textIn } from '~/lib/i18n/textIn';

const GBP = currencyCodeSchema.parse('GBP');
const NOTE = 'accounting.labels.conversion';
const ENGLISH_NOTE = textIn(Locale.English, NOTE);
const english = localeFormat(Locale.English);
const dutch = localeFormat(Locale.Dutch);

describe('LocaleFormat.amount', () => {
    it('writes a transaction amount with its currency symbol, not a trailing code', () => {
        expect(english.amount(175, EUR_CODE)).toBe('€175.00');
        expect(english.amount(1906.86, USD_CODE)).toBe('$1,906.86');
        expect(english.amount(12.5, GBP)).toBe('£12.50');
    });

    it('writes euros exactly like the run totals do', () => {
        expect(english.amount(490.79, EUR_CODE)).toBe(english.euros(490.79));
    });

    it('keeps the currency code of a dollar that is not American', () => {
        expect(english.amount(5, 'CAD')).toBe('CA$5.00');
    });

    it('writes the same figures with Dutch separators', () => {
        expect(dutch.euros(1906.86)).toBe('€\u{A0}1.906,86');
        expect(dutch.wholeEuros(-1906)).toBe('€\u{A0}-1.906');
    });
});

describe('ConversionNote', () => {
    it('describes an ECB conversion as the source currency to EUR at the rate', () => {
        expect(
            ConversionNote.summarize(ENGLISH_NOTE, ['USD@ECB1.1188']),
        ).toEqual({
            descriptions: ['USD → EUR at 1.1188 (ECB)'],
            feeEur: 0,
        });
    });

    it('describes a euro transaction without the fee glued into the text', () => {
        expect(ConversionNote.summarize(ENGLISH_NOTE, ['EUR+fee0.00'])).toEqual(
            {
                descriptions: ['EUR, no conversion'],
                feeEur: 0,
            },
        );
    });

    it('lists each distinct conversion once and adds the fees of every leg', () => {
        expect(
            ConversionNote.summarize(ENGLISH_NOTE, [
                'EUR+fee0.25',
                'EUR+fee0.50',
                'USD@ECB1.1188',
                'USD@ECB1.1188',
            ]),
        ).toEqual({
            descriptions: ['EUR, no conversion', 'USD → EUR at 1.1188 (ECB)'],
            feeEur: 0.75,
        });
    });

    it('describes the stored notes in Dutch without changing them', () => {
        expect(
            ConversionNote.summarize(textIn(Locale.Dutch, NOTE), [
                'USD@ECB1.1188',
                'EUR+fee0.25',
            ]),
        ).toEqual({
            descriptions: [
                'USD → EUR tegen 1,1188 (ECB)',
                'EUR, geen omrekening',
            ],
            feeEur: 0.25,
        });
    });

    it('shows a note it does not recognise as it was stored', () => {
        expect(
            ConversionNote.summarize(ENGLISH_NOTE, ['manual adjustment']),
        ).toEqual({
            descriptions: ['manual adjustment'],
            feeEur: 0,
        });
    });

    it('writes the same note strings the bookings already carry', () => {
        expect(ConversionNote.ecb(USD_CODE, 1.11884).toString()).toBe(
            'USD@ECB1.1188',
        );
        expect(ConversionNote.eur(0.5).toString()).toBe('EUR+fee0.50');
        expect(ConversionNote.unsupported(GBP).toString()).toBe(
            'unsupported currency GBP',
        );
    });
});

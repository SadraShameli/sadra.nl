import { describe, expect, it } from 'vitest';

import { eventChangeTexts } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/eventChangeText';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

describe('eventChangeTexts', () => {
    it.each([
        [Locale.English, ['From Eval to Funded', 'Round changed']],
        [Locale.Dutch, ['Van Eval naar Funded', 'Ronde gewijzigd']],
    ])(
        'names the changes in words, never a field or an id (%s)',
        (locale, expected) => {
            expect(
                eventChangeTexts(
                    textIn(locale, 'propAccountDetail'),
                    textIn(locale, 'propAccounts'),
                    [
                        { field: 'stage', from: 'eval', to: 'funded' },
                        { field: 'roundId', from: null, to: 'e2c8affe' },
                    ],
                ),
            ).toEqual(expected);
        },
    );

    it('says one thing once and keeps an unknown field out of the text', () => {
        expect(
            eventChangeTexts(
                textIn(Locale.English, 'propAccountDetail'),
                textIn(Locale.English, 'propAccounts'),
                [
                    { field: 'snapshot.asOf', from: '2026-12-01', to: null },
                    { field: 'snapshot.balanceCents', from: 100, to: null },
                    { field: 'somethingOld', from: 1, to: 2 },
                ],
            ),
        ).toEqual(['Balance deleted', 'Details changed']);
    });

    it('calls a changed balance corrected, once for all of its fields', () => {
        expect(
            eventChangeTexts(
                textIn(Locale.English, 'propAccountDetail'),
                textIn(Locale.English, 'propAccounts'),
                [
                    { field: 'snapshot.balanceCents', from: 100, to: 200 },
                    { field: 'snapshot.tradingDays', from: 1, to: 2 },
                ],
            ),
        ).toEqual(['Balance corrected']);
    });
});

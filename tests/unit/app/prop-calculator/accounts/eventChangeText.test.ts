import { describe, expect, it } from 'vitest';

import { eventChangeTexts } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/eventChangeText';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { type AccountEventChange, AccountEventKind } from '~/lib/prop-accounts';

function archiveTextsOf(to: null | string): readonly string[] {
    return eventChangeTexts(
        textIn(Locale.English, 'propAccountDetail'),
        textIn(Locale.English, 'propAccounts'),
        editedWith([{ field: 'archivedAt', from: null, to }]),
    );
}

function editedWith(
    changes: readonly AccountEventChange[],
    kind = AccountEventKind.Edited,
) {
    return { detail: { changes }, kind };
}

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
                    editedWith([
                        { field: 'stage', from: 'eval', to: 'funded' },
                        { field: 'roundId', from: null, to: 'e2c8affe' },
                    ]),
                ),
            ).toEqual(expected);
        },
    );

    it('says one thing once and keeps an unknown field out of the text', () => {
        expect(
            eventChangeTexts(
                textIn(Locale.English, 'propAccountDetail'),
                textIn(Locale.English, 'propAccounts'),
                editedWith([
                    { field: 'snapshot.asOf', from: '2026-12-01', to: null },
                    { field: 'snapshot.balanceCents', from: 100, to: null },
                    { field: 'somethingOld', from: 1, to: 2 },
                ]),
            ),
        ).toEqual(['Balance deleted', 'Details changed']);
    });

    it('calls a changed balance corrected, once for all of its fields', () => {
        expect(
            eventChangeTexts(
                textIn(Locale.English, 'propAccountDetail'),
                textIn(Locale.English, 'propAccounts'),
                editedWith([
                    { field: 'snapshot.balanceCents', from: 100, to: 200 },
                    { field: 'snapshot.tradingDays', from: 1, to: 2 },
                ]),
            ),
        ).toEqual(['Balance corrected']);
    });

    it('leaves out a change of status under an event that already names it', () => {
        const changes = [{ field: 'status', from: 'active', to: 'busted' }];
        const textsOf = (kind: AccountEventKind) =>
            eventChangeTexts(
                textIn(Locale.English, 'propAccountDetail'),
                textIn(Locale.English, 'propAccounts'),
                editedWith(changes, kind),
            );
        expect(textsOf(AccountEventKind.Busted)).toEqual([]);
        expect(textsOf(AccountEventKind.Edited)).toEqual(['Status changed']);
    });

    it('says when an account was archived and that it was restored', () => {
        expect(archiveTextsOf('2026-11-20T17:05:00.000Z')).toEqual([
            'Archived on 20 Nov 2026',
        ]);
        expect(archiveTextsOf(null)).toEqual(['Restored from the archive']);
    });
});

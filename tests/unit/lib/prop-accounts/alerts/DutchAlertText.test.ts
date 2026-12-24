import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { messagesIn } from '~/lib/i18n/messages';
import {
    AlertKind,
    alertKindLabel,
    alertMessage,
} from '~/lib/prop-accounts/alerts';
import {
    accountsMessage,
    type AccountsPart,
    AccountStage,
    datePart,
    dollarsPart,
    percentPart,
} from '~/lib/prop-accounts/core';

import {
    ACCOUNTS_TEXT,
    DUTCH_ACCOUNTS_TEXT,
} from '../../../../stubs/accountsText';
import { DUTCH_ENGINE_TEXT } from '../../../../stubs/engineText';

const NBSP = /\u{A0}/gu;

function dutch(message: AccountsPart): string {
    return alertMessage(DUTCH_ACCOUNTS_TEXT, DUTCH_ENGINE_TEXT, {
        message,
    }).replaceAll(NBSP, ' ');
}

describe('alert text in Dutch', () => {
    it('labels every alert kind in both languages', () => {
        for (const kind of Object.values(AlertKind)) {
            for (const text of [ACCOUNTS_TEXT, DUTCH_ACCOUNTS_TEXT]) {
                const label = alertKindLabel(text, kind);
                expect(label).not.toBe('');
                expect(label).not.toContain('alertKind.');
            }
        }
    });

    it('writes the lifetime cap as whole Dutch sentences with Dutch amounts', () => {
        const message = accountsMessage('lifetimeCap.near', {
            accounts: 3,
            cap: dollarsPart(25_000),
            counted: 'none',
            left: dollarsPart(1500.5),
            received: dollarsPart(23_499.5),
            requested: 'none',
        });
        expect(dutch(message)).toBe(
            '$ 23.499,50 ontvangen van de $ 25.000 die het plan in totaal aan payouts toestaat, over je 3 accounts met dit plan, nog $ 1.500,50 over',
        );
    });

    it('puts the verb of the profit concentration in the right number', () => {
        const values = {
            firm: 'Topstep',
            recentAmount: dollarsPart(1000),
            recentCount: 1,
            recentDays: 30,
            share: percentPart(0.625),
            since: 'never',
            sinceAmount: dollarsPart(1000),
            sinceCount: 1,
            withdrawable: dollarsPart(5000),
        };
        const one = dutch(
            accountsMessage('alerts.concentratedFirmProfit.firm', {
                ...values,
                accounts: 1,
            }),
        );
        const two = dutch(
            accountsMessage('alerts.concentratedFirmProfit.firm', {
                ...values,
                accounts: 2,
            }),
        );
        expect(one).toBe(
            'Topstep: 1 funded account staat op winst met $ 5.000 opneembaar (62,5% van alles wat je bij je firms kunt opnemen); 1 uitbetaald in de laatste 30 dagen ($ 1.000), 1 uitbetaald in totaal (er is geen overgang naar live vastgelegd voor deze firm) ($ 1.000).',
        );
        expect(two).toContain('2 funded accounts staan op winst');
    });

    it('names the stage and the date in Dutch', () => {
        const message = accountsMessage('alerts.staleSnapshot.beforeSession', {
            asOf: datePart('2026-05-04'),
            session: datePart('2026-05-05'),
            stage: AccountStage.Eval,
        });
        expect(dutch(message)).toBe(
            'De snapshot van 4 mei 2026 is van voor de laatste handelssessie op 5 mei 2026; voer het saldo van vandaag in voordat je de sizing voor dit evaluatieaccount bepaalt',
        );
    });

    it('covers every message of the catalog with a translation of its own', () => {
        const english = messagesIn(Locale.English).propAccounts;
        const translated = messagesIn(Locale.Dutch).propAccounts;
        for (const group of ['alerts', 'lifetimeCap', 'nextSlot'] as const) {
            const same = flat(english[group]).filter(([key, text]) =>
                flat(translated[group]).some(
                    ([otherKey, other]) => otherKey === key && other === text,
                ),
            );
            expect(same).toEqual([]);
        }
    });
});

function flat(source: object, prefix = ''): (readonly [string, string])[] {
    return Object.entries(source).flatMap(
        ([key, value]: [string, unknown]): (readonly [string, string])[] =>
            typeof value === 'object' && value !== null
                ? flat(value, `${prefix}${key}.`)
                : [[`${prefix}${key}`, String(value)]],
    );
}

import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import { realizedSampleNoteOf } from '~/lib/prop-accounts/bankroll';
import { accountsPartText } from '~/lib/prop-accounts/core';
import { dollars, fraction } from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import {
    bankrollPolicyText,
    projectionAssumptionsText,
    PurchaseCostKind,
    PurchaseLimitKind,
    PurchaseOutlookKind,
    purchaseOutlookText,
    WaitingLimitKind,
} from '~/lib/prop-calculator/portfolioTimeline';

import { DUTCH_ACCOUNTS_TEXT } from '../../../stubs/accountsText';
import { DUTCH_ENGINE_TEXT } from '../../../stubs/engineText';

describe('the projection texts in Dutch', () => {
    it('write the assumptions of both phases with Dutch figures', () => {
        expect(
            projectionAssumptionsText(DUTCH_ENGINE_TEXT, {
                evaluation: {
                    rewardRisk: 2.5,
                    risks: [1000, 500],
                    tradesPerDay: 2,
                },
                funded: { rewardRisk: 2, risks: null, tradesPerDay: 1 },
                horizonDays: 63,
                winrate: 0.435,
            }),
        ).toBe(
            'Gaat uit van een winstpercentage van 43,5%, een reward:risk van 2,5:1 in de evaluatie en 2:1 in funded, $\u{A0}1.000, daarna $\u{A0}500 risico per trade in de evaluatie en een risico dat de resterende ruimte volgt in funded, hoogstens 2 trades per dag in de evaluatie en 1 in funded, over 63 handelsdagen.',
        );
    });

    it('write the buying policy and why nothing is bought', () => {
        const policy = {
            accountLimit: 3,
            isDefaultLimit: false,
            liveTransferHazard: fraction(0.1),
            purchase: {
                available: dollars(100),
                cost: PurchaseCostKind.Activation,
                kind: PurchaseOutlookKind.Nothing,
                limit: PurchaseLimitKind.MonthlyBudget,
                needed: dollars(149),
            },
            waitingLimit: { kind: WaitingLimitKind.Idle, sessions: 5 },
        } as const;
        const text = bankrollPolicyText(DUTCH_ENGINE_TEXT, policy);
        expect(text).toContain('binnen 3, de capaciteit die je hebt ingesteld');
        expect(text).toContain('5 sessies wacht');
        expect(text).toContain('een kans van 10,0%');
        expect(purchaseOutlookText(DUTCH_ENGINE_TEXT, policy)).toBe(
            'Er wordt niets gekocht: $\u{A0}100 per maand dekt de activatie van $\u{A0}149 niet, dus een geslaagde evaluatie kan nooit worden geactiveerd.',
        );
    });

    it('write a share no trial showed as a bound', () => {
        const { simulatedShare } = localeFormat(Locale.Dutch);
        expect(simulatedShare(0, 2000)).toBe('onder 0,15%');
        expect(simulatedShare(1, 2000)).toBe('boven 99,85%');
        expect(simulatedShare(0.4, 2000)).toBe('40,0%');
        expect(simulatedShare(0, 0)).toBe('n.v.t.');
    });

    it('write a sample that is too small', () => {
        const note = realizedSampleNoteOf([100, -50], {
            ...DEFAULT_RULEBOOK.samples,
            minEvalAttempts: 5,
        });
        expect(
            note === null
                ? null
                : accountsPartText(DUTCH_ACCOUNTS_TEXT, note.message),
        ).toBe(
            '2 beëindigde pogingen (gekopieerde accounts tellen één keer) zijn minder dan je minimum van 5, te weinig om te zeggen of er een edge is',
        );
    });
});

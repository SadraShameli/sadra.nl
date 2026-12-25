import { describe, expect, it } from 'vitest';

import {
    BANKROLL_NUMBERS,
    BankrollListId,
    BankrollNumberId,
    bankrollQuery,
    type BankrollTexts,
    bankrollTextsFrom,
    type BankrollValues,
    bankrollValuesOf,
    isBankrollTextRefused,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/bankrollFields';
import { BankrollUrlParameter } from '~/lib/schemas/bankrollUrlParameter';

const EMPTY = bankrollTextsFrom(new URLSearchParams());

function read(texts: Partial<BankrollTexts>): BankrollValues {
    return bankrollValuesOf(textsWith(texts));
}

function textsWith(texts: Partial<BankrollTexts>): BankrollTexts {
    return { ...EMPTY, ...texts };
}

describe('the fields of the bankroll page', () => {
    it.each([
        [BankrollNumberId.Bankroll, '-10'],
        [BankrollNumberId.Bankroll, '0'],
        [BankrollNumberId.HorizonDays, '99999'],
        [BankrollNumberId.HorizonDays, '12.5'],
        [BankrollNumberId.LossThreshold, '700'],
        [BankrollNumberId.Reinvest, '900'],
        [BankrollNumberId.Attempts, '-3'],
        [BankrollNumberId.Capacity, 'abc'],
        [BankrollNumberId.RiskB, '-1'],
        [BankrollListId.Risks, '200, x'],
        [BankrollListId.Budgets, '1,2,3,4,5,6,7,8,9,10,11'],
    ] as const)('refuses the impossible %s of %s', (id, text) => {
        expect(isBankrollTextRefused(textsWith({ [id]: text }), id)).toBe(true);
    });

    it.each(['abc', '-5', '0', 'NaN', 'Infinity', '1e400'])(
        'drops the unreadable or impossible %s from a link, per value',
        (raw) => {
            const parameters = new URLSearchParams({
                [BankrollUrlParameter.Capacity]: raw,
                [BankrollUrlParameter.CompareMultipleB]: raw,
                [BankrollUrlParameter.CycleDays]: raw,
                [BankrollUrlParameter.HorizonDays]: '180',
                [BankrollUrlParameter.LossThreshold]: raw,
                [BankrollUrlParameter.RoundBudget]: raw,
                [BankrollUrlParameter.Start]: raw,
            });
            const values = bankrollValuesOf(bankrollTextsFrom(parameters));
            expect(values).toMatchObject({
                bankroll: null,
                capacity: null,
                cycleDaysA: null,
                cycleMultipleB: null,
                horizonDays: 180,
                lossThreshold: null,
                roundBudget: null,
            });
        },
    );

    it('accepts the edges of the ranges: half the loss risk, no payout delay, nothing or everything used again', () => {
        expect(
            read({ [BankrollNumberId.LossThreshold]: '50' }).lossThreshold,
        ).toBe(0.5);
        expect(
            read({ [BankrollNumberId.LossThreshold]: '60' }).lossThreshold,
        ).toBeNull();
        expect(
            read({ [BankrollNumberId.PayoutLagDays]: '0' }).payoutLagDays,
        ).toBe(0);
        expect(
            read({ [BankrollNumberId.Reinvest]: '0' }).reinvestFraction,
        ).toBe(0);
        expect(
            read({ [BankrollNumberId.Reinvest]: '100' }).reinvestFraction,
        ).toBe(1);
    });

    it('writes no key for the empty page and has a key of its own for every value', () => {
        expect(bankrollQuery(EMPTY)).toBe('');
        const keys = Object.values(BANKROLL_NUMBERS).flatMap(
            ({ parameters }) => parameters,
        );
        expect(new Set(keys).size).toBe(keys.length);
        expect(new Set(keys)).toEqual(
            new Set(Object.values(BankrollUrlParameter)),
        );
    });

    it('refuses no empty field and reads it as nothing', () => {
        for (const id of [
            ...Object.values(BankrollNumberId),
            ...Object.values(BankrollListId),
        ]) {
            expect(isBankrollTextRefused(EMPTY, id)).toBe(false);
        }
        expect(Object.values(bankrollValuesOf(EMPTY))).toEqual(
            Object.values(bankrollValuesOf(EMPTY)).map(() => null),
        );
    });

    it('reads percentages as fractions and rounds money down to whole cents', () => {
        const values = bankrollValuesOf(
            textsWith({
                [BankrollListId.Risks]: '199.999, 300.005',
                [BankrollNumberId.Bankroll]: '5000.129',
                [BankrollNumberId.LossThreshold]: '10',
                [BankrollNumberId.Reinvest]: '50',
            }),
        );
        expect(values.lossThreshold).toBe(0.1);
        expect(values.reinvestFraction).toBe(0.5);
        expect(values.bankroll).toBe(5000.12);
        expect(values.risks).toEqual([199.99, 300]);
    });

    it('keeps every shared value through the page link', () => {
        const texts = textsWith({
            [BankrollNumberId.Bankroll]: '5000',
            [BankrollNumberId.Capacity]: '3',
            [BankrollNumberId.CycleDaysA]: '60',
            [BankrollNumberId.CycleDaysB]: '30',
            [BankrollNumberId.CycleMultipleA]: '5',
            [BankrollNumberId.CycleMultipleB]: '1.5',
            [BankrollNumberId.HorizonDays]: '180',
            [BankrollNumberId.LossThreshold]: '7',
            [BankrollNumberId.MonthlyBudget]: '2000',
            [BankrollNumberId.PayoutLagDays]: '0',
            [BankrollNumberId.Reinvest]: '55',
            [BankrollNumberId.RoundBudget]: '1000',
        });
        const query = new URLSearchParams(bankrollQuery(texts));
        expect(bankrollTextsFrom(query)).toEqual(texts);
        expect(query.get(BankrollUrlParameter.LossThreshold)).toBe('0.07');
    });

    it('leaves a refused value out of the link', () => {
        expect(
            bankrollQuery(textsWith({ [BankrollNumberId.Bankroll]: '-10' })),
        ).toBe('');
    });

    it('still reads the start bankroll and the cycles of older links', () => {
        const texts = bankrollTextsFrom(
            new URLSearchParams({
                [BankrollUrlParameter.CompareDaysA]: '45',
                [BankrollUrlParameter.CompareMultipleA]: '3',
                [BankrollUrlParameter.Start]: '2500',
            }),
        );
        expect(texts[BankrollNumberId.Bankroll]).toBe('2500');
        expect(texts[BankrollNumberId.CycleDaysA]).toBe('45');
        expect(texts[BankrollNumberId.CycleMultipleA]).toBe('3');
    });

    it('gives every example inside its own range', () => {
        for (const { example, rule } of Object.values(BANKROLL_NUMBERS)) {
            expect(Number(example)).toBeGreaterThanOrEqual(rule.min);
            expect(Number(example)).toBeLessThanOrEqual(rule.max);
        }
    });
});

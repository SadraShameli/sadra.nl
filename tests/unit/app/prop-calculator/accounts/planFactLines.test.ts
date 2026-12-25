import { describe, expect, it } from 'vitest';

import { planFactLinesOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/CalculationNotes';

describe('planFactLinesOf', () => {
    it('says once what holds for every plan and names only the plans that differ', () => {
        expect(
            planFactLinesOf([
                { facts: ['New account', 'Payouts of $1,000'], plan: 'Alpha' },
                {
                    facts: [
                        'New account',
                        'Payouts of $1,000',
                        'At most 5 payouts',
                    ],
                    plan: 'Bravo',
                },
            ]),
        ).toEqual([
            'New account. Payouts of $1,000.',
            'Bravo: At most 5 payouts.',
        ]);
    });

    it('has nothing to say without plans', () => {
        expect(planFactLinesOf([])).toEqual([]);
    });
});

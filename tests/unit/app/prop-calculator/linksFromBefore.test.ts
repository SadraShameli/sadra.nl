import { describe, expect, it } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { SizingMode } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import { decodeState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/urlState';
import { ALL_FIRMS, FirmId } from '~/lib/prop-calculator';

const LINK_FROM_BEFORE =
    'firm=apex&plan=apex-50000-eod&wr=0.550&rr=1.50&tpd=3&mode=percent&rd=250&rp=1.250&seed=7&trials=800&eval=20&act=10&linkAct=0&msub=0&rstd=0&comm=2.5';

describe('a shared link or saved scenario from before the new form', () => {
    it('still fills in every input it holds', () => {
        const state = decodeState(
            new URLSearchParams(LINK_FROM_BEFORE),
            ALL_FIRMS,
            defaultCalculatorState(),
        );
        expect(state.firm.id).toBe(FirmId.Apex);
        expect(state.plan.label).toBe('$50K · EOD trailing');
        expect(state).toMatchObject({
            activationDiscountPercent: 10,
            commissionPerRoundTrip: 2.5,
            evalDiscountPercent: 20,
            riskPercent: 1.25,
            rrRatio: 1.5,
            seed: 7,
            sizingMode: SizingMode.Percent,
            tradesPerDay: 3,
            trials: 800,
            winrate: 0.55,
        });
    });
});

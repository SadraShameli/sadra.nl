import { describe, expect, it } from 'vitest';

import { describeFirstPayoutGate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/firstPayoutGate';
import {
    dollars,
    FirmId,
    FundedNextVariant,
    MffuVariant,
    type Plan,
    type PlanId,
} from '~/lib/prop-calculator';
import { findFirm } from '~/lib/prop-calculator/firms';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { TOOLS_TEXT } from '../../../stubs/toolsText';

function planFor(planId: PlanId): Plan {
    const plan = findFirm(planId.firm)?.findPlan(planId);
    if (!plan) throw new Error(`plan not found: ${JSON.stringify(planId)}`);
    return plan;
}

const legacy = planFor({
    accountSize: 50_000,
    firm: FirmId.FundedNext,
    variant: FundedNextVariant.Legacy,
});

const mffPro = planFor({
    accountSize: 50_000,
    firm: FirmId.Mffu,
    variant: MffuVariant.Pro,
});

describe('describeFirstPayoutGate', () => {
    it("shows MFF Pro's calendar-day gate in its own unit and the first-payout profit gate (N-7)", () => {
        expect(describeFirstPayoutGate(TOOLS_TEXT, ENGINE_TEXT, mffPro)).toBe(
            '14 calendar days from first trade, restarting at each payout · $2,100 profit',
        );
    });

    it("shows FundedNext Legacy's $500 gate on the first payout and on every cycle as profit, not a buffer (N-42, N-93)", () => {
        expect(describeFirstPayoutGate(TOOLS_TEXT, ENGINE_TEXT, legacy)).toBe(
            '5 payout days · $500 profit · $500 per cycle',
        );
    });

    it('appends the payout buffer balance gate for FundedNext Rapid Daily (PT-73c)', () => {
        const rapidDaily = planFor({
            accountSize: 50_000,
            firm: FirmId.FundedNext,
            variant: FundedNextVariant.RapidDaily,
        });

        expect(
            describeFirstPayoutGate(TOOLS_TEXT, ENGINE_TEXT, rapidDaily),
        ).toMatch(/ · Balance of at least \$52,100$/);
    });

    it('says that every cycle needs new profit instead of naming one cent, and names no gate of $0', () => {
        const centGate = legacy.withOverrides({
            minPayoutProfit: dollars(0),
            minPayoutProfitPerCycle: dollars(0.01),
        });

        expect(describeFirstPayoutGate(TOOLS_TEXT, ENGINE_TEXT, centGate)).toBe(
            '5 payout days · New profit in every cycle',
        );
    });

    it('says there is no minimum number of days instead of None', () => {
        const noDays = legacy.withOverrides({ minDaysAfterPassForPayout: 0 });

        expect(describeFirstPayoutGate(TOOLS_TEXT, ENGINE_TEXT, noDays)).toBe(
            'No minimum number of days · $500 profit · $500 per cycle',
        );
    });
});

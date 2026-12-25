import { describe, expect, it } from 'vitest';

import {
    buildStressScenarios,
    StressScenarioKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ruleStressScenarios';
import {
    FirmId,
    FundedNextVariant,
    MffuVariant,
    type Plan,
    type PlanId,
} from '~/lib/prop-calculator';
import { findFirm } from '~/lib/prop-calculator/firms';

import { TOOLS_TEXT } from '../../../stubs/toolsText';

function planFor(planId: PlanId): Plan {
    const plan = findFirm(planId.firm)?.findPlan(planId);
    if (!plan) throw new Error(`plan not found: ${JSON.stringify(planId)}`);
    return plan;
}

function safetyNetPlan(base: Plan): Plan {
    const scenario = buildStressScenarios(base).find(
        (candidate) => candidate.kind === StressScenarioKind.SafetyNet,
    );
    if (!scenario) throw new Error('no safety net scenario');
    return scenario.plan;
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

describe('buildStressScenarios', () => {
    it('runs the baseline and four tightenings, in order', () => {
        expect(
            buildStressScenarios(mffPro).map((s) =>
                TOOLS_TEXT.t(`ruleStress.scenario.${s.kind}`),
            ),
        ).toStrictEqual([
            'Rules as they are',
            'Daily loss limit halved',
            'Your share of payouts 20% lower',
            'Required buffer 50% higher',
            'Profit target 40% higher (estimate)',
        ]);
    });

    it('raises the first-payout profit gate by 50%', () => {
        expect(safetyNetPlan(mffPro).minPayoutProfit).toBe(3150);
    });

    it("also raises FundedNext Legacy's $500 first-payout and per-cycle gates to $750 (N-42, N-93)", () => {
        const stressed = safetyNetPlan(legacy);

        expect(stressed.minPayoutProfit).toBe(750);
        expect(stressed.minPayoutProfitPerCycle).toBe(750);
    });

    it('leaves an unset per-cycle gate unset', () => {
        expect(mffPro.minPayoutProfitPerCycle).toBeNull();
        expect(safetyNetPlan(mffPro).minPayoutProfitPerCycle).toBeNull();
    });
});

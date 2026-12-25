import {
    DailyLossLimitKind,
    dollars,
    fraction,
    type Plan,
    scaleDailyLossLimit,
} from '~/lib/prop-calculator';

export enum StressScenarioKind {
    Baseline = 'baseline',
    DllHalved = 'dllHalved',
    PayoutLadder = 'payoutLadder',
    PayoutShare = 'payoutShare',
    ProfitTarget = 'profitTarget',
    QualifyingBar = 'qualifyingBar',
    SafetyNet = 'safetyNet',
}

export interface StressScenario {
    isNoOp: boolean;
    kind: StressScenarioKind;
    plan: Plan;
}

export function buildStressScenarios(basePlan: Plan): StressScenario[] {
    return [
        { isNoOp: false, kind: StressScenarioKind.Baseline, plan: basePlan },
        buildDllHalvedScenario(basePlan),
        buildLadderCutScenario(basePlan),
        buildSafetyNetScenario(basePlan),
        ...buildQualifyingBarScenario(basePlan),
    ];
}

function buildDllHalvedScenario(basePlan: Plan): StressScenario {
    const isNoOp =
        basePlan.evalDailyLossLimit.kind === DailyLossLimitKind.None &&
        basePlan.fundedDailyLossLimit.kind === DailyLossLimitKind.None;
    return {
        isNoOp,
        kind: StressScenarioKind.DllHalved,
        plan: basePlan.withOverrides({
            evalDailyLossLimit: scaleDailyLossLimit(
                basePlan.evalDailyLossLimit,
                fraction(0.5),
            ),
            fundedDailyLossLimit: scaleDailyLossLimit(
                basePlan.fundedDailyLossLimit,
                fraction(0.5),
            ),
        }),
    };
}

function buildLadderCutScenario(basePlan: Plan): StressScenario {
    if (basePlan.payoutLadder) {
        const ladder = basePlan.payoutLadder;
        return {
            isNoOp: false,
            kind: StressScenarioKind.PayoutLadder,
            plan: basePlan.withOverrides({
                payoutLadder: {
                    ...ladder,
                    steps: ladder.steps.map((step) => step * 0.8),
                },
            }),
        };
    }
    return {
        isNoOp: false,
        kind: StressScenarioKind.PayoutShare,
        plan: basePlan.withScaledTraderShare(fraction(0.8)),
    };
}

function buildQualifyingBarScenario(basePlan: Plan): StressScenario[] {
    if (basePlan.minQualifyingDayProfit !== null) {
        return [
            {
                isNoOp: false,
                kind: StressScenarioKind.QualifyingBar,
                plan: basePlan.withOverrides({
                    minQualifyingDayProfit: dollars(
                        basePlan.minQualifyingDayProfit * 1.4,
                    ),
                }),
            },
        ];
    }
    return basePlan.isInstantFunded
        ? []
        : [
              {
                  isNoOp: false,
                  kind: StressScenarioKind.ProfitTarget,
                  plan: basePlan.withOverrides({
                      profitTarget: dollars(basePlan.profitTarget * 1.4),
                  }),
              },
          ];
}

function buildSafetyNetScenario(basePlan: Plan): StressScenario {
    return {
        isNoOp: false,
        kind: StressScenarioKind.SafetyNet,
        plan: basePlan.withOverrides({
            minPayoutProfit: dollars(basePlan.minPayoutProfit * 1.5),
            minPayoutProfitPerCycle:
                basePlan.minPayoutProfitPerCycle === null
                    ? undefined
                    : dollars(basePlan.minPayoutProfitPerCycle * 1.5),
        }),
    };
}

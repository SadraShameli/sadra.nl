import {
    type CalculatorAction,
    CalculatorActionType,
    calculatorReducer,
    defaultCalculatorState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { simulatorHref } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/simulatorHref';
import { openInSimulatorActions } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolNavigation';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import {
    CENTS_PER_DOLLAR,
    type Dollars,
    effectivePayoutRequest,
    findFirm,
    type FirmId,
    type PlanOptIns,
    PolicySizing,
} from '~/lib/prop-calculator';
import {
    cappedFundedRisk,
    documentedSizingOf,
    type EnginePolicyPositionSizing,
    EvalSizingMode,
    fundedStopRuleToDayStopRule,
    type MeasuredRebuyLag,
    type RulebookParameters,
    SizingStage,
} from '~/lib/prop-calculator/advisor';
import { evalStartAccount } from '~/lib/prop-calculator/advisor/value';

export enum AccountCalculatorLinkFlag {
    EvalSizingApproximatedByLadder = 'eval-sizing-approximated-by-ladder',
    FundedRiskUnsized = 'funded-risk-unsized',
}

export interface AccountCalculatorLink {
    readonly flags: readonly AccountCalculatorLinkFlag[];
    readonly href: AppRoute;
}

export interface AccountCalculatorLinkInput {
    readonly firmId: FirmId;
    readonly measuredRebuyLag?: MeasuredRebuyLag | null;
    readonly optIns: PlanOptIns;
    readonly personalMaxRiskPerTrade: Dollars | null;
    readonly planSerial: string;
    readonly positionSizing?: EnginePolicyPositionSizing | null;
    readonly rulebook: RulebookParameters;
    readonly stage: SizingStage;
}

export function calculatorLinkForAccount(
    input: AccountCalculatorLinkInput,
): AccountCalculatorLink | null {
    const {
        measuredRebuyLag,
        optIns,
        personalMaxRiskPerTrade,
        planSerial,
        positionSizing,
        rulebook,
        stage,
    } = input;
    if (stage === SizingStage.Live) return null;
    const firm = findFirm(input.firmId);
    const plan = firm?.findPlanBySerial(planSerial);
    if (firm === undefined || plan === null || plan === undefined) return null;

    const { funded, payout, strategy } = rulebook;
    const actions: CalculatorAction[] = [
        ...openInSimulatorActions(firm, plan, optIns),
        { entries: [], type: CalculatorActionType.SetLabScenarios },
        { entries: [], type: CalculatorActionType.SetPortfolio },
        { type: CalculatorActionType.SetWinrate, value: strategy.winrate },
        { type: CalculatorActionType.SetRrRatio, value: strategy.rr },
        {
            type: CalculatorActionType.SetTradesPerDay,
            value: strategy.tradesPerDayMax,
        },
        {
            type: CalculatorActionType.SetRiskDollars,
            value: cappedFundedRisk(rulebook, personalMaxRiskPerTrade),
        },
        {
            rule: fundedStopRuleToDayStopRule(funded.stopRule),
            type: CalculatorActionType.SetDayStop,
        },
        {
            type: CalculatorActionType.SetRetainedCushion,
            value: payout.retainedCushionCents / CENTS_PER_DOLLAR,
        },
        {
            type: CalculatorActionType.SetPayoutRequestSize,
            value: effectivePayoutRequest(
                plan,
                payout.requestCents / CENTS_PER_DOLLAR,
            ),
        },
    ];
    if (
        measuredRebuyLag !== null &&
        measuredRebuyLag !== undefined &&
        measuredRebuyLag.samples > 0
    ) {
        actions.push({
            type: CalculatorActionType.SetRebuyLagDays,
            value: measuredRebuyLag.days,
        });
    }
    const flags: AccountCalculatorLinkFlag[] = [];

    if (positionSizing === null || positionSizing === undefined) {
        flags.push(AccountCalculatorLinkFlag.FundedRiskUnsized);
    } else {
        actions.push(
            {
                instrument: positionSizing.instrument,
                type: CalculatorActionType.SetInstrument,
            },
            {
                type: CalculatorActionType.SetStopPoints,
                value: positionSizing.stopPoints,
            },
        );
    }

    if (stage === SizingStage.Eval) {
        const { rungs, stopRule } = documentedSizingOf(
            evalStartAccount(plan),
            rulebook,
        ).sizing;
        if (rungs.length > 0) {
            actions.push({
                policy: {
                    ladder: rungs.map((rung) => rung.risk),
                    maxLossesPerDay: null,
                    sizing: PolicySizing.ContractCapped,
                    stopRule,
                },
                type: CalculatorActionType.SetEvalDayPolicy,
            });
        }
        if (rulebook.eval.mode === EvalSizingMode.MaxRisk) {
            flags.push(
                AccountCalculatorLinkFlag.EvalSizingApproximatedByLadder,
            );
        }
    }

    const state = actions.reduce(calculatorReducer, defaultCalculatorState());
    return {
        flags,
        href: simulatorHref(state),
    };
}

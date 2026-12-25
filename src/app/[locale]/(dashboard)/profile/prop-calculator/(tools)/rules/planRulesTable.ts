import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import {
    ContractLimitKind,
    DailyLossLimitKind,
    FirmId,
    type Plan,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';
import {
    describePlanRules,
    PlanRuleSegmentKind,
} from '~/lib/prop-calculator/describe';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

enum RuleGroupId {
    Eval = 'eval',
    Fees = 'fees',
    Funded = 'funded',
    Payouts = 'payouts',
}

export interface PlanColumn {
    readonly availability: null | string;
    readonly id: string;
    readonly name: string;
    readonly size: string;
}

export interface PlanRulesTable {
    readonly groups: readonly RuleGroup[];
    readonly plans: readonly PlanColumn[];
    readonly sizes: readonly string[];
}

export interface RuleGroup {
    readonly id: RuleGroupId;
    readonly rows: readonly RuleRow[];
    readonly title: string;
}

export interface RuleValue {
    readonly note: null | string;
    readonly text: null | string;
}

type RuleKind = Exclude<
    PlanRuleSegmentKind,
    | PlanRuleSegmentKind.Drawdown
    | PlanRuleSegmentKind.InstantFunded
    | PlanRuleSegmentKind.ResetFee
>;

interface RuleRow {
    readonly id: RuleKind;
    readonly label: string;
    readonly values: readonly RuleValue[];
}

type RuleTexts = ReadonlyMap<PlanRuleSegmentKind, string>;

const EVERY_PHASE_KINDS = [
    PlanRuleSegmentKind.EvalDrawdown,
    PlanRuleSegmentKind.FundedDrawdown,
] as const;

const FEE_KINDS: ReadonlySet<PlanRuleSegmentKind> = new Set([
    PlanRuleSegmentKind.ActivationFee,
    PlanRuleSegmentKind.MonthlyFee,
]);

const GROUP_KINDS: Readonly<Record<RuleGroupId, readonly RuleKind[]>> = {
    [RuleGroupId.Eval]: [
        PlanRuleSegmentKind.ProfitTarget,
        PlanRuleSegmentKind.EvalDrawdown,
        PlanRuleSegmentKind.EvalDailyLossLimit,
        PlanRuleSegmentKind.EvalConsistency,
        PlanRuleSegmentKind.MinTradingDays,
        PlanRuleSegmentKind.EvalContracts,
        PlanRuleSegmentKind.EvalBreach,
    ],
    [RuleGroupId.Fees]: [
        PlanRuleSegmentKind.EvalFee,
        PlanRuleSegmentKind.ActivationFee,
        PlanRuleSegmentKind.MonthlyFee,
    ],
    [RuleGroupId.Funded]: [
        PlanRuleSegmentKind.FundedDrawdown,
        PlanRuleSegmentKind.FundedDailyLossLimit,
        PlanRuleSegmentKind.FundedConsistency,
        PlanRuleSegmentKind.FundedContracts,
        PlanRuleSegmentKind.FundedBreach,
        PlanRuleSegmentKind.Conclusion,
    ],
    [RuleGroupId.Payouts]: [
        PlanRuleSegmentKind.PayoutSplit,
        PlanRuleSegmentKind.PayoutDayGate,
        PlanRuleSegmentKind.QualifyingDay,
        PlanRuleSegmentKind.FirstPayoutGate,
        PlanRuleSegmentKind.PerCyclePayoutGate,
        PlanRuleSegmentKind.PayoutBuffer,
        PlanRuleSegmentKind.MinPayoutRequest,
        PlanRuleSegmentKind.PayoutCap,
        PlanRuleSegmentKind.PayoutProfitShare,
        PlanRuleSegmentKind.PayoutLadder,
    ],
};

const GROUP_ORDER = [
    RuleGroupId.Eval,
    RuleGroupId.Funded,
    RuleGroupId.Fees,
    RuleGroupId.Payouts,
] as const;

const LABEL_SEPARATOR = ' · ';
const USUAL_VEST_SHARE = 0.95;

export function planRulesTable(
    engineText: EngineText,
    pagesText: ToolPagesText,
    firm: TradingFirm,
): PlanRulesTable {
    const texts = firm.plans.map((plan) => ruleTextsOf(engineText, plan));
    const plans = firm.plans.map((plan) =>
        planColumn(engineText, pagesText, plan),
    );
    return {
        groups: GROUP_ORDER.map((id) => ({
            id,
            rows: GROUP_KINDS[id]
                .filter((kind) => isWorthARow(kind, firm.plans, texts))
                .map((kind) => ({
                    id: kind,
                    label: pagesText.t(`rules.row.${kind}`),
                    values: firm.plans.map((plan, index) => ({
                        note: hasSameContractCounts(kind, plan)
                            ? pagesText.t('rules.sameContracts')
                            : null,
                        text: texts[index]?.get(kind) ?? null,
                    })),
                })),
            title: pagesText.t(`rules.group.${id}`),
        })),
        plans,
        sizes: [
            ...new Set(
                firm.plans
                    .map(({ accountSize }, index) => ({ accountSize, index }))
                    .toSorted((a, b) => a.accountSize - b.accountSize)
                    .map(({ index }) => plans[index]?.size ?? ''),
            ),
        ],
    };
}

function feeOf(kind: PlanRuleSegmentKind, { fees }: Plan): number {
    return kind === PlanRuleSegmentKind.ActivationFee
        ? fees.activation
        : fees.monthlySubscription;
}

function hasSameContractCounts(
    kind: PlanRuleSegmentKind,
    { contractLimits: limits }: Plan,
): boolean {
    if (limits === null) return false;
    if (kind === PlanRuleSegmentKind.EvalContracts) {
        return limits.evalMinis === limits.evalMicros;
    }
    return (
        kind === PlanRuleSegmentKind.FundedContracts &&
        limits.fundedMicros?.kind === ContractLimitKind.Flat &&
        limits.fundedMinis?.kind === ContractLimitKind.Flat &&
        limits.fundedMicros.maxContracts === limits.fundedMinis.maxContracts
    );
}

function isWorthARow(
    kind: PlanRuleSegmentKind,
    plans: readonly Plan[],
    texts: readonly RuleTexts[],
): boolean {
    return FEE_KINDS.has(kind)
        ? plans.some((plan) => feeOf(kind, plan) > 0)
        : texts.some((rules) => rules.has(kind));
}

function planColumn(
    engineText: EngineText,
    pagesText: ToolPagesText,
    plan: Plan,
): PlanColumn {
    const [size = plan.label, ...name] = plan.label.split(LABEL_SEPARATOR);
    return {
        availability: plan.isPurchasable
            ? null
            : engineText.t(`core.planAvailability.${plan.availability}`),
        id: serializePlanId(plan.id),
        name:
            plan.id.firm === FirmId.Vest
                ? vestPlanName(pagesText, plan)
                : name.join(LABEL_SEPARATOR),
        size,
    };
}

function ruleTextsOf(engineText: EngineText, plan: Plan): RuleTexts {
    const { format, t } = engineText;
    const none = t('describe.segmentValue.none');
    const texts = new Map(
        describePlanRules(engineText, plan)
            .flat()
            .filter(({ value }) => value !== format.notApplicable)
            .map(({ kind, value }) => [kind, value]),
    );
    const shared = texts.get(PlanRuleSegmentKind.Drawdown);
    if (shared !== undefined) {
        for (const kind of EVERY_PHASE_KINDS) texts.set(kind, shared);
    }
    if (plan.isInstantFunded) {
        texts.delete(PlanRuleSegmentKind.EvalDrawdown);
        texts.delete(PlanRuleSegmentKind.MinTradingDays);
    } else if (plan.minTradingDays === 0) {
        texts.set(PlanRuleSegmentKind.MinTradingDays, none);
    }
    if (
        plan.minDaysAfterPassForPayout === 0 &&
        (plan.minDaysAfterPassForPayoutPerCycle ?? 0) === 0
    ) {
        texts.delete(PlanRuleSegmentKind.QualifyingDay);
    }
    if (plan.payoutLadder) {
        texts.set(
            PlanRuleSegmentKind.PayoutLadder,
            plan.payoutLadder.steps
                .map((step) => format.wholeOrCentsCurrency(step))
                .join(', '),
        );
    }
    for (const [kind, amount] of [
        [PlanRuleSegmentKind.ActivationFee, plan.fees.activation],
        [PlanRuleSegmentKind.FirstPayoutGate, plan.minPayoutProfit],
        [PlanRuleSegmentKind.MinPayoutRequest, plan.minPayoutRequest],
        [PlanRuleSegmentKind.MonthlyFee, plan.fees.monthlySubscription],
    ] as const) {
        if (amount === 0) texts.set(kind, none);
    }
    return texts;
}

function vestPlanName({ format, t }: ToolPagesText, plan: Plan): string {
    const share = plan.payoutSplit.schedule[0]?.tiers[0]?.traderShare ?? 0;
    return [
        t('rules.vestPlan', {
            drawdown: format.percent(
                plan.drawdown.amount / plan.accountSize,
                0,
            ),
            target: format.percent(plan.profitTarget / plan.accountSize, 0),
        }),
        ...(share === USUAL_VEST_SHARE
            ? []
            : [t('rules.vestSplit', { share: format.percent(share, 0) })]),
        ...(plan.evalDailyLossLimit.kind === DailyLossLimitKind.None
            ? [t('rules.vestNoDailyLimit')]
            : []),
    ].join(', ');
}

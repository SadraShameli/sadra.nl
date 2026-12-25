import { vestPlanName } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/readablePlanName';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import {
    ContractLimitKind,
    FirmId,
    type Plan,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';
import { ONE_CENT, RetryKind, retryPath } from '~/lib/prop-calculator/core';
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

export interface RuleRow {
    readonly id: RuleKind;
    readonly label: string;
    readonly values: readonly RuleValue[];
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

type RuleTexts = ReadonlyMap<PlanRuleSegmentKind, string>;

const EVERY_PHASE_KINDS = [
    PlanRuleSegmentKind.EvalDrawdown,
    PlanRuleSegmentKind.FundedDrawdown,
] as const;

const AMOUNT_OF: ReadonlyMap<PlanRuleSegmentKind, (plan: Plan) => number> =
    new Map([
        [PlanRuleSegmentKind.ActivationFee, ({ fees }) => fees.activation],
        [PlanRuleSegmentKind.EvalFee, ({ fees }) => fees.oneTimeEval],
        [PlanRuleSegmentKind.FirstPayoutGate, (plan) => plan.minPayoutProfit],
        [PlanRuleSegmentKind.MinPayoutRequest, (plan) => plan.minPayoutRequest],
        [
            PlanRuleSegmentKind.MonthlyFee,
            ({ fees }) => fees.monthlySubscription,
        ],
    ]);

const DAILY_LIMIT_CODE = /DLL(?: Add-On)?/u;
const NO_DAILY_LIMIT_CODE = /no DLL/u;

const GROUP_KINDS: Readonly<Record<RuleGroupId, readonly RuleKind[]>> = {
    [RuleGroupId.Eval]: [
        PlanRuleSegmentKind.ProfitTarget,
        PlanRuleSegmentKind.EvalDrawdown,
        PlanRuleSegmentKind.EvalDailyLossLimit,
        PlanRuleSegmentKind.EvalConsistency,
        PlanRuleSegmentKind.MinTradingDays,
        PlanRuleSegmentKind.EvalTime,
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

export function planRulesTable(
    engineText: EngineText,
    pagesText: ToolPagesText,
    firm: TradingFirm,
): PlanRulesTable {
    const texts = firm.plans.map((plan) =>
        ruleTextsOf(engineText, pagesText, plan),
    );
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

function areFundedContractsUnknown({ contractLimits: limits }: Plan): boolean {
    return (
        limits === null ||
        (limits.fundedMicros === null && limits.fundedMinis === null)
    );
}

function evalBreachText(
    pagesText: ToolPagesText,
    plan: Plan,
    described: string,
): string {
    const { fees } = plan;
    const retryFee = plan.retryFee();
    const isReset = retryPath(fees) === RetryKind.Reset;
    if (retryFee === fees.oneTimeEval) {
        return pagesText.t(
            isReset ? 'rules.resetAtSamePrice' : 'rules.rebuyAtSamePrice',
        );
    }
    return fees.oneTimeEval === 0 && retryFee === fees.monthlySubscription
        ? pagesText.t(
              isReset ? 'rules.resetForOneMonth' : 'rules.rebuyForOneMonth',
          )
        : described;
}

function hasNoAmount(kind: PlanRuleSegmentKind, plan: Plan): boolean {
    const amount = AMOUNT_OF.get(kind)?.(plan);
    return amount !== undefined && amount <= ONE_CENT;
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
    return (
        texts.some((rules) => rules.has(kind)) &&
        plans.some((plan) => !hasNoAmount(kind, plan))
    );
}

function planColumn(
    engineText: EngineText,
    pagesText: ToolPagesText,
    plan: Plan,
): PlanColumn {
    const label = engineText.format.planName(plan.label);
    const [size = label, ...name] = label.split(LABEL_SEPARATOR);
    return {
        availability: plan.isPurchasable
            ? null
            : engineText.t(`core.planAvailability.${plan.availability}`),
        id: serializePlanId(plan.id),
        name:
            plan.id.firm === FirmId.Vest
                ? vestPlanName(pagesText, plan)
                : planNameWithoutCodes(pagesText, name.join(LABEL_SEPARATOR)),
        size,
    };
}

function planNameWithoutCodes({ t }: ToolPagesText, name: string): string {
    return name
        .replace(NO_DAILY_LIMIT_CODE, () => t('rules.noDailyLimit'))
        .replace(DAILY_LIMIT_CODE, () => t('rules.dailyLimit'));
}

function ruleTextsOf(
    engineText: EngineText,
    pagesText: ToolPagesText,
    plan: Plan,
): RuleTexts {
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
    for (const kind of texts.keys()) {
        if (hasNoAmount(kind, plan)) texts.set(kind, none);
    }
    const breach = texts.get(PlanRuleSegmentKind.EvalBreach);
    if (breach !== undefined) {
        texts.set(
            PlanRuleSegmentKind.EvalBreach,
            evalBreachText(pagesText, plan, breach),
        );
    }
    if (areFundedContractsUnknown(plan)) {
        texts.set(
            PlanRuleSegmentKind.FundedContracts,
            t('describe.segmentValue.notRecorded'),
        );
    }
    return texts;
}

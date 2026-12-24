import {
    AlphaFuturesVariant,
    ConsistencyRule,
    ConsistencyScope,
    dollars,
    E8FuturesVariant,
    FirmId,
    fraction,
    FtmoFuturesVariant,
    FundedNextVariant,
    LucidVariant,
    MffuVariant,
    PayoutCountTieredPayoutCap,
    PayoutProfitPool,
    type Plan,
    type PlanInit,
    serializePlanId,
    TopStepVariant,
    TradeifyVariant,
} from '~/lib/prop-calculator/core';

const ACCOUNT_SIZE = 50_000;

type RuleOverride = (plan: Plan) => Partial<PlanInit>;

const SEPTEMBER_OVERRIDES: ReadonlyMap<string, RuleOverride> = new Map<
    string,
    RuleOverride
>([
    [
        serializePlanId({
            accountSize: ACCOUNT_SIZE,
            firm: FirmId.AlphaFutures,
            variant: AlphaFuturesVariant.Zero,
        }),
        (plan) => ({
            fees: {
                ...plan.fees,
                monthlySubscription: dollars(139),
                reset: dollars(119),
            },
        }),
    ],
    [
        serializePlanId({
            accountSize: ACCOUNT_SIZE,
            firm: FirmId.E8Futures,
            variant: E8FuturesVariant.Signature,
        }),
        () => ({
            maxLifetimePayouts: 5,
            payoutCapOverride: new PayoutCountTieredPayoutCap(
                [1250, 2250, 3250].map((cap, step) => ({
                    fromPayoutIndex: step * 2,
                    regime: { balanceShareCap: null, requestCap: dollars(cap) },
                })),
            ),
        }),
    ],
    [
        serializePlanId({
            accountSize: ACCOUNT_SIZE,
            firm: FirmId.FtmoFutures,
            variant: FtmoFuturesVariant.Growth,
        }),
        () => ({
            consistency: new ConsistencyRule(
                ConsistencyScope.Eval,
                fraction(0.4),
            ),
        }),
    ],
    [
        serializePlanId({
            accountSize: ACCOUNT_SIZE,
            firm: FirmId.FundedNext,
            variant: FundedNextVariant.Flex,
        }),
        (plan) => ({
            fees: {
                ...plan.fees,
                oneTimeEval: dollars(133.99),
                reset: dollars(77.99),
            },
        }),
    ],
    [
        serializePlanId({
            accountSize: ACCOUNT_SIZE,
            firm: FirmId.Lucid,
            variant: LucidVariant.DailyEod,
        }),
        () => ({
            consistency: new ConsistencyRule(
                ConsistencyScope.Eval,
                fraction(0.5),
            ),
        }),
    ],
    [
        serializePlanId({
            accountSize: ACCOUNT_SIZE,
            firm: FirmId.Mffu,
            variant: MffuVariant.RapidEod,
        }),
        (plan) => ({
            fees: {
                ...plan.fees,
                oneTimeEval: dollars(209),
                reset: dollars(209),
            },
        }),
    ],
    ...[LucidVariant.Direct, LucidVariant.Pro, LucidVariant.ProNoDll].map(
        (variant) =>
            [
                serializePlanId({
                    accountSize: ACCOUNT_SIZE,
                    firm: FirmId.Lucid,
                    variant,
                }),
                () => ({ maxLifetimePayouts: undefined }),
            ] as const,
    ),
    ...Object.values(TopStepVariant).map(
        (variant) =>
            [
                serializePlanId({
                    accountSize: ACCOUNT_SIZE,
                    firm: FirmId.TopStep,
                    variant,
                }),
                () => ({ payoutProfitPool: PayoutProfitPool.CycleProfit }),
            ] as const,
    ),
    [
        serializePlanId({
            accountSize: ACCOUNT_SIZE,
            firm: FirmId.Tradeify,
            variant: TradeifyVariant.Growth,
        }),
        () => ({ maxFundedAccounts: 5 }),
    ],
    [
        serializePlanId({
            accountSize: ACCOUNT_SIZE,
            firm: FirmId.Tradeify,
            variant: TradeifyVariant.SelectFlex,
        }),
        () => ({ payoutProfitPool: PayoutProfitPool.CycleProfit }),
    ],
]);

export function withSeptemberRules(plan: Plan): Plan {
    const overrides = SEPTEMBER_OVERRIDES.get(serializePlanId(plan.id));
    return overrides === undefined ? plan : plan.withOverrides(overrides(plan));
}

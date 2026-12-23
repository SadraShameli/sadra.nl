import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type CouponDiscounts, resetFactor } from './FeeSchedule';
import { type Dollars } from './lib/units';
import { type Plan } from './Plan';

export enum FundedResetEligibility {
    NoPayoutEverRequested = 'no-payout-ever-requested',
}

export interface FundedResetContext {
    readonly closedForInactivity: boolean;
    readonly payoutsIssued: number;
    readonly resetsUsed: number;
}

export interface FundedResetPolicy {
    readonly eligibility: FundedResetEligibility;
    readonly fee: Dollars;
    readonly label: string;
    readonly maxPerAccount: number;
    readonly windowCalendarDays: number;
}

const ELIGIBILITY_RULES: Readonly<
    Record<FundedResetEligibility, (context: FundedResetContext) => boolean>
> = {
    [FundedResetEligibility.NoPayoutEverRequested]: (context) =>
        context.payoutsIssued === 0,
};

export function canTakeFundedReset(
    plan: Plan,
    context: FundedResetContext,
): boolean {
    const policy = plan.fundedReset;
    return (
        policy !== null &&
        plan.takesFundedReset &&
        !context.closedForInactivity &&
        context.resetsUsed < policy.maxPerAccount &&
        ELIGIBILITY_RULES[policy.eligibility](context)
    );
}

const FUNDED_RESET_DP_MODEL =
    "a breach before the first payout is worth the next reset layer's start value less the discounted reset fee, and an inactivity closure is never reset. Its day policy picks the layer from the resets already used, so the empirical run takes the same decisions the DP valued.";

export function describeFundedReset(
    text: EngineText,
    policy: FundedResetPolicy,
): string {
    return text.t('core.fundedReset.termsWithMechanics', {
        mechanics: text.t('core.fundedReset.mechanics'),
        terms: describeFundedResetTerms(text, policy),
    });
}

export function describeFundedResetTerms(
    { format, t }: EngineText,
    policy: FundedResetPolicy,
): string {
    return t('core.fundedReset.terms', {
        days: format.exact(policy.windowCalendarDays),
        eligibility: t(`core.fundedReset.eligibility.${policy.eligibility}`),
        fee: format.wholeOrCentsCurrency(policy.fee),
        label: policy.label,
        max: format.exact(policy.maxPerAccount),
    });
}

export function fundedResetDpModelSentence(leadIn: string): string {
    if (leadIn.trim() === '') {
        throw new Error(
            `fundedResetDpModelSentence needs a non-empty lead-in, got ${JSON.stringify(leadIn)}`,
        );
    }
    if (leadIn.trimEnd().endsWith(':')) {
        throw new Error(
            `fundedResetDpModelSentence adds the colon itself, so the lead-in must not end in one, got ${JSON.stringify(leadIn)}`,
        );
    }
    return `${leadIn}: ${FUNDED_RESET_DP_MODEL}`;
}

export function fundedResetFee(
    policy: FundedResetPolicy,
    discounts: CouponDiscounts | undefined,
): number {
    return policy.fee * resetFactor(discounts);
}

export function fundedResetsBeforeFirstPayout(plan: Plan): number {
    let resetCount = 0;
    while (
        canTakeFundedReset(plan, {
            closedForInactivity: false,
            payoutsIssued: 0,
            resetsUsed: resetCount,
        })
    ) {
        resetCount++;
    }
    return resetCount;
}

export function withFundedResetTaken(plan: Plan, isTaken: boolean): Plan {
    return isTaken && plan.fundedReset !== null
        ? plan.withOverrides({ takesFundedReset: true })
        : plan;
}

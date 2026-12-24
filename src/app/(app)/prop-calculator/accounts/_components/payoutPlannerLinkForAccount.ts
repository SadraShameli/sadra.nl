import { type Route } from 'next';

import { type PayoutPlannerStoredAccount } from '~/app/(app)/prop-calculator/_components/payoutPlanner/payoutPlannerStoredAccount';
import {
    defaultPayoutPlannerUrlState,
    encodePayoutPlannerUrlState,
    type PayoutPlannerUrlState,
} from '~/app/(app)/prop-calculator/_components/payoutPlanner/payoutPlannerUrlState';
import { accountPersonalPolicyOf } from '~/app/(app)/prop-calculator/accounts/_components/advice/personalRuleOptions';
import {
    type AccountReadIssue,
    hasUnreadablePersonalRules,
} from '~/lib/prop-accounts';
import {
    type Dollars,
    DrawdownKind,
    type Plan,
    type PlanOptIns,
} from '~/lib/prop-calculator';
import {
    type AccountPendingPayoutCounts,
    type AccountSnapshotInput,
    accountSnapshotInputSchema,
    nominalBalanceOf,
    SizingStage,
} from '~/lib/prop-calculator/advisor';
import { PayoutPlannerUrlParameter } from '~/lib/schemas/payoutPlannerUrlParameter';
import { routes } from '~/lib/site/routes';

export enum PayoutPlannerLinkKind {
    Link = 'link',
    Refused = 'refused',
}

export enum PayoutPlannerLinkRefusal {
    EarlyWithdrawal = 'early-withdrawal',
    FundedReset = 'funded-reset',
    NotFunded = 'not-funded',
    PayoutAfterSnapshot = 'payout-after-snapshot',
    UnreadableRules = 'unreadable-rules',
}

export type PayoutPlannerLink =
    | {
          readonly href: Route;
          readonly kind: PayoutPlannerLinkKind.Link;
      }
    | {
          readonly kind: PayoutPlannerLinkKind.Refused;
          readonly refusal: PayoutPlannerLinkRefusal;
      };

export interface PayoutPlannerLinkInput {
    readonly account: {
        readonly personalRules: unknown;
        readonly readIssues: readonly AccountReadIssue[];
    };
    readonly paidPayoutsSinceLastLiveAccount: null | number;
    readonly pendingPayoutCounts: AccountPendingPayoutCounts;
    readonly plan: Plan;
    readonly snapshot: AccountSnapshotInput;
}

interface Carried {
    readonly refusal?: PayoutPlannerLinkRefusal;
    readonly state?: Partial<PayoutPlannerUrlState>;
    readonly stored?: Partial<PayoutPlannerStoredAccount>;
}

type Nominal = (amount: Dollars | undefined) => Dollars | null;

type SnapshotCarriers = {
    readonly [Field in keyof Required<AccountSnapshotInput>]: (
        value: AccountSnapshotInput[Field],
        nominal: Nominal,
    ) => Carried;
};

export const PAYOUT_PLANNER_LINK_REFUSAL_TEXT: Readonly<
    Record<PayoutPlannerLinkRefusal, string>
> = {
    [PayoutPlannerLinkRefusal.EarlyWithdrawal]:
        'The payout planner cannot take over this account, because it does not know the one-time early withdrawal you chose.',
    [PayoutPlannerLinkRefusal.FundedReset]:
        'The payout planner cannot take over this account, because it does not know the funded reset you chose.',
    [PayoutPlannerLinkRefusal.NotFunded]:
        'The payout planner only takes over a funded account that is not live.',
    [PayoutPlannerLinkRefusal.PayoutAfterSnapshot]:
        'The payout planner can take over this account after a new snapshot, because a payout left after the last one.',
    [PayoutPlannerLinkRefusal.UnreadableRules]:
        'The payout planner cannot take over this account, because its personal rules could not be read and your own cushion and limits would be missing.',
};

const OPT_IN_REFUSAL: Readonly<
    Record<keyof PlanOptIns, PayoutPlannerLinkRefusal>
> = {
    takesFundedReset: PayoutPlannerLinkRefusal.FundedReset,
    takesOneTimeEarlyWithdrawal: PayoutPlannerLinkRefusal.EarlyWithdrawal,
};

const SNAPSHOT_CARRIERS: SnapshotCarriers = {
    asOf: (snapshotOn) => ({ stored: { snapshotOn } }),
    balance: (balance, nominal) => {
        const amount = nominal(balance);
        return amount === null ? {} : { state: { balance: amount } };
    },
    balanceAtLastPayout: (balance, nominal) => ({
        state: { balanceAtLastPayout: nominal(balance) },
    }),
    cumulativePayout: (amount) => ({
        stored: { cumulativePayout: amount ?? null },
    }),
    cycleBestDayProfit: (amount) => ({
        state: { cycleBestDayProfit: amount ?? null },
    }),
    dashboardConvention: notReadByPayoutRule,
    dashboardFloor: (floor, nominal) => ({
        stored: { dashboardFloor: nominal(floor) },
    }),
    elapsedDaysSinceAttemptStart: notReadByPayoutRule,
    evalBestDayProfit: notReadByPayoutRule,
    firstFundedTradeOn: (date) => ({
        state: { firstFundedTradeOn: date ?? null },
    }),
    floorAtLastPayout: (floor, nominal) => ({
        state: { floorAtLastPayout: nominal(floor) },
    }),
    fundedOn: notReadByPayoutRule,
    fundedResetsUsed: (count) => ({
        stored: { fundedResetsUsed: count ?? null },
    }),
    highestEodBalance: (balance, nominal) => ({
        stored: { highestEodBalance: nominal(balance) },
    }),
    highestIntradayBalance: (balance, nominal) => ({
        stored: { highestIntradayBalance: nominal(balance) },
    }),
    lastPayoutOn: (date) => ({ state: { lastPayoutOn: date ?? null } }),
    lastTradedOn: notReadByPayoutRule,
    liveStartBalance: notReadByPayoutRule,
    payoutsTaken: (count) => ({ state: { payoutsTaken: count ?? 0 } }),
    pendingPayouts: (amount) =>
        (amount ?? 0) > 0
            ? { refusal: PayoutPlannerLinkRefusal.PayoutAfterSnapshot }
            : {},
    pendingPayoutsTaken: notReadByPayoutRule,
    purchasedOn: notReadByPayoutRule,
    qualifyingDaysSinceLastPayout: (days) => ({
        state: { qualifyingDaysSinceLastPayout: days ?? 0 },
    }),
    requestedPayoutsAssumedInBalance: notReadByPayoutRule,
    stage: (stage) =>
        stage === SizingStage.Funded
            ? {}
            : { refusal: PayoutPlannerLinkRefusal.NotFunded },
    tradingDays: (days) => ({ stored: { tradingDays: days ?? null } }),
};

export function payoutPlannerLinkForAccount({
    account,
    paidPayoutsSinceLastLiveAccount,
    pendingPayoutCounts,
    plan,
    snapshot,
}: PayoutPlannerLinkInput): PayoutPlannerLink {
    if (hasUnreadablePersonalRules(account)) {
        return refused(PayoutPlannerLinkRefusal.UnreadableRules);
    }
    const nominal: Nominal = (amount) =>
        amount === undefined
            ? null
            : nominalBalanceOf(
                  amount,
                  snapshot.dashboardConvention,
                  plan.accountSize,
              );
    const carried = accountSnapshotInputSchema
        .keyof()
        .options.map((field) => carriedField(field, snapshot[field], nominal));
    const refusal =
        carried.find((field) => field.refusal !== undefined)?.refusal ??
        optInRefusalOf(plan);
    if (refusal !== undefined) return refused(refusal);

    const policy = accountPersonalPolicyOf(account.personalRules);
    const stored = carried.reduce<PayoutPlannerStoredAccount>(
        (merged, field) => ({ ...merged, ...field.stored }),
        {
            cumulativePayout: null,
            dashboardFloor: null,
            fundedResetsUsed: null,
            highestEodBalance: null,
            highestIntradayBalance: null,
            paidPayoutsSinceLastLiveAccount,
            pendingPayoutCounts,
            policy,
            snapshotOn: snapshot.asOf,
            tradingDays: null,
        },
    );
    const defaults = defaultPayoutPlannerUrlState();
    const { payoutRequestOverride } = policy;
    const state = carried.reduce<PayoutPlannerUrlState>(
        (merged, field) => ({ ...merged, ...field.state }),
        {
            ...defaults,
            peak: storedPeakOf(plan, stored),
            plan,
            requestSize: payoutRequestOverride ?? defaults.requestSize,
            stored,
        },
    );
    const query = encodePayoutPlannerUrlState(
        state,
        payoutRequestOverride === null
            ? [PayoutPlannerUrlParameter.RequestSize]
            : [],
    );
    return {
        href: `${routes.propCalculator.payoutPlanner}?${query}`,
        kind: PayoutPlannerLinkKind.Link,
    };
}

function carriedField<Field extends keyof AccountSnapshotInput>(
    field: Field,
    value: AccountSnapshotInput[Field],
    nominal: Nominal,
): Carried {
    return SNAPSHOT_CARRIERS[field](value, nominal);
}

function notReadByPayoutRule(): Carried {
    return {};
}

function optInRefusalOf(
    plan: PlanOptIns,
): PayoutPlannerLinkRefusal | undefined {
    if (plan.takesFundedReset) return OPT_IN_REFUSAL.takesFundedReset;
    return plan.takesOneTimeEarlyWithdrawal
        ? OPT_IN_REFUSAL.takesOneTimeEarlyWithdrawal
        : undefined;
}

function refused(refusal: PayoutPlannerLinkRefusal): PayoutPlannerLink {
    return { kind: PayoutPlannerLinkKind.Refused, refusal };
}

function storedPeakOf(
    plan: Plan,
    stored: PayoutPlannerStoredAccount,
): Dollars | null {
    return plan.fundedDrawdown.kind === DrawdownKind.IntradayTrailing
        ? stored.highestIntradayBalance
        : stored.highestEodBalance;
}

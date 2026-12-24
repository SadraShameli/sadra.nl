import { type Route } from 'next';

import {
    defaultPayoutPlannerUrlState,
    encodePayoutPlannerUrlState,
} from '~/app/(app)/prop-calculator/_components/payoutPlanner/payoutPlannerUrlState';
import { type Dollars, DrawdownKind, type Plan } from '~/lib/prop-calculator';
import {
    type AccountSnapshotInput,
    nominalBalanceOf,
    SizingStage,
} from '~/lib/prop-calculator/advisor';
import { PayoutPlannerUrlParameter } from '~/lib/schemas/payoutPlannerUrlParameter';
import { routes } from '~/lib/site/routes';

export function payoutPlannerLinkForAccount(
    plan: Plan,
    input: AccountSnapshotInput,
): null | Route {
    if (input.stage !== SizingStage.Funded || (input.pendingPayouts ?? 0) > 0) {
        return null;
    }
    const nominal = (amount: Dollars | undefined): Dollars | null =>
        amount === undefined
            ? null
            : nominalBalanceOf(
                  amount,
                  input.dashboardConvention,
                  plan.accountSize,
              );
    const defaults = defaultPayoutPlannerUrlState();
    const query = encodePayoutPlannerUrlState(
        {
            ...defaults,
            balance: nominal(input.balance) ?? defaults.balance,
            balanceAtLastPayout: nominal(input.balanceAtLastPayout),
            cycleBestDayProfit: input.cycleBestDayProfit ?? null,
            firstFundedTradeOn: input.firstFundedTradeOn ?? null,
            floorAtLastPayout: nominal(input.floorAtLastPayout),
            lastPayoutOn: input.lastPayoutOn ?? null,
            payoutsTaken: input.payoutsTaken ?? 0,
            peak: nominal(peakOf(plan, input)),
            plan,
            qualifyingDaysSinceLastPayout:
                input.qualifyingDaysSinceLastPayout ?? 0,
        },
        [PayoutPlannerUrlParameter.RequestSize],
    );
    return `${routes.propCalculator.payoutPlanner}?${query}`;
}

function peakOf(plan: Plan, input: AccountSnapshotInput): Dollars | undefined {
    return plan.fundedDrawdown.kind === DrawdownKind.IntradayTrailing
        ? input.highestIntradayBalance
        : input.highestEodBalance;
}

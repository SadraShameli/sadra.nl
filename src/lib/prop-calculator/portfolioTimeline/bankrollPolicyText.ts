import { formatPercent, formatWholeOrCentsCurrency } from '~/lib/format';

import {
    type BankrollBuyingPolicy,
    PurchaseCostKind,
    PurchaseLimitKind,
    PurchaseOutlookKind,
    type WaitingLimit,
    WaitingLimitKind,
} from './types';

export function bankrollPolicyText(policy: BankrollBuyingPolicy): string {
    const { liveTransferHazard, waitingLimit } = policy;
    return [
        `Buying policy: ${accountLimitText(policy)}. A purchase needs the evaluation fee plus the activation fee of every open evaluation, in cash and inside your budgets.`,
        waitingLimitText(waitingLimit),
        ...(liveTransferHazard === null
            ? []
            : [
                  `Each paid payout has a ${formatPercent(liveTransferHazard)} chance to send the account live, which ends it here; money of a live account is not counted.`,
              ]),
    ].join(' ');
}

export function nothingBoughtText(policy: BankrollBuyingPolicy): null | string {
    return policy.purchase.kind === PurchaseOutlookKind.Nothing
        ? purchaseOutlookText(policy)
        : null;
}

export function purchaseOutlookText({
    purchase,
}: BankrollBuyingPolicy): null | string {
    switch (purchase.kind) {
        case PurchaseOutlookKind.AtRisk: {
            return `${formatWholeOrCentsCurrency(purchase.budget)} a month does not cover the ${formatWholeOrCentsCurrency(purchase.needed)} for the evaluation and activation within ${purchase.windowDays} days, so a pass is lost unless its window reaches into the next month.`;
        }
        case PurchaseOutlookKind.Covered: {
            return null;
        }
        case PurchaseOutlookKind.Nothing: {
            const available = formatWholeOrCentsCurrency(purchase.available);
            const needed = formatWholeOrCentsCurrency(purchase.needed);
            return `Nothing is bought: ${limitText(purchase.limit, available)} does not cover the ${needed} ${costText(purchase.cost)}.`;
        }
    }
}

function accountLimitText(policy: BankrollBuyingPolicy): string {
    const { accountLimit, isDefaultLimit } = policy;
    const limit = `open evaluations and funded accounts together stay within ${accountLimit}`;
    return isDefaultLimit
        ? `no capacity is set, so ${limit}, the number of funded accounts the plan allows`
        : `${limit}, the capacity you set`;
}

function costText(cost: PurchaseCostKind): string {
    switch (cost) {
        case PurchaseCostKind.Activation: {
            return 'activation, so a pass could never be activated';
        }
        case PurchaseCostKind.Evaluation: {
            return 'evaluation';
        }
        case PurchaseCostKind.EvaluationAndActivation: {
            return 'for the evaluation and activation';
        }
    }
}

function limitText(limit: PurchaseLimitKind, available: string): string {
    switch (limit) {
        case PurchaseLimitKind.Bankroll: {
            return `the ${available} bankroll`;
        }
        case PurchaseLimitKind.MonthlyBudget: {
            return `${available} a month`;
        }
        case PurchaseLimitKind.RoundBudget: {
            return `the ${available} round budget`;
        }
    }
}

function waitingLimitText(limit: null | WaitingLimit): string {
    if (limit === null) {
        return 'The firm writes no activation window and no idle limit, so a passed account keeps waiting for a place or its activation money.';
    }
    switch (limit.kind) {
        case WaitingLimitKind.Activation: {
            return `A passed account that is not activated within ${limit.sessions} sessions of the pass, the activation window of the firm, is lost with its fee.`;
        }
        case WaitingLimitKind.AtLeast: {
            return `A passed account can wait at least ${limit.days} days, from the firm's example. The firm names no limit, so it counts as lost with its fee after those ${limit.sessions} sessions.`;
        }
        case WaitingLimitKind.Idle: {
            return `A passed account that waits ${limit.sessions} sessions, the idle limit of the firm, for a place or its activation money is lost with its fee.`;
        }
        case WaitingLimitKind.Kept: {
            return 'The firm lets you keep a passed account, so it waits without a limit for a place or its activation money.';
        }
    }
}

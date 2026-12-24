import { formatPercent } from '~/lib/format';

import {
    type BankrollBuyingPolicy,
    type WaitingLimit,
    WaitingLimitKind,
} from './types';

export function bankrollPolicyText(policy: BankrollBuyingPolicy): string {
    const { liveTransferHazard, waitingLimit } = policy;
    return [
        `Buying policy: ${accountLimitText(policy)}. A purchase needs the evaluation fee plus the activation fee of every open evaluation in cash.`,
        waitingLimitText(waitingLimit),
        ...(liveTransferHazard === null
            ? []
            : [
                  `Each paid payout has a ${formatPercent(liveTransferHazard)} chance to send the account live, which ends it here; money of a live account is not counted.`,
              ]),
    ].join(' ');
}

function accountLimitText(policy: BankrollBuyingPolicy): string {
    const { accountLimit, isDefaultLimit } = policy;
    const limit = `open evaluations and funded accounts together stay within ${accountLimit}`;
    return isDefaultLimit
        ? `no capacity is set, so ${limit}, the number of funded accounts the plan allows`
        : `${limit}, the capacity you set`;
}

function waitingLimitText(limit: null | WaitingLimit): string {
    if (limit === null) {
        return 'The firm writes no activation window and no idle limit, so a passed account keeps waiting for a place or its activation money.';
    }
    switch (limit.kind) {
        case WaitingLimitKind.Activation: {
            return `A passed account that is not activated within ${limit.sessions} sessions of the pass, the activation window of the firm, is lost with its fee.`;
        }
        case WaitingLimitKind.Idle: {
            return `A passed account that waits ${limit.sessions} sessions, the idle limit of the firm, for a place or its activation money is lost with its fee.`;
        }
    }
}

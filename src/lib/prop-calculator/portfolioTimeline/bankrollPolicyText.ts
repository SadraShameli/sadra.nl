import { formatPercent } from '~/lib/format';

import { type BankrollBuyingPolicy } from './types';

export function bankrollPolicyText(policy: BankrollBuyingPolicy): string {
    const { liveTransferHazard, waitingSessionLimit } = policy;
    return [
        `Buying policy: ${accountLimitText(policy)}. A purchase needs the evaluation fee plus the activation fee of every open evaluation in cash.`,
        waitingSessionLimit === null
            ? 'The firm writes no idle limit, so a passed account keeps waiting for a place or its activation money.'
            : `A passed account that waits ${waitingSessionLimit} sessions for a place or its activation money is lost with its fee.`,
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

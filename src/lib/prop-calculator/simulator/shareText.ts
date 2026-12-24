import { formatSimulatedShare } from '~/lib/format';

import { type SimOutputs } from './types';

export function shareOfFundedText(
    out: Pick<SimOutputs, 'fundedPayoutValues'>,
    share: number,
): string {
    return formatSimulatedShare(share, out.fundedPayoutValues.length);
}

export function shareOfTrialsText(
    out: Pick<SimOutputs, 'netValues'>,
    share: number,
): string {
    return formatSimulatedShare(share, out.netValues.length);
}

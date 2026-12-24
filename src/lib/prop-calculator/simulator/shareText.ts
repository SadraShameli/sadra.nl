import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';

import { type SimOutputs } from './types';

export function shareOfFundedText(
    format: LocaleFormat,
    out: Pick<SimOutputs, 'fundedPayoutValues'>,
    share: number,
): string {
    return format.simulatedShare(share, out.fundedPayoutValues.length);
}

export function shareOfTrialsText(
    format: LocaleFormat,
    out: Pick<SimOutputs, 'netValues'>,
    share: number,
): string {
    return format.simulatedShare(share, out.netValues.length);
}

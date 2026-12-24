import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { totalRoiOnCost } from '~/lib/prop-calculator';

export function cashFlowRoiOnSpend(
    format: LocaleFormat,
    finalNet: number,
    finalSpend: number,
): null | string {
    const { value } = totalRoiOnCost(finalNet, finalSpend);
    return value === null ? null : format.percent(value);
}

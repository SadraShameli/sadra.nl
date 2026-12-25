import {
    type CouponDiscounts,
    type FeeSchedule,
    rebuyFee,
    resetFee,
    retryFee,
    RetryKind,
    retryPath,
} from '~/lib/prop-calculator';

import { describeDiscountedFee } from './feePreview';
import { type ToolsText } from './ToolsText';

export function describeResetFee(
    { format, t }: ToolsText,
    fees: FeeSchedule,
    discounts: CouponDiscounts | undefined,
): string {
    if (fees.retry === RetryKind.Rebuy) {
        return t('fees.rebuyOnly', {
            fee: format.wholeOrCentsCurrency(rebuyFee(fees, discounts)),
        });
    }
    return fees.reset <= 0
        ? t('fees.noReset')
        : describeDiscountedFee(format, fees.reset, resetFee(fees, discounts));
}

export function describeRetry(
    { format, t }: ToolsText,
    fees: FeeSchedule,
    discounts: CouponDiscounts | undefined,
    maxAttempts: number,
): null | string {
    const retries = maxAttempts - 1;
    const fee = retryFee(fees, discounts);
    if (retries < 1 || fee <= 0) return null;

    return t(`fees.retry.${retryPath(fees, discounts)}`, {
        fee: format.wholeOrCentsCurrency(fee),
        retries,
    });
}

export function hasResetOption(fees: FeeSchedule): boolean {
    return fees.retry !== RetryKind.Rebuy && fees.reset > 0;
}

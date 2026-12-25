import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import {
    activationFee,
    type CouponDiscounts,
    type FeeSchedule,
    initialEvalFee,
    monthlySubscriptionFee,
    type Plan,
} from '~/lib/prop-calculator';

import {
    type CouponDiscountFields,
    toCouponDiscounts,
} from './couponDiscounts';
import { type ToolsText } from './ToolsText';

export function describeActivationFee(
    { format, t }: ToolsText,
    fees: FeeSchedule,
    discounts: CouponDiscounts | undefined,
): string {
    return fees.activation <= 0
        ? t('fees.noActivation')
        : describeDiscountedFee(
              format,
              fees.activation,
              activationFee(fees, discounts),
          );
}

export function describeDiscountedFee(
    format: LocaleFormat,
    listedPrice: number,
    discountedPrice: number,
): string {
    const listed = format.wholeOrCentsCurrency(listedPrice);
    const discounted = format.wholeOrCentsCurrency(discountedPrice);
    return listed === discounted ? listed : `${listed} → ${discounted}`;
}

export function describeEvalFee(
    { format, t }: ToolsText,
    fees: FeeSchedule,
    discounts: CouponDiscounts | undefined,
): string {
    return fees.oneTimeEval <= 0
        ? t('fees.noEval')
        : describeDiscountedFee(
              format,
              fees.oneTimeEval,
              initialEvalFee(fees, discounts),
          );
}

export function describeMonthlySubscriptionFee(
    { format, t }: ToolsText,
    fees: FeeSchedule,
    discounts: CouponDiscounts | undefined,
): string {
    return fees.monthlySubscription <= 0
        ? t('fees.noMonthlySubscription')
        : describeDiscountedFee(
              format,
              fees.monthlySubscription,
              monthlySubscriptionFee(fees, discounts),
          );
}

export function purchaseCouponDiscounts(
    plan: Plan,
    fields: CouponDiscountFields,
    accountCount: number,
): CouponDiscounts | undefined {
    return plan.purchaseDiscounts(toCouponDiscounts(fields), accountCount);
}

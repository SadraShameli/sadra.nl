'use client';

import { type ReactNode, useId } from 'react';

import { LabelWithInfo } from '~/components/LabelWithInfo';
import { PanelSubheading } from '~/components/PanelSubheading';
import { Button } from '~/components/ui/button';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldRow,
} from '~/components/ui/field';
import { Separator } from '~/components/ui/separator';
import { type TitleTag } from '~/components/ui/title-tag';
import { Toggle } from '~/components/ui/toggle';
import { useText } from '~/lib/i18n/useText';
import { type Plan } from '~/lib/prop-calculator';

import { type CouponDiscountFields } from './couponDiscounts';
import {
    describeActivationFee,
    describeEvalFee,
    describeMonthlySubscriptionFee,
    purchaseCouponDiscounts,
} from './feePreview';
import { PercentInput } from './PercentInput';
import { describeResetFee, hasResetOption } from './retryDescription';

export type CouponPercentName = Exclude<
    keyof CouponDiscountFields,
    'linkActivationDiscount'
>;

const NO_DISCOUNTS: CouponDiscountFields = {
    activationDiscountPercent: 0,
    evalDiscountPercent: 0,
    linkActivationDiscount: false,
    monthlySubscriptionDiscountPercent: 0,
    resetDiscountPercent: 0,
};

export function CouponFields({
    accountCount,
    discounts,
    errors = {},
    idPrefix = '',
    onChange,
    onReset = () => onChange(NO_DISCOUNTS),
    plan,
    titleAs = 'h4',
}: {
    readonly accountCount: number;
    readonly discounts: CouponDiscountFields;
    readonly errors?: Partial<Record<CouponPercentName, string>>;
    readonly idPrefix?: string;
    readonly onChange: (patch: Partial<CouponDiscountFields>) => void;
    readonly onReset?: () => void;
    readonly plan: Plan;
    readonly titleAs?: TitleTag;
}) {
    const toolsText = useText('propTools');
    const { t } = toolsText;
    const headingId = useId();
    const { fees } = plan;
    const prices = purchaseCouponDiscounts(plan, discounts, accountCount);
    const {
        activationDiscountPercent,
        evalDiscountPercent,
        linkActivationDiscount: isLinked,
        monthlySubscriptionDiscountPercent,
        resetDiscountPercent,
    } = discounts;
    const isUnused =
        !isLinked &&
        activationDiscountPercent === 0 &&
        evalDiscountPercent === 0 &&
        monthlySubscriptionDiscountPercent === 0 &&
        resetDiscountPercent === 0;
    const hasActivation = fees.activation > 0;
    const hasEval = fees.oneTimeEval > 0;
    const hasMonthly = fees.monthlySubscription > 0;
    const hasReset = hasResetOption(fees);
    if (!hasActivation && !hasEval && !hasMonthly && !hasReset) return null;
    return (
        <>
            <Separator />
            <section
                aria-labelledby={headingId}
                className="flex flex-col gap-4"
            >
                <div className="flex items-center justify-between gap-4">
                    <PanelSubheading
                        as={titleAs}
                        className="text-base"
                        id={headingId}
                    >
                        {t('portfolio.couponDiscounts')}
                    </PanelSubheading>
                    <Button
                        disabled={isUnused}
                        onClick={onReset}
                        size="sm"
                        type="button"
                        variant="outline"
                    >
                        {t('portfolio.resetDiscounts')}
                    </Button>
                </div>
                <FieldRow columns={2}>
                    {hasEval && (
                        <DiscountField
                            error={errors.evalDiscountPercent}
                            id={`${idPrefix}eval-discount`}
                            info={t('discount.rebuyNote')}
                            label={t('discount.eval')}
                            onChange={(percent) =>
                                onChange({ evalDiscountPercent: percent })
                            }
                            price={describeEvalFee(toolsText, fees, prices)}
                            value={evalDiscountPercent}
                        />
                    )}
                    {hasActivation && (
                        <DiscountField
                            error={errors.activationDiscountPercent}
                            id={`${idPrefix}activation-discount`}
                            isDisabled={isLinked}
                            label={t('discount.activation')}
                            onChange={(percent) =>
                                onChange({ activationDiscountPercent: percent })
                            }
                            price={describeActivationFee(
                                toolsText,
                                fees,
                                prices,
                            )}
                            value={
                                isLinked
                                    ? evalDiscountPercent
                                    : activationDiscountPercent
                            }
                        >
                            {hasEval && (
                                <Toggle
                                    className="h-9 whitespace-nowrap text-ink max-md:h-10 print:hidden"
                                    onPressedChange={(isPressed: boolean) =>
                                        onChange({
                                            linkActivationDiscount: isPressed,
                                        })
                                    }
                                    pressed={isLinked}
                                    variant="outline"
                                >
                                    {t('discount.matchEval')}
                                </Toggle>
                            )}
                        </DiscountField>
                    )}
                    {hasMonthly && (
                        <DiscountField
                            error={errors.monthlySubscriptionDiscountPercent}
                            id={`${idPrefix}monthly-subscription-discount`}
                            label={t('discount.monthlySubscription')}
                            onChange={(percent) =>
                                onChange({
                                    monthlySubscriptionDiscountPercent: percent,
                                })
                            }
                            price={describeMonthlySubscriptionFee(
                                toolsText,
                                fees,
                                prices,
                            )}
                            value={monthlySubscriptionDiscountPercent}
                        />
                    )}
                    {hasReset && (
                        <DiscountField
                            error={errors.resetDiscountPercent}
                            id={`${idPrefix}reset-discount`}
                            label={t('discount.reset')}
                            onChange={(percent) =>
                                onChange({ resetDiscountPercent: percent })
                            }
                            price={describeResetFee(toolsText, fees, prices)}
                            value={resetDiscountPercent}
                        />
                    )}
                </FieldRow>
                {hasReset || Object.values(errors).some(Boolean) ? null : (
                    <FieldDescription>
                        {describeResetFee(toolsText, fees, prices)}
                    </FieldDescription>
                )}
            </section>
        </>
    );
}

function DiscountField({
    children,
    error,
    id,
    info,
    isDisabled = false,
    label,
    onChange,
    price,
    value,
}: {
    readonly children?: ReactNode;
    readonly error?: string;
    readonly id: string;
    readonly info?: string;
    readonly isDisabled?: boolean;
    readonly label: string;
    readonly onChange: (percent: number) => void;
    readonly price: string;
    readonly value: number;
}) {
    const noteId = `${id}-note`;
    return (
        <Field data-invalid={error !== undefined}>
            <LabelWithInfo htmlFor={id} info={info} label={label} />
            <div className="flex flex-wrap items-stretch gap-2">
                <PercentInput
                    describedBy={noteId}
                    id={id}
                    isDisabled={isDisabled}
                    isInvalid={error !== undefined}
                    onChange={onChange}
                    value={value}
                />
                {children}
            </div>
            {error === undefined ? (
                <FieldDescription id={noteId}>{price}</FieldDescription>
            ) : (
                <FieldError id={noteId}>{error}</FieldError>
            )}
        </Field>
    );
}

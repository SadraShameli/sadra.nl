'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { type ReactNode, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormDialog } from '~/components/FormDialog';
import {
    FormControlField,
    FormNumberField,
    FormSelectField,
    type FormSelectOption,
} from '~/components/FormFields';
import { Button } from '~/components/ui/button';
import { FieldDescription, FieldLegend, FieldSet } from '~/components/ui/field';
import { Toggle } from '~/components/ui/toggle';
import { errorText } from '~/lib/i18n/ErrorText';
import { useText } from '~/lib/i18n/useText';
import {
    ALL_INSTRUMENTS,
    FirmId,
    type InstrumentSymbol,
    type Plan,
    type PlanId,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';
import {
    CALCULATOR_SCALAR_BOUNDS,
    portfolioEntrySchema,
} from '~/lib/schemas/url';

import {
    describeActivationFee,
    describeEvalFee,
    describeMonthlySubscriptionFee,
    purchaseCouponDiscounts,
} from './feePreview';
import { PercentInput } from './PercentInput';
import { describeResetFee, hasResetOption } from './retryDescription';
import { type PortfolioEntry } from './types';

const GLOBAL_SIZING_KEY = 'global';
const DISCOUNT_BOUNDS = CALCULATOR_SCALAR_BOUNDS.eval;
const STOP_POINTS_BOUNDS = CALCULATOR_SCALAR_BOUNDS.sp;
const wireEntry = portfolioEntrySchema.shape;

export function hasCouponDiscount(
    entry: Pick<
        PortfolioEntry,
        | 'activationDiscountPercent'
        | 'evalDiscountPercent'
        | 'linkActivationDiscount'
        | 'monthlySubscriptionDiscountPercent'
        | 'resetDiscountPercent'
    >,
): boolean {
    const activationDiscount = entry.linkActivationDiscount
        ? entry.evalDiscountPercent
        : entry.activationDiscountPercent;
    return (
        entry.evalDiscountPercent > 0 ||
        activationDiscount > 0 ||
        entry.monthlySubscriptionDiscountPercent > 0 ||
        entry.resetDiscountPercent > 0
    );
}

export function PortfolioEntryDialog({
    firms,
    globalStopPoints,
    initial,
    onCancel,
    onSubmit,
    submitLabel,
    title,
}: {
    firms: readonly TradingFirm[];
    globalStopPoints: null | number;
    initial: PortfolioEntry;
    onCancel: () => void;
    onSubmit: (entry: PortfolioEntry) => void;
    submitLabel: string;
    title: string;
}) {
    const toolsText = useText('propTools');
    const { t } = toolsText;
    const instrumentOptions: readonly FormSelectOption<InstrumentSymbol | null>[] =
        [
            { label: t('portfolio.globalSizing'), value: null },
            ...ALL_INSTRUMENTS.map((spec) => ({
                label: spec.symbol,
                value: spec.symbol,
            })),
        ];
    const schema = useMemo(() => portfolioEntryFormSchema(firms), [firms]);
    const form = useForm({
        defaultValues: initial,
        mode: 'onChange',
        resolver: zodResolver(schema),
    });
    const [
        firmId,
        planId,
        count,
        evalDiscountPercent,
        activationDiscountPercent,
        isActivationLinked,
        monthlySubscriptionDiscountPercent,
        resetDiscountPercent,
        instrument,
    ] = useWatch({
        control: form.control,
        name: [
            'firmId',
            'planId',
            'count',
            'evalDiscountPercent',
            'activationDiscountPercent',
            'linkActivationDiscount',
            'monthlySubscriptionDiscountPercent',
            'resetDiscountPercent',
            'instrument',
        ],
    });
    const firm = firms.find((candidate) => candidate.id === firmId);
    const plan = firm?.findPlan(planId) ?? firm?.plans[0];
    const firmOptions = useMemo<readonly FormSelectOption<FirmId>[]>(
        () =>
            firms.map((candidate) => ({
                label: candidate.displayName,
                value: candidate.id,
            })),
        [firms],
    );
    const planOptions = useMemo<readonly FormSelectOption<PlanId>[]>(
        () =>
            (firm?.plans ?? []).map((candidate) => ({
                label: candidate.label,
                value: candidate.id,
            })),
        [firm],
    );
    if (firm === undefined || plan === undefined) return null;
    const maxAccounts = firm.maxFundedAccounts(plan);
    const coupon = {
        activationDiscountPercent,
        evalDiscountPercent,
        linkActivationDiscount: isActivationLinked,
        monthlySubscriptionDiscountPercent,
        resetDiscountPercent,
    };
    const purchaseDiscounts = purchaseCouponDiscounts(
        plan,
        coupon,
        Number.isFinite(count) ? count : 1,
    );

    function clampCount(next: Plan, owner: TradingFirm) {
        const current = form.getValues('count');
        if (Number.isFinite(current)) {
            form.setValue(
                'count',
                Math.min(current, owner.maxFundedAccounts(next)),
            );
        }
    }

    return (
        <FormDialog
            form={form}
            onCancel={onCancel}
            onSubmit={onSubmit}
            pending={false}
            submitLabel={submitLabel}
            title={title}
        >
            <div className="grid gap-4 md:grid-cols-2">
                <FormSelectField
                    control={form.control}
                    keyOf={(value) => value}
                    label={t('column.firm')}
                    name="firmId"
                    onValueChange={(value) => {
                        const next = firms.find(
                            (candidate) => candidate.id === value,
                        );
                        const first = next?.plans[0];
                        if (next === undefined || first === undefined) return;
                        form.setValue('planId', first.id);
                        clampCount(first, next);
                    }}
                    options={firmOptions}
                />
                <FormSelectField
                    control={form.control}
                    keyOf={serializePlanId}
                    label={t('column.plan')}
                    name="planId"
                    onValueChange={(value) => {
                        const next = firm.findPlan(value);
                        if (next !== undefined) clampCount(next, firm);
                    }}
                    options={planOptions}
                />
            </div>
            <FormNumberField
                control={form.control}
                isInteger
                label={t('portfolio.accountsCapped', {
                    firm: firm.displayName,
                    max: String(maxAccounts),
                })}
                max={maxAccounts}
                min={1}
                name="count"
            />
            <FieldSet className="gap-4">
                <FieldLegend variant="label">
                    {t('portfolio.couponDiscounts')}
                </FieldLegend>
                <FormControlField
                    control={form.control}
                    isDisabled={plan.fees.oneTimeEval === 0}
                    label={t('discount.eval')}
                    name="evalDiscountPercent"
                >
                    {({ describedBy, field, id, isInvalid }) => (
                        <>
                            <PercentInput
                                describedBy={describedBy}
                                id={id}
                                isDisabled={plan.fees.oneTimeEval === 0}
                                isInvalid={isInvalid}
                                onChange={field.onChange}
                                value={field.value}
                            />
                            <DiscountedPrice percent={evalDiscountPercent}>
                                {describeEvalFee(
                                    toolsText,
                                    plan.fees,
                                    purchaseDiscounts,
                                )}
                            </DiscountedPrice>
                        </>
                    )}
                </FormControlField>
                <FormControlField
                    control={form.control}
                    isDisabled={
                        plan.fees.activation === 0 || isActivationLinked
                    }
                    label={t('discount.activation')}
                    name="activationDiscountPercent"
                >
                    {({ describedBy, field, id, isInvalid }) => (
                        <>
                            <div className="flex items-stretch gap-2">
                                <PercentInput
                                    describedBy={describedBy}
                                    id={id}
                                    isDisabled={
                                        plan.fees.activation === 0 ||
                                        isActivationLinked
                                    }
                                    isInvalid={isInvalid}
                                    onChange={field.onChange}
                                    value={
                                        isActivationLinked
                                            ? evalDiscountPercent
                                            : field.value
                                    }
                                />
                                <Toggle
                                    className="whitespace-nowrap"
                                    disabled={plan.fees.activation === 0}
                                    onPressedChange={(isLinked: boolean) =>
                                        form.setValue(
                                            'linkActivationDiscount',
                                            isLinked,
                                        )
                                    }
                                    pressed={isActivationLinked}
                                    size="sm"
                                    variant="outline"
                                >
                                    {t('discount.matchEval')}
                                </Toggle>
                            </div>
                            <DiscountedPrice
                                percent={
                                    isActivationLinked
                                        ? evalDiscountPercent
                                        : activationDiscountPercent
                                }
                            >
                                {describeActivationFee(
                                    toolsText,
                                    plan.fees,
                                    purchaseDiscounts,
                                )}
                            </DiscountedPrice>
                        </>
                    )}
                </FormControlField>
                <FormControlField
                    control={form.control}
                    isDisabled={plan.fees.monthlySubscription === 0}
                    label={t('discount.monthlySubscription')}
                    name="monthlySubscriptionDiscountPercent"
                >
                    {({ describedBy, field, id, isInvalid }) => (
                        <>
                            <PercentInput
                                describedBy={describedBy}
                                id={id}
                                isDisabled={plan.fees.monthlySubscription === 0}
                                isInvalid={isInvalid}
                                onChange={field.onChange}
                                value={field.value}
                            />
                            <DiscountedPrice
                                percent={monthlySubscriptionDiscountPercent}
                            >
                                {describeMonthlySubscriptionFee(
                                    toolsText,
                                    plan.fees,
                                    purchaseDiscounts,
                                )}
                            </DiscountedPrice>
                        </>
                    )}
                </FormControlField>
                <FormControlField
                    control={form.control}
                    isDisabled={!hasResetOption(plan.fees)}
                    label={t('discount.reset')}
                    name="resetDiscountPercent"
                >
                    {({ describedBy, field, id, isInvalid }) => (
                        <>
                            <PercentInput
                                describedBy={describedBy}
                                id={id}
                                isDisabled={!hasResetOption(plan.fees)}
                                isInvalid={isInvalid}
                                onChange={field.onChange}
                                value={field.value}
                            />
                            <DiscountedPrice
                                percent={
                                    hasResetOption(plan.fees)
                                        ? resetDiscountPercent
                                        : evalDiscountPercent
                                }
                            >
                                {describeResetFee(
                                    toolsText,
                                    plan.fees,
                                    purchaseDiscounts,
                                )}
                            </DiscountedPrice>
                        </>
                    )}
                </FormControlField>
                {hasCouponDiscount(coupon) && (
                    <Button
                        className="w-fit px-0"
                        onClick={() => {
                            form.setValue('activationDiscountPercent', 0);
                            form.setValue('evalDiscountPercent', 0);
                            form.setValue('linkActivationDiscount', false);
                            form.setValue(
                                'monthlySubscriptionDiscountPercent',
                                0,
                            );
                            form.setValue('resetDiscountPercent', 0);
                        }}
                        size="sm"
                        type="button"
                        variant="link"
                    >
                        {t('portfolio.resetDiscounts')}
                    </Button>
                )}
            </FieldSet>
            <FieldSet className="gap-4">
                <FieldLegend variant="label">
                    {t('portfolio.contractSizing')}
                </FieldLegend>
                <div className="grid gap-4 md:grid-cols-2">
                    <FormSelectField
                        control={form.control}
                        keyOf={(value) => value ?? GLOBAL_SIZING_KEY}
                        label={t('column.instrument')}
                        name="instrument"
                        onValueChange={(value) => {
                            if (value === null) {
                                form.setValue('stopPoints', null);
                                return;
                            }
                            if (form.getValues('stopPoints') === null) {
                                form.setValue(
                                    'stopPoints',
                                    globalStopPoints ?? NaN,
                                );
                            }
                        }}
                        options={instrumentOptions}
                    />
                    <FormNumberField
                        control={form.control}
                        isDisabled={instrument === null}
                        label={t('fieldLabel.stopPoints')}
                        max={STOP_POINTS_BOUNDS.max}
                        min={STOP_POINTS_BOUNDS.min}
                        name="stopPoints"
                    />
                </div>
            </FieldSet>
        </FormDialog>
    );
}

function DiscountedPrice({
    children,
    percent,
}: {
    readonly children: ReactNode;
    readonly percent: number;
}) {
    return percent >= DISCOUNT_BOUNDS.min && percent <= DISCOUNT_BOUNDS.max ? (
        <FieldDescription>{children}</FieldDescription>
    ) : null;
}

function portfolioEntryFormSchema(firms: readonly TradingFirm[]) {
    return z
        .object({
            activationDiscountPercent: wireEntry.activationDiscountPercent,
            count: wireEntry.count,
            evalDiscountPercent: wireEntry.evalDiscountPercent,
            firmId: z.enum(FirmId),
            id: wireEntry.id,
            instrument: wireEntry.instrument.unwrap(),
            linkActivationDiscount: wireEntry.linkActivationDiscount,
            monthlySubscriptionDiscountPercent:
                wireEntry.monthlySubscriptionDiscountPercent.unwrap(),
            planId: z.custom<PlanId>(),
            resetDiscountPercent: wireEntry.resetDiscountPercent.unwrap(),
            stopPoints: wireEntry.stopPoints.unwrap(),
        })
        .superRefine((entry, context) => {
            const firm = firms.find(
                (candidate) => candidate.id === entry.firmId,
            );
            const plan = firm?.findPlan(entry.planId);
            if (firm === undefined || plan === undefined) {
                context.addIssue({
                    code: 'custom',
                    message: errorText('propTools.portfolio.pickPlan'),
                    path: ['planId'],
                });
                return;
            }
            const maxAccounts = firm.maxFundedAccounts(plan);
            if (entry.count > maxAccounts) {
                context.addIssue({
                    code: 'custom',
                    message: errorText('propTools.portfolio.accountsCapped', {
                        firm: firm.displayName,
                        max: String(maxAccounts),
                    }),
                    path: ['count'],
                });
            }
        });
}

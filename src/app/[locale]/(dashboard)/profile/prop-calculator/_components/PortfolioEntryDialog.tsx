'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { type FieldErrors, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormDialog } from '~/components/FormDialog';
import {
    FormNumberField,
    FormSelectField,
    type FormSelectOption,
} from '~/components/FormFields';
import { PanelSubheading } from '~/components/PanelSubheading';
import { FieldRow } from '~/components/ui/field';
import { Separator } from '~/components/ui/separator';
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

import { CouponFields, type CouponPercentName } from './CouponFields';
import { type PortfolioEntry } from './types';

const GLOBAL_SIZING_KEY = 'global';
const SIZING_HEADING_ID = 'portfolio-entry-sizing-heading';
const COUPON_PERCENTS: readonly CouponPercentName[] = [
    'activationDiscountPercent',
    'evalDiscountPercent',
    'monthlySubscriptionDiscountPercent',
    'resetDiscountPercent',
];
const DIRTY = { shouldDirty: true } as const;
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
    const { t } = useText('propTools');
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

    function clampCount(next: Plan, owner: TradingFirm) {
        const current = form.getValues('count');
        if (Number.isFinite(current)) {
            form.setValue(
                'count',
                Math.min(current, owner.maxFundedAccounts(next)),
                { shouldDirty: true, shouldValidate: true },
            );
        }
    }

    return (
        <FormDialog
            className="sm:max-w-2xl"
            form={form}
            onCancel={onCancel}
            onSubmit={onSubmit}
            pending={false}
            submitLabel={submitLabel}
            title={title}
        >
            <FieldRow columns={2}>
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
            </FieldRow>
            <FieldRow columns={2}>
                <FormNumberField
                    control={form.control}
                    description={t('portfolio.accountsMax', {
                        firm: firm.displayName,
                        max: String(maxAccounts),
                    })}
                    isInteger
                    label={t('column.accounts')}
                    max={maxAccounts}
                    min={1}
                    name="count"
                />
            </FieldRow>
            <CouponFields
                accountCount={Number.isFinite(count) ? count : 1}
                discounts={coupon}
                errors={couponErrorsOf(form.formState.errors)}
                idPrefix="entry-"
                onChange={(patch) => {
                    const next = { ...coupon, ...patch };
                    form.setValue(
                        'activationDiscountPercent',
                        next.activationDiscountPercent,
                        DIRTY,
                    );
                    form.setValue(
                        'evalDiscountPercent',
                        next.evalDiscountPercent,
                        DIRTY,
                    );
                    form.setValue(
                        'linkActivationDiscount',
                        next.linkActivationDiscount,
                        DIRTY,
                    );
                    form.setValue(
                        'monthlySubscriptionDiscountPercent',
                        next.monthlySubscriptionDiscountPercent,
                        DIRTY,
                    );
                    form.setValue(
                        'resetDiscountPercent',
                        next.resetDiscountPercent,
                        DIRTY,
                    );
                    void form.trigger(COUPON_PERCENTS);
                }}
                plan={plan}
                titleAs="h3"
            />
            <Separator />
            <section
                aria-labelledby={SIZING_HEADING_ID}
                className="flex flex-col gap-4"
            >
                <PanelSubheading className="text-base" id={SIZING_HEADING_ID}>
                    {t('portfolio.contractSizing')}
                </PanelSubheading>
                <FieldRow columns={2}>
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
                </FieldRow>
            </section>
        </FormDialog>
    );
}

function couponErrorsOf(
    errors: FieldErrors<PortfolioEntry>,
): Partial<Record<CouponPercentName, string>> {
    return {
        activationDiscountPercent: errors.activationDiscountPercent?.message,
        evalDiscountPercent: errors.evalDiscountPercent?.message,
        monthlySubscriptionDiscountPercent:
            errors.monthlySubscriptionDiscountPercent?.message,
        resetDiscountPercent: errors.resetDiscountPercent?.message,
    };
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

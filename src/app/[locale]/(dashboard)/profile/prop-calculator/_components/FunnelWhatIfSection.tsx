'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type UseFormRegisterReturn, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { LabelWithInfo } from '~/components/LabelWithInfo';
import { StatStrip } from '~/components/StatStrip';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLegend,
    FieldSet,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Separator } from '~/components/ui/separator';
import { sentenceOf } from '~/lib/i18n/sentenceOf';
import { useText } from '~/lib/i18n/useText';
import { dollars, floorToWholeCents, fraction } from '~/lib/prop-calculator';
import {
    attemptEconomics,
    type EconomicsDisclosure,
    fundedValueFrom,
    type FundedValueToAttemptCost,
    fundedValueToAttemptCostLabel,
    funnelWhatIf,
    type FunnelWhatIf,
} from '~/lib/prop-calculator/economics';

const WHAT_IF_VALIDATION_MESSAGE_ID = 'cash-flow-what-if-validation-message';

export interface FunnelWhatIfFormResult {
    disclosures: readonly EconomicsDisclosure[];
    fundedValueToAttemptCost: FundedValueToAttemptCost | null;
    result: FunnelWhatIf;
}

export interface FunnelWhatIfFormValues {
    attemptCost: string;
    attempts: string;
    averagePayout: string;
    passRate: string;
    payoutRate: string;
}

const EMPTY_WHAT_IF_FORM: FunnelWhatIfFormValues = {
    attemptCost: '',
    attempts: '',
    averagePayout: '',
    passRate: '',
    payoutRate: '',
};

const numericText = z.string().transform(Number);

const percentField = numericText.pipe(z.number().min(0).max(100));

const funnelWhatIfFormSchema = z.object({
    attemptCost: numericText
        .pipe(z.number().nonnegative())
        .transform(floorToWholeCents),
    attempts: numericText.pipe(z.number().int().positive()),
    averagePayout: numericText
        .pipe(z.number().nonnegative())
        .transform(floorToWholeCents),
    passRate: percentField,
    payoutRate: percentField,
});

export function funnelWhatIfFromForm(
    values: FunnelWhatIfFormValues,
): FunnelWhatIfFormResult | null {
    const parsed = funnelWhatIfFormSchema.safeParse(values);
    if (!parsed.success) return null;
    const attemptCost = dollars(parsed.data.attemptCost);
    const averagePayout = dollars(parsed.data.averagePayout);
    const passProbability = fraction(parsed.data.passRate / 100);
    const payoutProbabilityGivenFunded = fraction(parsed.data.payoutRate / 100);
    const funnel = funnelWhatIf({
        attemptCost,
        attempts: parsed.data.attempts,
        averagePayout,
        passProbability,
        payoutProbabilityGivenFunded,
    });
    if (funnel.value === null) return null;
    const fundedValue = fundedValueFrom({
        averagePayout,
        payoutProbabilityGivenFunded,
        payoutsPerPaidFunded: 1,
    });
    const economics =
        fundedValue.value === null
            ? null
            : attemptEconomics({
                  attemptCost,
                  fundedValue: fundedValue.value,
                  passProbability,
              });
    return {
        disclosures: funnel.disclosures,
        fundedValueToAttemptCost:
            economics?.value?.fundedValueToAttemptCost.value ?? null,
        result: funnel.value,
    };
}

export default function FunnelWhatIfSection() {
    const { format, t } = useText('propTools');
    const engineText = useText('propEngine');
    const whatIfForm = useForm<FunnelWhatIfFormValues>({
        defaultValues: EMPTY_WHAT_IF_FORM,
        mode: 'onChange',
        resolver: zodResolver(funnelWhatIfFormSchema, undefined, {
            raw: true,
        }),
    });
    const { isValid } = whatIfForm.formState;
    const [attemptCost, attempts, averagePayout, passRate, payoutRate] =
        useWatch({
            control: whatIfForm.control,
            name: [
                'attemptCost',
                'attempts',
                'averagePayout',
                'passRate',
                'payoutRate',
            ],
        });
    const values: FunnelWhatIfFormValues = {
        attemptCost,
        attempts,
        averagePayout,
        passRate,
        payoutRate,
    };
    const isFilled = [
        values.attemptCost,
        values.attempts,
        values.averagePayout,
        values.passRate,
        values.payoutRate,
    ].every((value) => value.trim() !== '');
    const outcome = isFilled && isValid ? funnelWhatIfFromForm(values) : null;
    const isInvalid = isFilled && outcome === null;

    return (
        <div className="flex flex-col gap-3">
            <Separator />
            <FieldSet className="gap-3">
                <FieldLegend variant="label">{t('funnel.legend')}</FieldLegend>
                <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
                    <WhatIfField
                        id="cash-flow-what-if-attempts"
                        invalid={isInvalid}
                        label={t('funnel.attempts')}
                        registration={whatIfForm.register('attempts')}
                    />
                    <WhatIfField
                        id="cash-flow-what-if-pass-rate"
                        invalid={isInvalid}
                        label={t('funnel.passRate')}
                        registration={whatIfForm.register('passRate')}
                    />
                    <WhatIfField
                        id="cash-flow-what-if-payout-rate"
                        info={t('funnel.payoutRateInfo')}
                        invalid={isInvalid}
                        label={t('funnel.payoutRate')}
                        registration={whatIfForm.register('payoutRate')}
                    />
                    <WhatIfField
                        id="cash-flow-what-if-average-payout"
                        invalid={isInvalid}
                        label={t('funnel.averagePayout')}
                        registration={whatIfForm.register('averagePayout')}
                    />
                    <WhatIfField
                        id="cash-flow-what-if-attempt-cost"
                        invalid={isInvalid}
                        label={t('funnel.attemptCost')}
                        registration={whatIfForm.register('attemptCost')}
                    />
                </div>
                {isInvalid ? (
                    <FieldError id={WHAT_IF_VALIDATION_MESSAGE_ID}>
                        {t('funnel.invalid')}
                    </FieldError>
                ) : isFilled ? null : (
                    <FieldDescription>{t('funnel.hint')}</FieldDescription>
                )}
            </FieldSet>
            {outcome === null ? null : (
                <>
                    <StatStrip
                        items={[
                            {
                                id: 'passed',
                                label: t('funnel.passed'),
                                value: format.number(outcome.result.passed, 1),
                            },
                            {
                                id: 'paid',
                                label: t('funnel.paid'),
                                value: format.number(outcome.result.paid, 1),
                            },
                            {
                                id: 'fees',
                                label: t('funnel.fees'),
                                value: format.currency(outcome.result.fees),
                            },
                            {
                                id: 'payouts',
                                label: t('funnel.payouts'),
                                value: format.currency(outcome.result.payouts),
                            },
                            {
                                id: 'net',
                                label: t('funnel.net'),
                                value: format.currency(outcome.result.net),
                            },
                            {
                                id: 'payout-multiple',
                                label: t('funnel.payoutMultiple'),
                                value: (
                                    <ValueOrMissing
                                        reason={t('missingReason.whatIf')}
                                        value={
                                            outcome.result.payoutMultiple
                                                .value === null
                                                ? null
                                                : format.currency(
                                                      outcome.result
                                                          .payoutMultiple.value,
                                                      2,
                                                  )
                                        }
                                    />
                                ),
                            },
                        ]}
                    />
                    <p className="text-xs text-muted-foreground">
                        {[
                            ...outcome.disclosures.map((disclosure) =>
                                engineText.t(
                                    `economics.disclosure.${disclosure}`,
                                ),
                            ),
                            ...(outcome.fundedValueToAttemptCost === null
                                ? []
                                : [
                                      fundedValueToAttemptCostLabel(
                                          engineText,
                                          outcome.fundedValueToAttemptCost
                                              .netToOne,
                                      ),
                                  ]),
                        ]
                            .map((note) => sentenceOf(note))
                            .join(' ')}
                    </p>
                </>
            )}
        </div>
    );
}

function WhatIfField({
    id,
    info,
    invalid = false,
    label,
    registration,
}: {
    id: string;
    info?: string;
    invalid?: boolean;
    label: string;
    registration: UseFormRegisterReturn;
}) {
    return (
        <Field data-invalid={invalid}>
            <LabelWithInfo htmlFor={id} info={info} label={label} />
            <Input
                {...registration}
                aria-describedby={
                    invalid ? WHAT_IF_VALIDATION_MESSAGE_ID : undefined
                }
                aria-invalid={invalid}
                id={id}
                inputMode="decimal"
                type="number"
            />
        </Field>
    );
}

'use client';

import { useState } from 'react';

import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { FieldRow } from '~/components/ui/field';
import { useText } from '~/lib/i18n/useText';
import {
    dollars,
    type Dollars,
    floorToWholeCents,
    fraction,
} from '~/lib/prop-calculator';
import {
    fundedValueFrom,
    funnelWhatIf,
    type FunnelWhatIf,
} from '~/lib/prop-calculator/economics';

import { CheckedField } from './CheckedField';
import { largeCurrency } from './largeCurrency';
import { checkNumber, type NumberRule, numberRuleText } from './numberRule';

enum FunnelField {
    AttemptCost = 'attemptCost',
    Attempts = 'attempts',
    AveragePayout = 'averagePayout',
    PassRate = 'passRate',
    PayoutRate = 'payoutRate',
}

export interface FunnelWhatIfFormResult {
    fundedValue: Dollars;
    result: FunnelWhatIf;
}

export type FunnelWhatIfFormValues = Readonly<Record<FunnelField, string>>;

const EMPTY_WHAT_IF_FORM: FunnelWhatIfFormValues = {
    [FunnelField.AttemptCost]: '',
    [FunnelField.Attempts]: '',
    [FunnelField.AveragePayout]: '',
    [FunnelField.PassRate]: '',
    [FunnelField.PayoutRate]: '',
};

const PERCENT_RULE: NumberRule = { max: 100, min: 0 };
const MONEY_RULE: NumberRule = { max: 1_000_000, min: 0 };

const FIELD_RULES: Readonly<Record<FunnelField, NumberRule>> = {
    [FunnelField.AttemptCost]: MONEY_RULE,
    [FunnelField.Attempts]: { isWhole: true, max: 100_000, min: 1 },
    [FunnelField.AveragePayout]: MONEY_RULE,
    [FunnelField.PassRate]: PERCENT_RULE,
    [FunnelField.PayoutRate]: PERCENT_RULE,
};

const FIELD_EXAMPLES: Readonly<Record<FunnelField, number>> = {
    [FunnelField.AttemptCost]: 150,
    [FunnelField.Attempts]: 40,
    [FunnelField.AveragePayout]: 1500,
    [FunnelField.PassRate]: 30,
    [FunnelField.PayoutRate]: 50,
};

const FIELD_ORDER = [
    FunnelField.Attempts,
    FunnelField.PassRate,
    FunnelField.PayoutRate,
    FunnelField.AveragePayout,
    FunnelField.AttemptCost,
] as const;

const FIELD_IDS: Readonly<Record<FunnelField, string>> = {
    [FunnelField.AttemptCost]: 'cash-flow-what-if-attempt-cost',
    [FunnelField.Attempts]: 'cash-flow-what-if-attempts',
    [FunnelField.AveragePayout]: 'cash-flow-what-if-average-payout',
    [FunnelField.PassRate]: 'cash-flow-what-if-pass-rate',
    [FunnelField.PayoutRate]: 'cash-flow-what-if-payout-rate',
};

const WHOLE_COUNT_FROM = 10;

export function funnelWhatIfFromForm(
    values: FunnelWhatIfFormValues,
): FunnelWhatIfFormResult | null {
    const read = (field: FunnelField) =>
        checkNumber(values[field], FIELD_RULES[field]).value;
    const attempts = read(FunnelField.Attempts);
    const cost = read(FunnelField.AttemptCost);
    const passRate = read(FunnelField.PassRate);
    const payout = read(FunnelField.AveragePayout);
    const payoutRate = read(FunnelField.PayoutRate);
    if (
        attempts === null ||
        cost === null ||
        passRate === null ||
        payout === null ||
        payoutRate === null
    ) {
        return null;
    }
    const attemptCost = dollars(floorToWholeCents(cost));
    const averagePayout = dollars(floorToWholeCents(payout));
    const passProbability = fraction(passRate / 100);
    const payoutProbabilityGivenFunded = fraction(payoutRate / 100);
    const funnel = funnelWhatIf({
        attemptCost,
        attempts,
        averagePayout,
        passProbability,
        payoutProbabilityGivenFunded,
    });
    const fundedValue = fundedValueFrom({
        averagePayout,
        payoutProbabilityGivenFunded,
        payoutsPerPaidFunded: 1,
    });
    return funnel.value === null || fundedValue.value === null
        ? null
        : { fundedValue: fundedValue.value, result: funnel.value };
}

export default function FunnelWhatIfSection() {
    const { format, t } = useText('propTools');
    const pagesText = useText('propToolPages');
    const [values, setValues] = useState(EMPTY_WHAT_IF_FORM);
    const outcome = funnelWhatIfFromForm(values);
    const refusedCount = FIELD_ORDER.filter(
        (field) => checkNumber(values[field], FIELD_RULES[field]).isRefused,
    ).length;
    const countText = (count: number) =>
        format.number(count, count < WHOLE_COUNT_FROM ? 1 : 0);

    return (
        <ToolPanel title={t('funnel.legend')} titleAs="h3">
            <FieldRow className="md:grid-cols-3 lg:grid-cols-5" isPairedOnPhone>
                {FIELD_ORDER.map((field) => {
                    const rule = FIELD_RULES[field];
                    return (
                        <CheckedField
                            error={
                                checkNumber(values[field], rule).isRefused
                                    ? numberRuleText(pagesText, rule)
                                    : null
                            }
                            id={FIELD_IDS[field]}
                            info={
                                field === FunnelField.PayoutRate
                                    ? t('funnel.payoutRateInfo')
                                    : undefined
                            }
                            isWhole={rule.isWhole}
                            key={field}
                            label={t(`funnel.${field}`)}
                            onTextChange={(text) =>
                                setValues((current) => ({
                                    ...current,
                                    [field]: text,
                                }))
                            }
                            placeholder={pagesText.t('numberRule.example', {
                                value: format.exact(FIELD_EXAMPLES[field]),
                            })}
                            text={values[field]}
                        />
                    );
                })}
            </FieldRow>
            {outcome === null ? (
                <p className="m-0 text-sm text-ink-muted">
                    {refusedCount === 0
                        ? t('funnel.hint')
                        : pagesText.t('payoutPlanner.fixField', {
                              count: refusedCount,
                          })}
                </p>
            ) : (
                <>
                    <StatStrip
                        items={[
                            {
                                id: 'passed',
                                label: t('funnel.passed'),
                                value: countText(outcome.result.passed),
                            },
                            {
                                id: 'paid',
                                label: t('funnel.paid'),
                                value: countText(outcome.result.paid),
                            },
                            {
                                id: 'fees',
                                label: t('funnel.fees'),
                                value: largeCurrency(
                                    format,
                                    outcome.result.fees,
                                ),
                            },
                            {
                                id: 'payouts',
                                label: t('funnel.payouts'),
                                value: largeCurrency(
                                    format,
                                    outcome.result.payouts,
                                ),
                            },
                            {
                                id: 'net',
                                label: t('funnel.net'),
                                value: largeCurrency(
                                    format,
                                    outcome.result.net,
                                ),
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
                        mostColumns={3}
                    />
                    <p className="m-0 text-sm text-ink-muted">
                        {t('funnel.fundedWorth', {
                            cost: format.wholeOrCentsCurrency(
                                Number(values.attemptCost),
                            ),
                            worth: format.currency(outcome.fundedValue),
                        })}
                    </p>
                </>
            )}
        </ToolPanel>
    );
}

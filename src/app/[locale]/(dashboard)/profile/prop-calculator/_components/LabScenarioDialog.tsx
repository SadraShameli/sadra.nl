'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { FormDialog } from '~/components/FormDialog';
import {
    FormControlField,
    FormNumberField,
    FormSelectField,
    type FormSelectOption,
    FormTextField,
} from '~/components/FormFields';
import { FieldRow } from '~/components/ui/field';
import { useText } from '~/lib/i18n/useText';
import {
    ALL_INSTRUMENTS,
    CorrelationMode,
    type InstrumentSymbol,
} from '~/lib/prop-calculator';
import {
    CALCULATOR_SCALAR_BOUNDS,
    LAB_SCENARIO_BOUNDS,
    labScenarioSchema,
} from '~/lib/schemas/url';

import DayStopRulePicker from './DayStopRulePicker';
import { labScenarioLabel, storedLabScenarioLabel } from './labScenarioLabel';
import { type LabScenario } from './types';

const PERCENT = 100;
const NOT_ENFORCED_KEY = 'not-enforced';
const WINRATE_BOUNDS = CALCULATOR_SCALAR_BOUNDS.wr;
const RR_BOUNDS = CALCULATOR_SCALAR_BOUNDS.rr;
const TRADES_PER_DAY_BOUNDS = CALCULATOR_SCALAR_BOUNDS.tpd;
const STOP_POINTS_BOUNDS = CALCULATOR_SCALAR_BOUNDS.sp;
const ACCOUNTS_BOUNDS = LAB_SCENARIO_BOUNDS.accounts;
const RISK_BOUNDS = LAB_SCENARIO_BOUNDS.riskPerTrade;

export function LabScenarioDialog({
    initial,
    onCancel,
    onSubmit,
    submitLabel,
    title,
}: {
    initial: LabScenario;
    onCancel: () => void;
    onSubmit: (scenario: LabScenario) => void;
    submitLabel: string;
    title: string;
}) {
    const toolsText = useText('propTools');
    const { t } = toolsText;
    const instrumentOptions: readonly FormSelectOption<InstrumentSymbol | null>[] =
        [
            { label: t('notEnforced'), value: null },
            ...ALL_INSTRUMENTS.map((spec) => ({
                label: spec.symbol,
                value: spec.symbol,
            })),
        ];
    const correlationOptions: readonly FormSelectOption<CorrelationMode>[] =
        Object.values(CorrelationMode).map((mode) => ({
            label: t(`lab.correlation.${mode}`),
            value: mode,
        }));
    const form = useForm({
        defaultValues: {
            ...initial,
            label: labScenarioLabel(toolsText, initial.label),
        },
        resolver: zodResolver(labScenarioSchema),
    });
    const [isDayStopValid, setIsDayStopValid] = useState(true);
    const [accounts, correlation, instrument] = useWatch({
        control: form.control,
        name: ['accounts', 'correlation', 'instrument'],
    });
    return (
        <FormDialog
            form={form}
            onCancel={onCancel}
            onSubmit={(scenario) => {
                if (!isDayStopValid) return;
                onSubmit({
                    ...scenario,
                    label: storedLabScenarioLabel(toolsText, scenario.label),
                });
            }}
            pending={false}
            submitLabel={submitLabel}
            title={title}
        >
            <FormTextField
                control={form.control}
                label={t('lab.field.label')}
                name="label"
            />
            <FieldRow>
                <FormNumberField
                    control={form.control}
                    label={t('lab.field.riskPerTrade')}
                    max={RISK_BOUNDS.max}
                    min={RISK_BOUNDS.min}
                    name="riskPerTrade"
                />
                <FormNumberField
                    control={form.control}
                    label={t('lab.field.winRate')}
                    max={Math.round(WINRATE_BOUNDS.max * PERCENT)}
                    min={Math.round(WINRATE_BOUNDS.min * PERCENT)}
                    name="winrate"
                    scale={PERCENT}
                />
                <FormNumberField
                    control={form.control}
                    label={t('lab.field.rewardToRisk')}
                    max={RR_BOUNDS.max}
                    min={RR_BOUNDS.min}
                    name="rrRatio"
                />
                <FormNumberField
                    control={form.control}
                    isInteger
                    label={t('lab.field.tradesPerDay')}
                    max={TRADES_PER_DAY_BOUNDS.max}
                    min={TRADES_PER_DAY_BOUNDS.min}
                    name="tradesPerDay"
                />
                <FormSelectField
                    control={form.control}
                    keyOf={(value) => value ?? NOT_ENFORCED_KEY}
                    label={t('lab.field.instrument')}
                    name="instrument"
                    onValueChange={(value) => {
                        if (value === null) {
                            form.setValue('stopPoints', null);
                            return;
                        }
                        if (form.getValues('stopPoints') === null) {
                            form.setValue('stopPoints', NaN);
                        }
                    }}
                    options={instrumentOptions}
                />
                <FormNumberField
                    control={form.control}
                    isDisabled={instrument === null}
                    label={t('lab.field.stopPoints')}
                    max={STOP_POINTS_BOUNDS.max}
                    min={STOP_POINTS_BOUNDS.min}
                    name="stopPoints"
                />
                <FormNumberField
                    control={form.control}
                    isInteger
                    label={t('lab.field.accounts')}
                    max={ACCOUNTS_BOUNDS.max}
                    min={ACCOUNTS_BOUNDS.min}
                    name="accounts"
                    onValueChange={(value) => {
                        if (
                            Number.isSafeInteger(value) &&
                            value >= ACCOUNTS_BOUNDS.min &&
                            value <= ACCOUNTS_BOUNDS.max &&
                            form.getValues('groups') > value
                        ) {
                            form.setValue('groups', value);
                        }
                    }}
                />
                <FormSelectField
                    control={form.control}
                    description={t(`lab.modeHint.${correlation}`)}
                    keyOf={(value) => value}
                    label={t('lab.field.mode')}
                    name="correlation"
                    options={correlationOptions}
                />
                <FormNumberField
                    control={form.control}
                    isDisabled={correlation !== CorrelationMode.Grouped}
                    isInteger
                    label={t('lab.field.groups')}
                    max={accounts}
                    min={1}
                    name="groups"
                />
                <FormControlField
                    control={form.control}
                    label={t('lab.field.dayStop')}
                    name="dayStop"
                >
                    {({ field, id }) => (
                        <DayStopRulePicker
                            id={id}
                            onChange={(rule) => {
                                setIsDayStopValid(true);
                                field.onChange(rule);
                            }}
                            onInvalid={() => setIsDayStopValid(false)}
                            value={field.value}
                        />
                    )}
                </FormControlField>
            </FieldRow>
        </FormDialog>
    );
}

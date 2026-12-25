'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormDialog } from '~/components/FormDialog';
import {
    FormControlField,
    FormNumberField,
    FormSelectField,
    type FormSelectOption,
    FormTextField,
} from '~/components/FormFields';
import { FieldRow } from '~/components/ui/field';
import { errorText } from '~/lib/i18n/ErrorText';
import { useText } from '~/lib/i18n/useText';
import {
    ALL_INSTRUMENTS,
    CorrelationMode,
    type InstrumentSymbol,
} from '~/lib/prop-calculator';
import { LAB_SCENARIO_BOUNDS, labScenarioSchema } from '~/lib/schemas/url';

import DayStopRulePicker from './DayStopRulePicker';
import { labScenarioLabel, storedLabScenarioLabel } from './labScenarioLabel';
import { type LabScenario } from './types';

const MISSING_NAME = errorText('validation.enterName');
const scenarioNameSchema = z
    .string()
    .refine((name) => name.trim() !== '', { error: MISSING_NAME });
const namedScenarioSchema = labScenarioSchema.and(
    z.object({ label: scenarioNameSchema }),
);
const PERCENT = 100;
const NOT_ENFORCED_KEY = 'not-enforced';
const ACCOUNTS_BOUNDS = LAB_SCENARIO_BOUNDS.accounts;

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
        resolver: zodResolver(namedScenarioSchema),
    });
    const [isDayStopValid, setIsDayStopValid] = useState(true);
    const [correlation, instrument] = useWatch({
        control: form.control,
        name: ['correlation', 'instrument'],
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
                    name="riskPerTrade"
                />
                <FormNumberField
                    control={form.control}
                    label={t('lab.field.winRate')}
                    name="winrate"
                    scale={PERCENT}
                />
                <FormNumberField
                    control={form.control}
                    label={t('lab.field.rewardToRisk')}
                    name="rrRatio"
                />
                <FormNumberField
                    control={form.control}
                    isInteger
                    label={t('lab.field.tradesPerDay')}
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
                    name="stopPoints"
                />
                <FormNumberField
                    control={form.control}
                    isInteger
                    label={t('lab.field.accounts')}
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

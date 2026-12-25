'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import type { TradeAssessmentRow } from '~/lib/trading/types';

import { SegmentedSwitch } from '~/components/dashboard';
import { FormDialog } from '~/components/FormDialog';
import { FormControlField, FormNumberField } from '~/components/FormFields';
import { reportActionFailure } from '~/components/reportActionFailure';
import { NumberInput } from '~/components/TypedNumberInput';
import { Dialog } from '~/components/ui/dialog';
import {
    FieldLegend,
    FieldRow,
    FieldSet,
    OptionalMark,
} from '~/components/ui/field';
import { Textarea } from '~/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { errorText } from '~/lib/i18n/ErrorText';
import { useText } from '~/lib/i18n/useText';
import {
    executionDeviationSchema,
    outcomeSchema,
    refuseOppositeR,
    takenRiskSchema,
} from '~/lib/schemas/trading';
import { recordAssessmentOutcome } from '~/lib/trading/actions';
import {
    EXECUTION_DEVIATION_VALUES,
    OUTCOME_VALUES,
} from '~/lib/trading/types';

import { ChoiceCards } from './WizardFields';

enum PlanFollowed {
    No = 'no',
    Yes = 'yes',
}

const noNumberSchema = z.nan().transform(() => null);

const outcomeFormSchema = z
    .object({
        actualRisk: noNumberSchema.or(takenRiskSchema),
        deviations: z.array(executionDeviationSchema),
        followedPlan: z.boolean().nullable(),
        notes: z.string(),
        outcome: outcomeSchema.nullable().transform((outcome, context) => {
            if (outcome !== null) return outcome;
            context.addIssue({
                code: 'custom',
                message: errorText('trading.chooseResult'),
            });
            return z.NEVER;
        }),
        outcomeR: noNumberSchema.or(z.number()),
    })
    .superRefine(refuseOppositeR);

interface OutcomeDialogProperties {
    readonly assessmentId: string;
    readonly onOpenChange: (isOpen: boolean) => void;
    readonly open: boolean;
    readonly saved: null | SavedOutcome;
}

type OutcomeValues = z.input<typeof outcomeFormSchema>;

type SavedOutcome = Pick<
    TradeAssessmentRow,
    | 'actualRiskTaken'
    | 'executionDeviations'
    | 'followedPlan'
    | 'outcome'
    | 'outcomeNotes'
    | 'outcomeR'
>;

export function OutcomeDialog(properties: OutcomeDialogProperties) {
    const values = outcomeValuesOf(properties.saved);
    return (
        <OutcomeFormDialog
            {...properties}
            key={JSON.stringify([properties.assessmentId, values])}
            values={values}
        />
    );
}

function followedValue(isFollowed: boolean | null): null | PlanFollowed {
    if (isFollowed === null) return null;
    return isFollowed ? PlanFollowed.Yes : PlanFollowed.No;
}

function OutcomeFormDialog({
    assessmentId,
    onOpenChange,
    open,
    saved,
    values: defaultValues,
}: OutcomeDialogProperties & { readonly values: OutcomeValues }) {
    type OutcomeAnswers = z.output<typeof outcomeFormSchema>;
    const { t } = useText('tradeChecklist');
    const [isSaving, startSave] = useTransition();
    const form = useForm<OutcomeValues, unknown, OutcomeAnswers>({
        defaultValues,
        resolver: zodResolver(outcomeFormSchema),
    });
    const followedPlan = useWatch({
        control: form.control,
        name: 'followedPlan',
    });
    const outcome = useWatch({ control: form.control, name: 'outcome' });

    const save = (answers: OutcomeAnswers) => {
        startSave(async () => {
            try {
                await recordAssessmentOutcome({
                    actualRiskTaken: answers.actualRisk,
                    executionDeviations:
                        answers.followedPlan === false &&
                        answers.deviations.length > 0
                            ? answers.deviations
                            : null,
                    followedPlan: answers.followedPlan,
                    id: assessmentId,
                    notes: answers.notes.trim() || null,
                    outcome: answers.outcome,
                    outcomeR: answers.outcomeR,
                });
                onOpenChange(false);
            } catch (error) {
                reportActionFailure(error, t('outcome.saveFailed'));
            }
        });
    };

    return (
        <Dialog onOpenChange={onOpenChange} open={open}>
            <FormDialog
                className="app-trade-checklist__outcome-dialog"
                form={form}
                onCancel={() => onOpenChange(false)}
                onSubmit={save}
                pending={isSaving}
                submitLabel={t('outcome.save')}
                title={t(
                    saved?.outcome == null
                        ? 'report.recordOutcome'
                        : 'outcome.edit',
                )}
            >
                <Controller
                    control={form.control}
                    name="outcome"
                    render={({ field, fieldState }) => (
                        <ChoiceCards
                            className="md:grid-cols-4"
                            error={fieldState.error}
                            legend={t('shared.outcome')}
                            onValueChange={(outcome) => {
                                field.onChange(outcome);
                                if (form.getFieldState('outcomeR').invalid)
                                    void form.trigger('outcomeR');
                            }}
                            options={OUTCOME_VALUES.map((value) => ({
                                label: t(`labels.outcomes.${value}`),
                                value,
                            }))}
                            value={field.value}
                        />
                    )}
                />
                <FieldRow isPairedOnPhone>
                    <FormControlField
                        control={form.control}
                        isOptional
                        label={t('outcome.actualR')}
                        name="outcomeR"
                    >
                        {({ describedBy, field, id, isInvalid }) => (
                            <NumberInput
                                aria-describedby={describedBy}
                                aria-invalid={isInvalid}
                                id={id}
                                inputMode="text"
                                name={field.name}
                                onBlur={field.onBlur}
                                onChange={field.onChange}
                                placeholder={outcome === 'loss' ? '-1' : '2'}
                                ref={field.ref}
                                value={field.value}
                            />
                        )}
                    </FormControlField>
                    <FormNumberField
                        control={form.control}
                        isOptional
                        label={t('outcome.actualRisk')}
                        name="actualRisk"
                        placeholder="250"
                    />
                </FieldRow>
                <Controller
                    control={form.control}
                    name="followedPlan"
                    render={({ field }) => (
                        <FieldSet className="gap-3">
                            <FieldLegend variant="label">
                                {t('outcome.followedPlan')} <OptionalMark />
                            </FieldLegend>
                            <SegmentedSwitch
                                isFullWidth
                                label={t('outcome.followedPlan')}
                                onValueChange={(value) =>
                                    field.onChange(value === PlanFollowed.Yes)
                                }
                                options={[
                                    {
                                        label: t('outcome.yes'),
                                        value: PlanFollowed.Yes,
                                    },
                                    {
                                        label: t('outcome.no'),
                                        value: PlanFollowed.No,
                                    },
                                ]}
                                value={followedValue(field.value)}
                            />
                        </FieldSet>
                    )}
                />
                {followedPlan === false && (
                    <Controller
                        control={form.control}
                        name="deviations"
                        render={({ field }) => (
                            <FieldSet className="gap-3">
                                <FieldLegend variant="label">
                                    {t('outcome.deviations')} <OptionalMark />
                                </FieldLegend>
                                <ToggleGroup
                                    aria-label={t('outcome.deviations')}
                                    className="grid w-full grid-cols-2 items-stretch"
                                    onValueChange={(selected: string[]) =>
                                        field.onChange(
                                            EXECUTION_DEVIATION_VALUES.filter(
                                                (value) =>
                                                    selected.includes(value),
                                            ),
                                        )
                                    }
                                    spacing={2}
                                    type="multiple"
                                    value={field.value}
                                    variant="outline"
                                >
                                    {EXECUTION_DEVIATION_VALUES.map((value) => (
                                        <ToggleGroupItem
                                            className="h-auto min-h-10 w-full rounded-md p-2 text-center whitespace-normal md:h-auto"
                                            key={value}
                                            value={value}
                                        >
                                            {t(`labels.deviations.${value}`)}
                                        </ToggleGroupItem>
                                    ))}
                                </ToggleGroup>
                            </FieldSet>
                        )}
                    />
                )}
                <FormControlField
                    control={form.control}
                    isOptional
                    label={t('shared.notes')}
                    name="notes"
                >
                    {({ field, id, isInvalid }) => (
                        <Textarea
                            aria-invalid={isInvalid}
                            id={id}
                            placeholder={t('outcome.notesPlaceholder')}
                            rows={3}
                            {...field}
                        />
                    )}
                </FormControlField>
            </FormDialog>
        </Dialog>
    );
}

function outcomeValuesOf(saved: null | SavedOutcome): OutcomeValues {
    return {
        actualRisk: saved?.actualRiskTaken ?? NaN,
        deviations: [...(saved?.executionDeviations ?? [])],
        followedPlan: saved?.followedPlan ?? null,
        notes: saved?.outcomeNotes ?? '',
        outcome: saved?.outcome ?? null,
        outcomeR: saved?.outcomeR ?? NaN,
    };
}

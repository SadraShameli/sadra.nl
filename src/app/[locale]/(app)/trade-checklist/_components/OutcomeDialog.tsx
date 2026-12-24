'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useState, useTransition } from 'react';
import { Controller, useForm, useFormState, useWatch } from 'react-hook-form';
import { z } from 'zod';

import type { TradeAssessmentRow } from '~/lib/trading/types';

import { EditDialogContent } from '~/components/EditDialogContent';
import { reportActionFailure } from '~/components/reportActionFailure';
import { SwitchCard } from '~/components/ToggleCard';
import { Button } from '~/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '~/components/ui/collapsible';
import {
    Dialog,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog';
import {
    Field,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSet,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Textarea } from '~/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { executionDeviationSchema, outcomeSchema } from '~/lib/schemas/trading';
import { recordAssessmentOutcome } from '~/lib/trading/actions';
import {
    EXECUTION_DEVIATION_VALUES,
    OUTCOME_VALUES,
} from '~/lib/trading/types';
import { cn } from '~/lib/utilities';

import { ChoiceCards } from './WizardFields';

const outcomeFormSchema = z.object({
    actualRisk: z.string(),
    deviations: z.array(executionDeviationSchema),
    followedPlan: z.boolean(),
    notes: z.string(),
    outcome: outcomeSchema,
    outcomeR: z.string(),
});
type OutcomeFormValues = z.infer<typeof outcomeFormSchema>;

type SavedOutcome = Pick<
    TradeAssessmentRow,
    | 'actualRiskTaken'
    | 'executionDeviations'
    | 'followedPlan'
    | 'outcome'
    | 'outcomeNotes'
    | 'outcomeR'
>;

export function OutcomeDialog({
    assessmentId,
    onOpenChange,
    open,
    saved,
}: {
    assessmentId: string;
    onOpenChange: (isOpen: boolean) => void;
    open: boolean;
    saved: null | SavedOutcome;
}) {
    const { t } = useText('tradeChecklist');
    const [edit, setEdit] = useState({ isDirty: false, isSaving: false });
    return (
        <Dialog onOpenChange={onOpenChange} open={open}>
            <EditDialogContent
                className={cn(
                    'app-trade-checklist__outcome-dialog',
                    'max-h-[90vh] overflow-y-auto sm:max-w-md',
                )}
                data-state={open ? 'open' : 'closed'}
                isDirty={edit.isDirty}
                isSaving={edit.isSaving}
                onDiscard={() => onOpenChange(false)}
            >
                <DialogHeader>
                    <DialogTitle>{t('outcome.title')}</DialogTitle>
                    <DialogDescription>
                        {t('outcome.description')}
                    </DialogDescription>
                </DialogHeader>

                <OutcomeForm
                    assessmentId={assessmentId}
                    key={assessmentId}
                    onEditChange={setEdit}
                    onOpenChange={onOpenChange}
                    saved={saved}
                />
            </EditDialogContent>
        </Dialog>
    );
}

function hasExecutionDetails(saved: null | SavedOutcome): boolean {
    return (
        saved !== null &&
        (saved.actualRiskTaken !== null ||
            saved.followedPlan !== null ||
            (saved.executionDeviations?.length ?? 0) > 0)
    );
}

function OutcomeForm({
    assessmentId,
    onEditChange,
    onOpenChange,
    saved,
}: {
    assessmentId: string;
    onEditChange: (edit: { isDirty: boolean; isSaving: boolean }) => void;
    onOpenChange: (isOpen: boolean) => void;
    saved: null | SavedOutcome;
}) {
    const { format, t } = useText('tradeChecklist');
    const router = useRouter();
    const [pending, startTransition] = useTransition();
    const [executionOpen, setExecutionOpen] = useState(() =>
        hasExecutionDetails(saved),
    );

    const form = useForm<OutcomeFormValues>({
        defaultValues: outcomeFormValuesOf(saved),
        resolver: zodResolver(outcomeFormSchema),
    });
    const formId = useId();
    const { isDirty } = useFormState({ control: form.control });
    useEffect(() => {
        onEditChange({ isDirty, isSaving: pending });
        return () => onEditChange({ isDirty: false, isSaving: false });
    }, [isDirty, onEditChange, pending]);

    const deviations = useWatch({ control: form.control, name: 'deviations' });

    const submit = form.handleSubmit((values) => {
        const risk = parseNullableNumber(values.actualRisk);
        const r = parseNullableNumber(values.outcomeR);
        const isExecTouched =
            risk !== null || values.deviations.length > 0 || executionOpen;
        startTransition(async () => {
            try {
                await recordAssessmentOutcome({
                    actualRiskTaken: risk,
                    executionDeviations:
                        values.deviations.length > 0 ? values.deviations : null,
                    followedPlan: isExecTouched ? values.followedPlan : null,
                    id: assessmentId,
                    notes: values.notes.trim() || null,
                    outcome: values.outcome,
                    outcomeR: r,
                });
                onOpenChange(false);
                router.refresh();
            } catch (error) {
                reportActionFailure(error, t('outcome.saveFailed'));
            }
        });
    });

    return (
        <form className="flex flex-col gap-4" onSubmit={submit}>
            <Controller
                control={form.control}
                name="outcome"
                render={({ field }) => (
                    <ChoiceCards
                        className="md:grid-cols-4"
                        legend={t('shared.outcome')}
                        onValueChange={field.onChange}
                        options={OUTCOME_VALUES.map((value) => ({
                            label: t(`labels.outcomes.${value}`),
                            value,
                        }))}
                        value={field.value}
                    />
                )}
            />

            <Controller
                control={form.control}
                name="outcomeR"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-outcomeR`}>
                            {t('outcome.actualR')}
                        </FieldLabel>
                        <Input
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-outcomeR`}
                            placeholder={`+${format.decimal(2, 1, 1)}`}
                            step="0.1"
                            type="number"
                            {...field}
                        />
                    </Field>
                )}
            />

            <Controller
                control={form.control}
                name="notes"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-notes`}>
                            {t('shared.notes')}
                        </FieldLabel>
                        <Textarea
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-notes`}
                            placeholder={t('outcome.notesPlaceholder')}
                            rows={3}
                            {...field}
                        />
                    </Field>
                )}
            />

            <Collapsible
                className="rounded-2xl border border-line"
                onOpenChange={setExecutionOpen}
                open={executionOpen}
            >
                <CollapsibleTrigger asChild>
                    <Button
                        className={cn(
                            'app-trade-checklist__outcome-execution-toggle',
                            'group h-auto w-full justify-between px-4 py-3',
                        )}
                        type="button"
                        variant="ghost"
                    >
                        {t('outcome.executionDetails')}
                        <ChevronDown
                            className="transition-transform group-data-[state=open]:rotate-180"
                            data-icon="inline-end"
                        />
                    </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <FieldGroup className="gap-4 border-t border-line p-4">
                        <Controller
                            control={form.control}
                            name="actualRisk"
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel
                                        htmlFor={`${formId}-actualRisk`}
                                    >
                                        {t('outcome.actualRisk')}
                                    </FieldLabel>
                                    <Input
                                        aria-invalid={fieldState.invalid}
                                        id={`${formId}-actualRisk`}
                                        placeholder="250"
                                        step="1"
                                        type="number"
                                        {...field}
                                    />
                                </Field>
                            )}
                        />

                        <Controller
                            control={form.control}
                            name="followedPlan"
                            render={({ field }) => (
                                <SwitchCard
                                    checked={field.value}
                                    id={`${formId}-followedPlan`}
                                    label={t('outcome.followedAsWritten')}
                                    onCheckedChange={field.onChange}
                                />
                            )}
                        />

                        <FieldSet>
                            <FieldLegend variant="label">
                                {t('outcome.deviations')}
                            </FieldLegend>
                            <ToggleGroup
                                aria-label={t('outcome.deviations')}
                                className="flex flex-wrap justify-start gap-2"
                                onValueChange={(selected) =>
                                    form.setValue(
                                        'deviations',
                                        EXECUTION_DEVIATION_VALUES.filter(
                                            (value) => selected.includes(value),
                                        ),
                                        { shouldDirty: true },
                                    )
                                }
                                size="sm"
                                type="multiple"
                                value={deviations}
                                variant="outline"
                            >
                                {EXECUTION_DEVIATION_VALUES.map((value) => (
                                    <ToggleGroupItem key={value} value={value}>
                                        {t(`labels.deviations.${value}`)}
                                    </ToggleGroupItem>
                                ))}
                            </ToggleGroup>
                        </FieldSet>
                    </FieldGroup>
                </CollapsibleContent>
            </Collapsible>

            <DialogFooter>
                <Button
                    disabled={pending}
                    onClick={() => onOpenChange(false)}
                    type="button"
                    variant="ghost"
                >
                    {t('outcome.cancel')}
                </Button>
                <Button disabled={pending} type="submit">
                    {t('outcome.save')}
                </Button>
            </DialogFooter>
        </form>
    );
}

function outcomeFormValuesOf(saved: null | SavedOutcome): OutcomeFormValues {
    return {
        actualRisk:
            saved?.actualRiskTaken == null ? '' : String(saved.actualRiskTaken),
        deviations: [...(saved?.executionDeviations ?? [])],
        followedPlan: saved?.followedPlan ?? true,
        notes: saved?.outcomeNotes ?? '',
        outcome: saved?.outcome ?? 'win',
        outcomeR: saved?.outcomeR == null ? '' : String(saved.outcomeR),
    };
}

function parseNullableNumber(raw: string): null | number {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isNaN(n) ? null : n;
}

'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';
import {
    Controller,
    type UseFormReturn,
    useFormState,
    useWatch,
} from 'react-hook-form';

import { useResumeEditorFormat } from '~/app/[locale]/(dashboard)/profile/resume/_components/useResumeEditorFormat';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import {
    Field,
    FieldError,
    FieldLabel,
    FieldLegend,
    FieldSet,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import {
    CV_MONTHS,
    type CvInput,
    cvMonthOf,
    type CvPeriod,
} from '~/lib/schemas/resume';

import { AddItemButton } from './CvListControls';
import { type CvEntryPath } from './cvPaths';

type CvMonthPath = `${CvEntryPath}.period.end` | `${CvEntryPath}.period.start`;

export function CvPeriodField({
    form,
    path,
}: {
    form: UseFormReturn<CvInput>;
    path: CvEntryPath;
}) {
    const t = useTranslations('resume.editor.period');
    const ongoingId = useId();
    const periodPath = `${path}.period` as const;
    const period = useWatch({ control: form.control, name: periodPath });
    const formState = useFormState({ control: form.control, name: periodPath });
    const endError = form.getFieldState(`${periodPath}.end`, formState).error;
    const save = (next: CvPeriod | null) =>
        form.setValue(periodPath, next, {
            shouldDirty: true,
            shouldValidate: formState.isSubmitted,
        });

    if (period === null) {
        return (
            <FieldSet className="min-w-0 gap-2">
                <FieldLegend variant="label">{t('title')}</FieldLegend>
                <AddItemButton
                    label={t('add')}
                    onAdd={() =>
                        save({ end: null, start: cvMonthOf(new Date()) })
                    }
                />
            </FieldSet>
        );
    }

    return (
        <FieldSet className="min-w-0 gap-3">
            <FieldLegend variant="label">{t('title')}</FieldLegend>
            <div className="grid gap-4 md:grid-cols-2">
                <CvMonthField
                    form={form}
                    label={t('from')}
                    name={`${periodPath}.start`}
                    yearLabel={t('fromYear')}
                />
                {period.end === null ? null : (
                    <CvMonthField
                        form={form}
                        label={t('to')}
                        name={`${periodPath}.end`}
                        yearLabel={t('toYear')}
                    />
                )}
            </div>
            {endError?.message !== undefined && (
                <FieldError>{endError.message}</FieldError>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Field className="w-fit" orientation="horizontal">
                    <Checkbox
                        checked={period.end === null}
                        id={ongoingId}
                        onCheckedChange={(checked) =>
                            save({
                                ...period,
                                end: checked === true ? null : period.start,
                            })
                        }
                    />
                    <FieldLabel htmlFor={ongoingId}>{t('ongoing')}</FieldLabel>
                </Field>
                <Button
                    onClick={() => save(null)}
                    size="sm"
                    type="button"
                    variant="ghost"
                >
                    {t('remove')}
                </Button>
            </div>
        </FieldSet>
    );
}

function CvMonthField({
    form,
    label,
    name,
    yearLabel,
}: {
    form: UseFormReturn<CvInput>;
    label: string;
    name: CvMonthPath;
    yearLabel: string;
}) {
    const { format } = useResumeEditorFormat();
    const monthId = useId();
    const yearId = useId();
    return (
        <Field>
            <FieldLabel htmlFor={monthId}>{label}</FieldLabel>
            <div className="grid grid-cols-[minmax(0,1fr)_6rem] items-start gap-2">
                <Controller
                    control={form.control}
                    name={`${name}.month`}
                    render={({ field, fieldState }) => (
                        <div className="flex flex-col gap-1.5">
                            <Select
                                onValueChange={(month) =>
                                    field.onChange(Number(month))
                                }
                                value={String(field.value)}
                            >
                                <SelectTrigger
                                    aria-invalid={fieldState.invalid}
                                    id={monthId}
                                    ref={field.ref}
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {CV_MONTHS.map((month) => (
                                        <SelectItem
                                            key={month}
                                            value={String(month)}
                                        >
                                            {format.monthName(month)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {fieldState.error?.message !== undefined && (
                                <FieldError>
                                    {fieldState.error.message}
                                </FieldError>
                            )}
                        </div>
                    )}
                />
                <Controller
                    control={form.control}
                    name={`${name}.year`}
                    render={({ field, fieldState }) => (
                        <div className="flex flex-col gap-1.5">
                            <Input
                                aria-invalid={fieldState.invalid}
                                aria-label={yearLabel}
                                id={yearId}
                                inputMode="numeric"
                                name={field.name}
                                onBlur={field.onBlur}
                                onChange={(event) =>
                                    field.onChange(event.target.valueAsNumber)
                                }
                                ref={field.ref}
                                type="number"
                                value={
                                    Number.isNaN(field.value) ? '' : field.value
                                }
                            />
                            {fieldState.error?.message !== undefined && (
                                <FieldError>
                                    {fieldState.error.message}
                                </FieldError>
                            )}
                        </div>
                    )}
                />
            </div>
        </Field>
    );
}

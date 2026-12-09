'use client';

import { useId } from 'react';
import {
    Controller,
    type UseFormReturn,
    useFormState,
    useWatch,
} from 'react-hook-form';

import { RESUME_EDITOR_FORMAT } from '~/app/(app)/resume/_components/resumeEditorFormat';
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
                <FieldLegend variant="label">Dates</FieldLegend>
                <AddItemButton
                    label="Add dates"
                    onAdd={() =>
                        save({ end: null, start: cvMonthOf(new Date()) })
                    }
                />
            </FieldSet>
        );
    }

    return (
        <FieldSet className="min-w-0 gap-3">
            <FieldLegend variant="label">Dates</FieldLegend>
            <div className="grid gap-4 md:grid-cols-2">
                <CvMonthField
                    form={form}
                    label="From"
                    name={`${periodPath}.start`}
                />
                {period.end === null ? null : (
                    <CvMonthField
                        form={form}
                        label="To"
                        name={`${periodPath}.end`}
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
                    <FieldLabel htmlFor={ongoingId}>Ongoing</FieldLabel>
                </Field>
                <Button
                    onClick={() => save(null)}
                    size="sm"
                    type="button"
                    variant="ghost"
                >
                    Remove dates
                </Button>
            </div>
        </FieldSet>
    );
}

function CvMonthField({
    form,
    label,
    name,
}: {
    form: UseFormReturn<CvInput>;
    label: string;
    name: CvMonthPath;
}) {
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
                                            {RESUME_EDITOR_FORMAT.monthName(
                                                month,
                                            )}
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
                                aria-label={`${label} year`}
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

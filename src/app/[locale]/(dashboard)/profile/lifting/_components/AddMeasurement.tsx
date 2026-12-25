'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { FormDialog } from '~/components/FormDialog';
import {
    FormControlField,
    FormNumberField,
    FormSelectField,
} from '~/components/FormFields';
import { LoadNotice } from '~/components/LoadedContent';
import { Button } from '~/components/ui/button';
import { DatePicker } from '~/components/ui/date-picker';
import { Dialog, DialogTrigger } from '~/components/ui/dialog';
import { FieldRow } from '~/components/ui/field';
import { Textarea } from '~/components/ui/textarea';
import { useToday } from '~/components/useToday';
import { useText } from '~/lib/i18n/useText';
import { calendarWeekStart } from '~/lib/lifting/localWeek';
import {
    measurementFormSchema,
    type MeasurementFormValues,
} from '~/lib/lifting/schemas';
import {
    MEASUREMENT_KIND_VALUES,
    type MeasurementKind,
    type MeasurementUnit,
} from '~/lib/lifting/types';
import { useTRPC } from '~/trpc/react';

import { measurementKindName, measurementUnitFor } from './measurementText';

const EXAMPLE_VALUES: Readonly<Record<MeasurementUnit, number>> = {
    '%': 18,
    cm: 85,
    in: 33,
    kg: 80,
    lb: 175,
};

export function AddMeasurement() {
    const { t } = useText('lifting');
    const [isOpen, setIsOpen] = useState(false);
    return (
        <Dialog onOpenChange={setIsOpen} open={isOpen}>
            <DialogTrigger asChild>
                <Button type="button">
                    <Plus />
                    {t('body.add')}
                </Button>
            </DialogTrigger>
            {isOpen && <MeasurementDialog onClose={() => setIsOpen(false)} />}
        </Dialog>
    );
}

function MeasurementDialog({ onClose }: { readonly onClose: () => void }) {
    const { t } = useText('lifting');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const today = useToday();
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const [openedAt] = useState(() => new Date());
    const form = useForm<
        MeasurementFormValues,
        unknown,
        MeasurementFormValues & { kind: MeasurementKind }
    >({
        defaultValues: {
            kind: null,
            notes: '',
            takenAt: openedAt,
            valueNumeric: NaN,
        },
        resolver: zodResolver(measurementFormSchema),
    });
    const kind = useWatch({ control: form.control, name: 'kind' });
    const unit =
        kind === null || settings.data === undefined
            ? undefined
            : measurementUnitFor(kind, settings.data);
    const create = useMutation(
        api.lifting.measurement.create.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('body.saved'));
                onClose();
                await queryClient.invalidateQueries(
                    api.lifting.measurement.list.pathFilter(),
                );
            },
        }),
    );
    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={({ notes, ...values }) => {
                if (settings.data === undefined) return;
                create.mutate({
                    ...values,
                    notes: notes.trim() === '' ? null : notes,
                    unit: measurementUnitFor(values.kind, settings.data),
                });
            }}
            pending={create.isPending}
            submitDisabled={settings.data === undefined}
            submitLabel={t('body.add')}
            title={t('body.add')}
        >
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <FieldRow>
                <FormSelectField
                    control={form.control}
                    keyOf={(value) => value ?? ''}
                    label={t('shared.kind')}
                    name="kind"
                    options={MEASUREMENT_KIND_VALUES.map((value) => ({
                        label: measurementKindName(t, value),
                        value,
                    }))}
                    placeholder={t('body.chooseKind')}
                />
                <FormNumberField
                    control={form.control}
                    isDisabled={kind === null}
                    label={
                        unit === undefined
                            ? t('body.value')
                            : t('body.valueIn', { unit })
                    }
                    name="valueNumeric"
                    placeholder={
                        unit === undefined
                            ? undefined
                            : String(EXAMPLE_VALUES[unit])
                    }
                />
            </FieldRow>
            <FormControlField
                control={form.control}
                label={t('body.logged')}
                name="takenAt"
            >
                {({ describedBy, field, id, isInvalid }) => (
                    <DatePicker
                        aria-describedby={describedBy}
                        aria-invalid={isInvalid}
                        id={id}
                        maxDate={today}
                        onChange={field.onChange}
                        value={field.value}
                        weekStartsOn={calendarWeekStart(
                            settings.data?.weekStart,
                        )}
                    />
                )}
            </FormControlField>
            <FormControlField
                control={form.control}
                isOptional
                label={t('body.notes')}
                name="notes"
            >
                {({ describedBy, field, id, isInvalid }) => (
                    <Textarea
                        {...field}
                        aria-describedby={describedBy}
                        aria-invalid={isInvalid}
                        id={id}
                        placeholder={t('body.notesPlaceholder')}
                        rows={3}
                    />
                )}
            </FormControlField>
        </FormDialog>
    );
}

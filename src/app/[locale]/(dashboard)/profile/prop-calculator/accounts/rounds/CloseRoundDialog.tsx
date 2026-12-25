'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { FormDialog } from '~/components/FormDialog';
import { FormControlField } from '~/components/FormFields';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { useText } from '~/lib/i18n/useText';
import { compareText } from '~/lib/prop-accounts';
import { roundCloseSchema } from '~/lib/schemas/propAccounts';
import { useTRPC } from '~/trpc/react';

import { type StoredRound } from './roundRecords';

export function CloseRoundDialog({
    onDone,
    round,
    today,
}: {
    readonly onDone: () => void;
    readonly round: StoredRound;
    readonly today: string;
}) {
    const { format, t } = useText('propAccountPages.rounds');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const close = useMutation(api.propAccounts.round.close.mutationOptions());
    const name = round.label;
    const earliest = format.date(round.openedOn);
    const closedOnSchema = roundCloseSchema.shape.closedOn.refine(
        (day) => compareText(day, round.openedOn) >= 0,
        { error: t('close.tooEarly', { date: earliest }) },
    );
    const form = useForm({
        defaultValues: { closedOn: today },
        resolver: zodResolver(z.object({ closedOn: closedOnSchema })),
    });
    return (
        <FormDialog
            description={t('close.description')}
            form={form}
            onCancel={onDone}
            onSubmit={async ({ closedOn }) => {
                try {
                    await close.mutateAsync({ closedOn, id: round.id });
                    toast.success(t('close.closed', { name }));
                    onDone();
                } catch (error) {
                    toast.error(
                        error instanceof Error
                            ? error.message
                            : t('form.couldNotSave'),
                    );
                } finally {
                    await queryClient.invalidateQueries(
                        api.propAccounts.pathFilter(),
                    );
                }
            }}
            pending={form.formState.isSubmitting}
            submitLabel={t('close.action')}
            title={t('close.title', { name })}
        >
            <FormControlField
                control={form.control}
                label={t('close.date')}
                name="closedOn"
            >
                {({ describedBy, field, id, isInvalid }) => (
                    <IsoDatePicker
                        aria-describedby={describedBy}
                        aria-invalid={isInvalid}
                        id={id}
                        min={round.openedOn}
                        {...field}
                    />
                )}
            </FormControlField>
        </FormDialog>
    );
}

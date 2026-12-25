'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import {
    nullIfBlank,
    UNSET_SELECT_VALUE,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/formParsing';
import {
    choiceSchema,
    requiredMoneyTextSchema,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/recordFieldSchemas';
import { FormDialog } from '~/components/FormDialog';
import {
    FormControlField,
    FormSelectField,
    FormTextField,
} from '~/components/FormFields';
import { MoneyInput } from '~/components/TypedNumberInput';
import { FieldRow } from '~/components/ui/field';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { errorText } from '~/lib/i18n/ErrorText';
import { TypedNumberUnit } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';
import {
    BankrollTransferKind,
    bankrollTransferKindLabel,
    usdCentsToText,
} from '~/lib/prop-accounts';
import { bankrollTransferCreateSchema } from '~/lib/schemas/propAccounts';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

export type TransferRow =
    RouterOutputs['propAccounts']['bankroll']['list'][number];

const { amountCents, note, occurredOn } = bankrollTransferCreateSchema.shape;

const transferFormSchema = z.object({
    amountCents: requiredMoneyTextSchema(
        errorText('propAccounts.accountPages.amountRequired'),
    ).pipe(amountCents),
    kind: choiceSchema(
        BankrollTransferKind,
        errorText('propAccounts.accountPages.transferKindRequired'),
    ),
    note: z.string().transform(nullIfBlank).pipe(note.unwrap()),
    occurredOn,
});

export function TransferForm({
    editing,
    onDone,
    today,
}: {
    readonly editing: null | TransferRow;
    readonly onDone: () => void;
    readonly today: string;
}) {
    const { t } = useText('propAccountPages.ledger');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.propAccounts.bankroll.create.mutationOptions(),
    );
    const update = useMutation(
        api.propAccounts.bankroll.update.mutationOptions(),
    );
    const form = useForm({
        defaultValues: transferFormValues(editing, today),
        resolver: zodResolver(transferFormSchema),
    });
    return (
        <FormDialog
            form={form}
            onCancel={onDone}
            onSubmit={async (transfer) => {
                try {
                    if (editing === null) {
                        await create.mutateAsync(transfer);
                        toast.success(t('transfer.recorded'));
                    } else {
                        await update.mutateAsync({
                            ...transfer,
                            id: editing.id,
                        });
                        toast.success(t('transfer.saved'));
                    }
                    onDone();
                } catch (error) {
                    toast.error(
                        error instanceof Error
                            ? error.message
                            : t('couldNotSave'),
                    );
                } finally {
                    await queryClient.invalidateQueries(
                        api.propAccounts.pathFilter(),
                    );
                }
            }}
            pending={form.formState.isSubmitting}
            submitLabel={t(editing === null ? 'transfer.add' : 'transfer.save')}
            title={t(editing === null ? 'transfer.add' : 'transfer.edit')}
        >
            <FieldRow>
                <FormSelectField
                    control={form.control}
                    keyOf={(kind) => kind}
                    label={t('transfer.kind')}
                    name="kind"
                    options={Object.values(BankrollTransferKind).map(
                        (kind) => ({
                            label: bankrollTransferKindLabel(
                                accountsText,
                                kind,
                            ),
                            value: kind,
                        }),
                    )}
                    placeholder={t('transfer.chooseKind')}
                />
                <FormControlField
                    control={form.control}
                    label={t('transfer.amount')}
                    name="amountCents"
                >
                    {({ describedBy, field, id, isInvalid }) => (
                        <MoneyInput
                            aria-describedby={describedBy}
                            aria-invalid={isInvalid}
                            id={id}
                            isGrouped
                            unit={TypedNumberUnit.Dollar}
                            {...field}
                        />
                    )}
                </FormControlField>
                <FormControlField
                    control={form.control}
                    label={t('transfer.date')}
                    name="occurredOn"
                >
                    {({ describedBy, field, id, isInvalid }) => (
                        <IsoDatePicker
                            aria-describedby={describedBy}
                            aria-invalid={isInvalid}
                            id={id}
                            {...field}
                        />
                    )}
                </FormControlField>
                <FormTextField
                    control={form.control}
                    isOptional
                    label={t('transfer.note')}
                    name="note"
                />
            </FieldRow>
        </FormDialog>
    );
}

function transferFormValues(
    editing: null | TransferRow,
    today: string,
): z.input<typeof transferFormSchema> {
    return editing === null
        ? {
              amountCents: '',
              kind: UNSET_SELECT_VALUE,
              note: '',
              occurredOn: today,
          }
        : {
              amountCents: usdCentsToText(editing.amountCents),
              kind: editing.kind,
              note: editing.note ?? '',
              occurredOn: editing.occurredOn,
          };
}

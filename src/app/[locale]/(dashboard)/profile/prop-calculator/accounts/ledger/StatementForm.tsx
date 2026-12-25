'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { UNSET_SELECT_VALUE } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/formParsing';
import { ledgerOnlyFirmOptions } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/externalFirmOptions';
import {
    choiceSchema,
    firmValueSchema,
    requiredMoneyTextSchema,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/recordFieldSchemas';
import { DetailList } from '~/components/DetailList';
import { FormDialog } from '~/components/FormDialog';
import { FormControlField, FormSelectField } from '~/components/FormFields';
import { MoneyInput } from '~/components/TypedNumberInput';
import { FieldRow } from '~/components/ui/field';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { errorText } from '~/lib/i18n/ErrorText';
import { TypedNumberUnit } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';
import {
    type ExternalFirmName,
    firmColumnsOf,
    firmKeyId,
    firmKeyLabel,
    firmKeyOf,
    ReportedPayoutBasis,
    reportedPayoutBasisLabel,
    usdCentsToText,
} from '~/lib/prop-accounts';
import { firmStatementCreateSchema } from '~/lib/schemas/propAccounts';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

export type StatementRow =
    RouterOutputs['propAccounts']['firmStatement']['list'][number];

const { asOf, reportedPayoutCents } = firmStatementCreateSchema.shape;

const statementFormSchema = z.object({
    asOf,
    basis: choiceSchema(
        ReportedPayoutBasis,
        errorText('propAccounts.accountPages.basisRequired'),
    ),
    firmValue: firmValueSchema,
    reportedPayoutCents: requiredMoneyTextSchema(
        errorText('propAccounts.accountPages.reportedTotalRequired'),
    ).pipe(reportedPayoutCents),
});

export function StatementForm({
    editing,
    externalFirms,
    onDone,
    today,
}: {
    readonly editing: null | StatementRow;
    readonly externalFirms: readonly ExternalFirmName[];
    readonly onDone: () => void;
    readonly today: string;
}) {
    const { format, t } = useText('propAccountPages.ledger');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.propAccounts.firmStatement.create.mutationOptions(),
    );
    const update = useMutation(
        api.propAccounts.firmStatement.update.mutationOptions(),
    );
    const form = useForm({
        defaultValues: statementFormValues(editing, today),
        resolver: zodResolver(statementFormSchema),
    });
    return (
        <FormDialog
            form={form}
            onCancel={onDone}
            onSubmit={async ({ firmValue, ...entered }) => {
                try {
                    if (editing === null) {
                        await create.mutateAsync({
                            ...entered,
                            ...firmValue,
                            note: null,
                        });
                        toast.success(t('statement.recorded'));
                    } else {
                        await update.mutateAsync({
                            ...entered,
                            id: editing.id,
                            note: editing.note,
                        });
                        toast.success(t('statement.saved'));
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
            submitLabel={t(
                editing === null ? 'statement.add' : 'statement.save',
            )}
            title={t(editing === null ? 'statement.add' : 'statement.edit')}
        >
            {editing !== null && (
                <DetailList
                    items={[
                        {
                            id: 'firm',
                            label: t('statement.firm'),
                            value: firmKeyLabel(
                                accountsText,
                                firmKeyOf(firmColumnsOf(editing)),
                                externalFirms,
                            ),
                        },
                    ]}
                />
            )}
            <FieldRow>
                {editing === null && (
                    <FormSelectField
                        control={form.control}
                        keyOf={(value) => value}
                        label={t('statement.firm')}
                        name="firmValue"
                        options={ledgerOnlyFirmOptions(format, externalFirms)}
                        placeholder={t('statement.chooseFirm')}
                    />
                )}
                <FormControlField
                    control={form.control}
                    label={t('statement.asOf')}
                    name="asOf"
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
            </FieldRow>
            <FormSelectField
                control={form.control}
                keyOf={(basis) => basis}
                label={t('statement.basis')}
                name="basis"
                options={Object.values(ReportedPayoutBasis).map((basis) => ({
                    label: reportedPayoutBasisLabel(accountsText, basis),
                    value: basis,
                }))}
                placeholder={t('statement.chooseBasis')}
            />
            <FormControlField
                control={form.control}
                description={t('statement.reportedTotalHint')}
                label={t('statement.reportedTotal')}
                name="reportedPayoutCents"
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
        </FormDialog>
    );
}

function statementFormValues(
    editing: null | StatementRow,
    today: string,
): z.input<typeof statementFormSchema> {
    return editing === null
        ? {
              asOf: today,
              basis: UNSET_SELECT_VALUE,
              firmValue: '',
              reportedPayoutCents: '',
          }
        : {
              asOf: editing.asOf,
              basis: editing.basis,
              firmValue: firmKeyId(firmKeyOf(firmColumnsOf(editing))),
              reportedPayoutCents: usdCentsToText(editing.reportedPayoutCents),
          };
}

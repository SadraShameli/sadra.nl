'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useId } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { ledgerOnlyFirmOptions } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/externalFirmOptions';
import {
    firmValueSchema,
    optionalMoneyTextSchema,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/recordFieldSchemas';
import { FormDialog } from '~/components/FormDialog';
import {
    FormControlField,
    FormSelectField,
    FormTextField,
} from '~/components/FormFields';
import { CheckboxCard } from '~/components/ToggleCard';
import { MoneyInput } from '~/components/TypedNumberInput';
import { Checkbox } from '~/components/ui/checkbox';
import {
    Field,
    FieldDescription,
    FieldRow,
    FieldTitle,
    OptionalMark,
} from '~/components/ui/field';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { Label } from '~/components/ui/label';
import { errorText } from '~/lib/i18n/ErrorText';
import { TypedNumberUnit } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';
import {
    EntryTextKind,
    type ExternalFirmName,
    firmColumnsOf,
    firmKeyId,
    firmKeyOf,
    parseMoneyText,
} from '~/lib/prop-accounts';
import { formNameSchema } from '~/lib/schemas/formText';
import {
    MAX_ACCOUNT_LABEL_LENGTH,
    roundCreateSchema,
} from '~/lib/schemas/propAccounts';
import { useTRPC } from '~/trpc/react';

import {
    type RoundAccount,
    roundAccountsToChoose,
    type StoredRound,
} from './roundRecords';

export interface RoundDraft {
    readonly accountIds: readonly string[];
    readonly budgetCents: string;
    readonly firmValue: string;
    readonly name: string;
    readonly openedOn: string;
    readonly round: null | StoredRound;
}

const { budgetCents, label, openedOn } = roundCreateSchema.shape;

export function RoundDialog({
    accounts,
    draft,
    externalFirms,
    isOutdated,
    onDone,
    spentCents,
    takenNames,
}: {
    readonly accounts: readonly RoundAccount[];
    readonly draft: RoundDraft;
    readonly externalFirms: readonly ExternalFirmName[];
    readonly isOutdated: boolean;
    readonly onDone: () => void;
    readonly spentCents: number;
    readonly takenNames: ReadonlySet<string>;
}) {
    const { format, t } = useText('propAccountPages.rounds');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(api.propAccounts.round.create.mutationOptions());
    const update = useMutation(api.propAccounts.round.update.mutationOptions());
    const { round } = draft;
    const form = useForm({
        defaultValues: {
            accountIds: [...draft.accountIds],
            budgetCents: draft.budgetCents,
            firmValue: draft.firmValue,
            label: draft.name,
            openedOn: draft.openedOn,
            overrideRoundBudget: false,
        },
        resolver: zodResolver(roundFormSchema(takenNames)),
    });
    const [chosenIds, budgetText, firmValue] = useWatch({
        control: form.control,
        name: ['accountIds', 'budgetCents', 'firmValue'],
    });
    const joins = chosenIds.some((id) => !draft.accountIds.includes(id));
    const budget = parseMoneyText(budgetText);
    const isBudgetSpent =
        round !== null &&
        joins &&
        budget.kind === EntryTextKind.Valid &&
        spentCents >= budget.cents;
    const choices = roundAccountsToChoose(
        accounts,
        round,
        draft.accountIds,
    ).filter(
        (account) =>
            firmValue === '' ||
            chosenIds.includes(account.id) ||
            draft.accountIds.includes(account.id) ||
            firmKeyId(firmKeyOf(firmColumnsOf(account))) === firmValue,
    );
    return (
        <FormDialog
            form={form}
            onCancel={onDone}
            onSubmit={async ({ firmValue: firm, ...values }) => {
                const entered = { ...values, ...firm };
                const name = entered.label;
                try {
                    if (round === null) {
                        await create.mutateAsync(entered);
                        toast.success(t('form.created', { name }));
                    } else {
                        await update.mutateAsync({
                            ...entered,
                            id: round.id,
                            notes: round.notes,
                        });
                        toast.success(t('form.saved', { name }));
                    }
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
            submitDisabled={isOutdated}
            submitLabel={t(round === null ? 'form.add' : 'form.save')}
            title={t(round === null ? 'form.add' : 'form.edit')}
        >
            <FieldRow>
                <FormSelectField
                    control={form.control}
                    keyOf={(value) => value}
                    label={t('form.firm')}
                    name="firmValue"
                    options={ledgerOnlyFirmOptions(format, externalFirms)}
                    placeholder={t('form.chooseFirm')}
                />
                <FormTextField
                    control={form.control}
                    label={t('form.name')}
                    name="label"
                />
                <FormControlField
                    control={form.control}
                    label={t('form.openedOn')}
                    name="openedOn"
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
                <FormControlField
                    control={form.control}
                    isOptional
                    label={t('form.budget')}
                    name="budgetCents"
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
            </FieldRow>
            <Controller
                control={form.control}
                name="accountIds"
                render={({ field }) => (
                    <AccountChoices
                        choices={choices}
                        chosenIds={field.value}
                        hint={t(
                            round?.closedOn == null
                                ? 'form.accountsHint'
                                : 'form.accountsClosed',
                        )}
                        onChange={field.onChange}
                    />
                )}
            />
            {isBudgetSpent && (
                <Controller
                    control={form.control}
                    name="overrideRoundBudget"
                    render={({ field }) => (
                        <CheckboxCard
                            aria-describedby="round-override-budget-hint"
                            checked={field.value}
                            description={t('form.overrideBudgetHint')}
                            descriptionId="round-override-budget-hint"
                            id="round-override-budget"
                            label={t('form.overrideBudget')}
                            onCheckedChange={field.onChange}
                        />
                    )}
                />
            )}
        </FormDialog>
    );
}

function AccountChoices({
    choices,
    chosenIds,
    hint,
    onChange,
}: {
    readonly choices: readonly RoundAccount[];
    readonly chosenIds: readonly string[];
    readonly hint: string;
    readonly onChange: (accountIds: readonly string[]) => void;
}) {
    const { format, t } = useText('propAccountPages.rounds');
    const id = useId();
    return (
        <Field aria-describedby={`${id}-hint`} aria-labelledby={`${id}-title`}>
            <FieldTitle id={`${id}-title`}>
                <span>
                    {t('form.accounts')} <OptionalMark />
                </span>
            </FieldTitle>
            {choices.length === 0 ? (
                <p className="m-0 text-sm text-muted-foreground">
                    {t('form.noAccounts')}
                </p>
            ) : (
                <ul className="flex max-h-56 flex-col divide-y divide-line overflow-y-auto rounded-md border border-line">
                    {choices.map((account) => (
                        <li key={account.id}>
                            <Label
                                className="flex min-h-10 cursor-pointer items-center gap-3 px-3 py-2 font-normal"
                                htmlFor={`${id}-${account.id}`}
                            >
                                <Checkbox
                                    checked={chosenIds.includes(account.id)}
                                    id={`${id}-${account.id}`}
                                    onCheckedChange={(state) => {
                                        const others = chosenIds.filter(
                                            (chosen) => chosen !== account.id,
                                        );
                                        onChange(
                                            state === true
                                                ? [...others, account.id]
                                                : others,
                                        );
                                    }}
                                />
                                <span className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-4">
                                    <span className="min-w-0 wrap-anywhere">
                                        {account.label}
                                    </span>
                                    <span className="text-muted-foreground tabular-nums">
                                        {t('form.purchasedOn', {
                                            date: format.date(
                                                account.purchasedOn,
                                            ),
                                        })}
                                    </span>
                                </span>
                            </Label>
                        </li>
                    ))}
                </ul>
            )}
            <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>
        </Field>
    );
}

function roundFormSchema(takenNames: ReadonlySet<string>) {
    return z.object({
        accountIds: z.array(z.string()),
        budgetCents: optionalMoneyTextSchema.pipe(budgetCents.unwrap()),
        firmValue: firmValueSchema,
        label: formNameSchema(MAX_ACCOUNT_LABEL_LENGTH)
            .pipe(label)
            .refine((name) => !takenNames.has(name), {
                error: errorText('propAccounts.database.roundLabelTaken'),
            }),
        openedOn,
        overrideRoundBudget: z.boolean(),
    });
}

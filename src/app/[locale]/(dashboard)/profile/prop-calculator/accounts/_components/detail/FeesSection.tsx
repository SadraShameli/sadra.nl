'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Receipt } from 'lucide-react';
import { useId } from 'react';
import { Controller, useForm, useFormState } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import {
    useFollowToday,
    useTodayIsoDate,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { feeKindLabel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { FormDialog } from '~/components/FormDialog';
import { LabelWithInfo } from '~/components/LabelWithInfo';
import { MissingValue } from '~/components/MissingValue';
import {
    deleteRowAction,
    editRowAction,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { MoneyInput } from '~/components/TypedNumberInput';
import {
    DataTable,
    DataTableCardPriority,
    DataTableColumnKind,
    DataTableSubject,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { Textarea } from '~/components/ui/textarea';
import { errorText } from '~/lib/i18n/ErrorText';
import { TypedNumberUnit } from '~/lib/i18n/typedNumber';
import { useText } from '~/lib/i18n/useText';
import {
    EntryTextKind,
    feeCheckRowOf,
    FeeKind,
    feePrefillCents,
    type FeePrefillPlan,
    parseMoneyText,
    signedFeeCents,
    type UsdCents,
    usdCents,
    usdCentsText,
    usdCentsToDollars,
    usdCentsToText,
} from '~/lib/prop-accounts';
import { feeCreateSchema } from '~/lib/schemas/propAccounts';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import {
    AddRecordButton,
    DetailSection,
    hasListRows,
    isListPending,
    type ListQuery,
    ListQueryStatus,
    withoutEmptyColumns,
} from './DetailParts';
import { nullIfBlank, parsedOrIssues, UNSET_SELECT_VALUE } from './formParsing';
import { SaveFailureNotice } from './SaveFailureNotice';
import { useRecordDialog } from './useRecordDialog';
import { useSaveFailure } from './useSaveFailure';

enum FeesSectionColumn {
    Amount = 'amount',
    Difference = 'difference',
    Kind = 'kind',
    ListPrice = 'list-price',
    Note = 'note',
    PaidOn = 'paid-on',
}

const NEWEST_FIRST = [{ desc: true, id: FeesSectionColumn.PaidOn }];

type FeeRow = RouterOutputs['propAccounts']['fee']['list'][number];

const feeFormShape = z.object({
    amountCents: z.string(),
    kind: z.union([z.enum(FeeKind), z.literal(UNSET_SELECT_VALUE)]),
    note: z.string(),
    paidOn: z.string(),
});

type FeeFormValues = z.input<typeof feeFormShape>;

export function FeesSection({
    accountId,
    canRecord,
    onFailure,
    plan,
    query,
}: {
    readonly accountId: string;
    readonly canRecord: boolean;
    readonly onFailure: (error: unknown) => void;
    readonly plan: FeePrefillPlan | null;
    readonly query: ListQuery<FeeRow>;
}) {
    const { format, t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const dialog = useRecordDialog<FeeRow>();
    const queryClient = useQueryClient();
    const remove = useMutation(
        api.propAccounts.fee.remove.mutationOptions({
            onError: onFailure,
            onSuccess: () => {
                toast.success(t('ledgerRecords.fees.deleted'));
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );
    const feeNameOf = (row: FeeRow) => {
        const cents = signedFeeCents(row);
        return {
            amount: usdCentsText(format, cents),
            date: format.date(row.paidOn),
            kind: feeKindLabel(accountsText, row.kind),
        };
    };
    const rows = query.data;
    return (
        <DetailSection
            actions={
                canRecord && (
                    <AddRecordButton
                        isDisabled={query.error !== null}
                        label={t('ledgerRecords.fees.add')}
                        onAdd={dialog.startAdding}
                    />
                )
            }
            id="fees"
            title={t('state.section.fees')}
        >
            <ListQueryStatus query={query} subject="fees" />
            {rows?.length === 0 && (
                <EmptyState
                    icon={Receipt}
                    size={EmptyStateSize.Compact}
                    title={t('ledgerRecords.fees.empty')}
                />
            )}
            {hasListRows(query) && (
                <DataTable
                    columns={withoutEmptyColumns<FeeRow>(
                        [
                            {
                                accessorFn: (row) => row.paidOn,
                                cell: ({ row: { original: row } }) => (
                                    <div className="tabular-nums">
                                        {format.date(row.paidOn)}
                                    </div>
                                ),
                                header: t('ledgerRecords.paidOn'),
                                id: FeesSectionColumn.PaidOn,
                                meta: {
                                    isRowHeader: true,
                                    kind: DataTableColumnKind.Date,
                                },
                            },
                            {
                                accessorFn: (row) =>
                                    feeKindLabel(accountsText, row.kind),
                                cell: ({ row: { original: row } }) => (
                                    <>{feeKindLabel(accountsText, row.kind)}</>
                                ),
                                header: t('ledgerRecords.kind'),
                                id: FeesSectionColumn.Kind,
                                meta: {
                                    cardPriority: DataTableCardPriority.Main,
                                },
                            },
                            {
                                accessorFn: bookedFeeCents,
                                cell: ({ row: { original: row } }) => (
                                    <>
                                        {usdCentsText(
                                            format,
                                            bookedFeeCents(row),
                                        )}
                                    </>
                                ),
                                header: t('ledgerRecords.fees.amount'),
                                id: FeesSectionColumn.Amount,
                                meta: {
                                    cardPriority: DataTableCardPriority.Main,
                                    kind: DataTableColumnKind.Number,
                                },
                            },
                            {
                                accessorFn: (row) =>
                                    feeCheckRowOf(plan, row).listCents,
                                cell: ({ row: { original: row } }) => {
                                    const priceCheck = feeCheckRowOf(plan, row);
                                    return (
                                        <div className="text-muted-foreground">
                                            {priceCheck.listCents === null ? (
                                                <MissingValue
                                                    reason={t(
                                                        'ledgerRecords.fees.listPriceUnknown',
                                                    )}
                                                />
                                            ) : (
                                                usdCentsText(
                                                    format,
                                                    priceCheck.listCents,
                                                )
                                            )}
                                        </div>
                                    );
                                },
                                header: t('ledgerRecords.fees.listPrice'),
                                id: FeesSectionColumn.ListPrice,
                                meta: { kind: DataTableColumnKind.Number },
                            },
                            {
                                accessorFn: (row) =>
                                    priceDifferenceOf(plan, row),
                                cell: ({ row: { original: row } }) => {
                                    const priceCheck = feeCheckRowOf(plan, row);
                                    return priceCheck.differenceCents ===
                                        null ||
                                        priceCheck.differenceCents === 0 ? (
                                        <MissingValue
                                            reason={t(
                                                `ledgerRecords.fees.check.${priceCheck.check}`,
                                            )}
                                        />
                                    ) : (
                                        format.signedCurrency(
                                            usdCentsToDollars(
                                                priceCheck.differenceCents,
                                            ),
                                        )
                                    );
                                },
                                header: t('ledgerRecords.fees.difference'),
                                id: FeesSectionColumn.Difference,
                                meta: { kind: DataTableColumnKind.Number },
                            },
                            {
                                accessorFn: (row) => row.note,
                                cell: ({ row: { original: row } }) =>
                                    row.note ?? <MissingValue />,
                                header: t('ledgerRecords.note'),
                                id: FeesSectionColumn.Note,
                                meta: { isLongText: true },
                            },
                            rowActionsColumn<FeeRow>({
                                actionsOf: (row) => [
                                    ...(canRecord
                                        ? [
                                              editRowAction(() => {
                                                  dialog.startEditing(row);
                                              }),
                                          ]
                                        : []),
                                    deleteRowAction({
                                        description: t(
                                            'ledgerRecords.fees.deleteDescription',
                                        ),
                                        onDelete: () => {
                                            remove.mutate({ id: row.id });
                                        },
                                        title: t(
                                            'ledgerRecords.fees.deleteTitle',
                                            feeNameOf(row),
                                        ),
                                    }),
                                ],
                                isPendingOf: (row) =>
                                    remove.isPending &&
                                    remove.variables.id === row.id,
                                labelOf: (row) =>
                                    t('ledgerRecords.fees.row', {
                                        date: format.date(row.paidOn),
                                        kind: feeKindLabel(
                                            accountsText,
                                            row.kind,
                                        ),
                                    }),
                            }),
                        ],
                        query,
                    )}
                    data={[...(rows ?? [])]}
                    initialSorting={NEWEST_FIRST}
                    isLoading={isListPending(query)}
                    rowId={(row) => row.id}
                    searchSubject={DataTableSubject.Fees}
                    skeletonRows={2}
                />
            )}
            <Dialog onOpenChange={dialog.onOpenChange} open={dialog.isOpen}>
                {dialog.isOpen && (
                    <FeeForm
                        accountId={accountId}
                        editing={dialog.editing}
                        onDone={dialog.close}
                        onFailure={onFailure}
                        plan={plan}
                    />
                )}
            </Dialog>
        </DetailSection>
    );
}

function bookedFeeCents(row: FeeRow): UsdCents {
    return usdCents(0 - signedFeeCents(row));
}

function emptyFeeValues(today: string): FeeFormValues {
    return {
        amountCents: '',
        kind: UNSET_SELECT_VALUE,
        note: '',
        paidOn: today,
    };
}

function FeeForm({
    accountId,
    editing,
    onDone,
    onFailure,
    plan,
}: {
    readonly accountId: string;
    readonly editing: FeeRow | null;
    readonly onDone: () => void;
    readonly onFailure: (error: unknown) => void;
    readonly plan: FeePrefillPlan | null;
}) {
    const { t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(api.propAccounts.fee.create.mutationOptions());
    const update = useMutation(api.propAccounts.fee.update.mutationOptions());
    const schema = feeFormSchema(accountId);
    const today = useTodayIsoDate();
    const form = useForm<FeeFormValues>({
        defaultValues:
            editing === null
                ? emptyFeeValues(today)
                : {
                      amountCents: usdCentsToText(editing.amountCents),
                      kind: editing.kind,
                      note: editing.note ?? '',
                      paidOn: editing.paidOn,
                  },
        resolver: zodResolver(schema, undefined, { raw: true }),
    });
    const formId = useId();
    const failure = useSaveFailure(onFailure);
    useFollowToday({
        isEnabled: editing === null,
        read: () => form.getValues('paidOn'),
        today,
        write: (day) => {
            form.resetField('paidOn', { defaultValue: day });
        },
    });

    const { isSubmitted: shouldValidate } = useFormState({
        control: form.control,
    });
    const changeKind = (next: FeeKind) => {
        const current = form.getValues('amountCents');
        const previous = prefillText(plan, form.getValues('kind'));
        form.setValue('kind', next, { shouldDirty: true, shouldValidate });
        if (current === previous || current.trim() === '') {
            form.setValue('amountCents', prefillText(plan, next), {
                shouldValidate,
            });
        }
    };

    const save = async (values: FeeFormValues) => {
        const parsed = schema.safeParse(values);
        if (!parsed.success) return;
        failure.clear();
        const draft = parsed.data;
        try {
            if (editing === null) {
                await create.mutateAsync(draft);
                toast.success(t('ledgerRecords.fees.recorded'));
            } else {
                await update.mutateAsync({
                    amountCents: draft.amountCents,
                    id: editing.id,
                    kind: draft.kind,
                    note: draft.note,
                    paidOn: draft.paidOn,
                });
                toast.success(t('ledgerRecords.fees.saved'));
            }
            onDone();
        } catch (error) {
            failure.report(error);
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    };

    return (
        <FormDialog
            form={form}
            onCancel={onDone}
            onSubmit={save}
            pending={create.isPending || update.isPending}
            submitLabel={t(
                editing === null
                    ? 'ledgerRecords.fees.add'
                    : 'ledgerRecords.fees.save',
            )}
            title={t(
                editing === null
                    ? 'ledgerRecords.fees.addTitle'
                    : 'ledgerRecords.fees.editTitle',
            )}
        >
            <Controller
                control={form.control}
                name="kind"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-kind`}>
                            {t('ledgerRecords.fees.feeKind')}
                        </FieldLabel>
                        <Select
                            onValueChange={(next) => {
                                const kind = z
                                    .enum(FeeKind)
                                    .safeParse(next).data;
                                if (kind !== undefined) changeKind(kind);
                            }}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-kind`}
                                ref={field.ref}
                            >
                                <SelectValue
                                    placeholder={t(
                                        'ledgerRecords.fees.chooseKind',
                                    )}
                                >
                                    {field.value === UNSET_SELECT_VALUE
                                        ? undefined
                                        : feeKindLabel(
                                              accountsText,
                                              field.value,
                                          )}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {Object.values(FeeKind).map((kind) => (
                                    <SelectItem key={kind} value={kind}>
                                        {feeKindLabel(accountsText, kind)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="amountCents"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <LabelWithInfo
                            htmlFor={`${formId}-amountCents`}
                            info={t(
                                plan === null
                                    ? 'ledgerRecords.fees.amountInfoLedger'
                                    : 'ledgerRecords.fees.amountInfo',
                            )}
                            label={t('ledgerRecords.fees.amount')}
                        />
                        <MoneyInput
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-amountCents`}
                            isGrouped
                            unit={TypedNumberUnit.Dollar}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="paidOn"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-paidOn`}>
                            {t('ledgerRecords.paidOn')}
                        </FieldLabel>
                        <IsoDatePicker
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-paidOn`}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="note"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-note`} isOptional>
                            {t('ledgerRecords.note')}
                        </FieldLabel>
                        <Textarea
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-note`}
                            rows={2}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <SaveFailureNotice message={failure.message} />
        </FormDialog>
    );
}

function feeFormSchema(accountId: string) {
    return feeFormShape.transform((values, context) => {
        const amount = parseMoneyText(values.amountCents);
        if (values.kind === UNSET_SELECT_VALUE) {
            context.addIssue({
                code: 'custom',
                message: errorText('propAccounts.form.feeKind'),
                path: ['kind'],
            });
        }
        if (amount.kind !== EntryTextKind.Valid) {
            context.addIssue({
                code: 'custom',
                message:
                    amount.kind === EntryTextKind.Invalid
                        ? amount.message
                        : errorText('propAccounts.form.feeAmount'),
                path: ['amountCents'],
            });
        }
        if (
            amount.kind !== EntryTextKind.Valid ||
            values.kind === UNSET_SELECT_VALUE
        ) {
            return z.NEVER;
        }
        const parsed = feeCreateSchema.safeParse({
            accountId,
            amountCents: amount.cents,
            kind: values.kind,
            note: nullIfBlank(values.note),
            paidOn: values.paidOn,
        });
        return parsedOrIssues(parsed, context);
    });
}

function prefillText(
    plan: FeePrefillPlan | null,
    kind: FeeFormValues['kind'],
): string {
    const cents =
        plan === null || kind === UNSET_SELECT_VALUE
            ? null
            : feePrefillCents(plan, kind);
    return cents === null ? '' : usdCentsToText(cents);
}

function priceDifferenceOf(
    plan: FeePrefillPlan | null,
    row: FeeRow,
): null | number {
    const { differenceCents } = feeCheckRowOf(plan, row);
    return differenceCents === 0 ? null : differenceCents;
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Banknote } from 'lucide-react';
import { useId } from 'react';
import { type Control, Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import {
    useFollowToday,
    useTodayIsoDate,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { GrossOnlyPayoutsNote } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/GrossOnlyPayoutsNote';
import { payoutStatusLabel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { FormDialog } from '~/components/FormDialog';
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
    isPayoutDebited,
    parseMoneyText,
    PayoutStatus,
    summarizeCash,
    usdCentsText,
    usdCentsToText,
} from '~/lib/prop-accounts';
import { payoutCreateSchema } from '~/lib/schemas/propAccounts';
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
import { nullIfBlank, parsedOrIssues } from './formParsing';
import { SaveFailureNotice } from './SaveFailureNotice';
import { useRecordDialog } from './useRecordDialog';
import { useSaveFailure } from './useSaveFailure';

enum PayoutsSectionColumn {
    ApprovedOn = 'approved-on',
    Gross = 'gross',
    Note = 'note',
    PaidOn = 'paid-on',
    Received = 'received',
    Requested = 'requested',
    Status = 'status',
}

const PAYOUT_STATUS_TONE: Readonly<Record<PayoutStatus, StatusBadgeTone>> = {
    [PayoutStatus.Cancelled]: StatusBadgeTone.Quiet,
    [PayoutStatus.Denied]: StatusBadgeTone.Failed,
    [PayoutStatus.Paid]: StatusBadgeTone.Neutral,
    [PayoutStatus.Requested]: StatusBadgeTone.Attention,
};

const NEWEST_FIRST = [{ desc: true, id: PayoutsSectionColumn.Requested }];

type PayoutRow = RouterOutputs['propAccounts']['payout']['list'][number];

const statusSchema = z.enum(PayoutStatus);

const payoutFormShape = z.object({
    approvedOn: z.string(),
    grossCents: z.string(),
    netCents: z.string(),
    note: z.string(),
    paidOn: z.string(),
    requestedOn: z.string(),
    status: statusSchema,
});

type PayoutFormValues = z.input<typeof payoutFormShape>;

export function PayoutsSection({
    accountId,
    canRecord,
    onFailure,
    query,
}: {
    readonly accountId: string;
    readonly canRecord: boolean;
    readonly onFailure: (error: unknown) => void;
    readonly query: ListQuery<PayoutRow>;
}) {
    const { format, t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const dialog = useRecordDialog<PayoutRow>();
    const queryClient = useQueryClient();
    const remove = useMutation(
        api.propAccounts.payout.remove.mutationOptions({
            onError: onFailure,
            onSuccess: () => {
                toast.success(t('ledgerRecords.payouts.deleted'));
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );
    const rows = query.data;
    return (
        <DetailSection
            actions={
                canRecord && (
                    <AddRecordButton
                        isDisabled={query.error !== null}
                        label={t('ledgerRecords.payouts.add')}
                        onAdd={dialog.startAdding}
                    />
                )
            }
            id="payouts"
            title={t('state.section.payouts')}
        >
            <ListQueryStatus query={query} subject="payouts" />
            {rows?.length === 0 && (
                <EmptyState
                    icon={Banknote}
                    size={EmptyStateSize.Compact}
                    title={t('ledgerRecords.payouts.empty')}
                />
            )}
            {hasListRows(query) && (
                <>
                    <DataTable
                        columns={withoutEmptyColumns<PayoutRow>(
                            [
                                {
                                    accessorFn: (row) => row.requestedOn,
                                    cell: ({ row: { original: row } }) => (
                                        <div className="tabular-nums">
                                            {format.date(row.requestedOn)}
                                        </div>
                                    ),
                                    header: t(
                                        'ledgerRecords.payouts.requested',
                                    ),
                                    id: PayoutsSectionColumn.Requested,
                                    meta: {
                                        isRowHeader: true,
                                        kind: DataTableColumnKind.Date,
                                    },
                                },
                                {
                                    accessorFn: (row) =>
                                        payoutStatusLabel(
                                            accountsText,
                                            row.status,
                                        ),
                                    cell: ({ row: { original: row } }) => (
                                        <StatusBadge
                                            tone={
                                                PAYOUT_STATUS_TONE[row.status]
                                            }
                                        >
                                            {payoutStatusLabel(
                                                accountsText,
                                                row.status,
                                            )}
                                        </StatusBadge>
                                    ),
                                    header: t('ledgerRecords.status'),
                                    id: PayoutsSectionColumn.Status,
                                    meta: {
                                        cardPriority:
                                            DataTableCardPriority.Main,
                                    },
                                },
                                {
                                    accessorFn: (row) => row.grossCents,
                                    cell: ({ row: { original: row } }) => (
                                        <>
                                            {usdCentsText(
                                                format,
                                                row.grossCents,
                                            )}
                                        </>
                                    ),
                                    header: t('ledgerRecords.payouts.gross'),
                                    id: PayoutsSectionColumn.Gross,
                                    meta: {
                                        cardPriority:
                                            DataTableCardPriority.Main,
                                        kind: DataTableColumnKind.Number,
                                    },
                                },
                                {
                                    accessorFn: (row) => row.netCents,
                                    cell: ({ row: { original: row } }) => (
                                        <ReceivedPayout payout={row} />
                                    ),
                                    header: t('ledgerRecords.payouts.received'),
                                    id: PayoutsSectionColumn.Received,
                                    meta: {
                                        cardPriority:
                                            DataTableCardPriority.Main,
                                        kind: DataTableColumnKind.Number,
                                    },
                                },
                                {
                                    accessorFn: (row) => row.approvedOn,
                                    cell: ({ row: { original: row } }) =>
                                        row.approvedOn === null ? (
                                            <MissingValue />
                                        ) : (
                                            format.date(row.approvedOn)
                                        ),
                                    header: t(
                                        'ledgerRecords.payouts.approvedOn',
                                    ),
                                    id: PayoutsSectionColumn.ApprovedOn,
                                    meta: { kind: DataTableColumnKind.Date },
                                },
                                {
                                    accessorFn: (row) => row.paidOn,
                                    cell: ({ row: { original: row } }) =>
                                        row.paidOn === null ? (
                                            <MissingValue />
                                        ) : (
                                            format.date(row.paidOn)
                                        ),
                                    header: t('ledgerRecords.paidOn'),
                                    id: PayoutsSectionColumn.PaidOn,
                                    meta: { kind: DataTableColumnKind.Date },
                                },
                                {
                                    accessorFn: (row) => row.note,
                                    cell: ({ row: { original: row } }) =>
                                        row.note ?? <MissingValue />,
                                    header: t('ledgerRecords.note'),
                                    id: PayoutsSectionColumn.Note,
                                    meta: { isLongText: true },
                                },
                                rowActionsColumn<PayoutRow>({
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
                                                'ledgerRecords.payouts.deleteDescription',
                                            ),
                                            onDelete: () => {
                                                remove.mutate({ id: row.id });
                                            },
                                            title: t(
                                                'ledgerRecords.payouts.deleteTitle',
                                                {
                                                    amount: usdCentsText(
                                                        format,
                                                        row.grossCents,
                                                    ),
                                                    date: format.date(
                                                        row.requestedOn,
                                                    ),
                                                },
                                            ),
                                        }),
                                    ],
                                    isPendingOf: (row) =>
                                        remove.isPending &&
                                        remove.variables.id === row.id,
                                    labelOf: (row) =>
                                        t('ledgerRecords.payouts.row', {
                                            date: format.date(row.requestedOn),
                                        }),
                                }),
                            ],
                            query,
                        )}
                        data={[...(rows ?? [])]}
                        initialSorting={NEWEST_FIRST}
                        isLoading={isListPending(query)}
                        rowId={(row) => row.id}
                        searchSubject={DataTableSubject.Payouts}
                        skeletonRows={2}
                    />
                    <GrossOnlyPayoutsNote
                        count={summarizeCash([], rows ?? []).grossOnlyPayouts}
                    />
                </>
            )}
            <Dialog onOpenChange={dialog.onOpenChange} open={dialog.isOpen}>
                {dialog.isOpen && (
                    <PayoutForm
                        accountId={accountId}
                        editing={dialog.editing}
                        onDone={dialog.close}
                        onFailure={onFailure}
                    />
                )}
            </Dialog>
        </DetailSection>
    );
}

function DateField({
    control,
    isOptional = false,
    label,
    name,
}: {
    readonly control: Control<PayoutFormValues>;
    readonly isOptional?: boolean;
    readonly label: string;
    readonly name: 'approvedOn' | 'paidOn' | 'requestedOn';
}) {
    const formId = useId();
    return (
        <Controller
            control={control}
            name={name}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                        htmlFor={`${formId}-${field.name}`}
                        isOptional={isOptional}
                    >
                        {label}
                    </FieldLabel>
                    <IsoDatePicker
                        aria-invalid={fieldState.invalid}
                        id={`${formId}-${field.name}`}
                        {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                </Field>
            )}
        />
    );
}

function emptyPayoutValues(today: string): PayoutFormValues {
    return {
        approvedOn: '',
        grossCents: '',
        netCents: '',
        note: '',
        paidOn: '',
        requestedOn: today,
        status: PayoutStatus.Requested,
    };
}

function MoneyField({
    control,
    isOptional = false,
    label,
    name,
}: {
    readonly control: Control<PayoutFormValues>;
    readonly isOptional?: boolean;
    readonly label: string;
    readonly name: 'grossCents' | 'netCents';
}) {
    const formId = useId();
    return (
        <Controller
            control={control}
            name={name}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                        htmlFor={`${formId}-${field.name}`}
                        isOptional={isOptional}
                    >
                        {label}
                    </FieldLabel>
                    <MoneyInput
                        aria-invalid={fieldState.invalid}
                        id={`${formId}-${field.name}`}
                        isGrouped
                        unit={TypedNumberUnit.Dollar}
                        {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                </Field>
            )}
        />
    );
}

function PayoutForm({
    accountId,
    editing,
    onDone,
    onFailure,
}: {
    readonly accountId: string;
    readonly editing: null | PayoutRow;
    readonly onDone: () => void;
    readonly onFailure: (error: unknown) => void;
}) {
    const { t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.propAccounts.payout.create.mutationOptions(),
    );
    const update = useMutation(
        api.propAccounts.payout.update.mutationOptions(),
    );
    const schema = payoutFormSchema(accountId);
    const today = useTodayIsoDate();
    const defaults =
        editing === null
            ? emptyPayoutValues(today)
            : storedPayoutValues(editing);
    const form = useForm<PayoutFormValues>({
        defaultValues: defaults,
        resolver: zodResolver(schema, undefined, { raw: true }),
    });
    const formId = useId();
    const failure = useSaveFailure(onFailure);
    const status = useWatch({ control: form.control, name: 'status' });
    const hasStoredApproval = defaults.approvedOn !== '';
    const hasStoredPayment = defaults.paidOn !== '';
    const hasStoredNet = defaults.netCents !== '';
    useFollowToday({
        isEnabled: editing === null,
        read: () => form.getValues('requestedOn'),
        today,
        write: (day) => {
            form.resetField('requestedOn', { defaultValue: day });
        },
    });

    const save = async (values: PayoutFormValues) => {
        const parsed = schema.safeParse(values);
        if (!parsed.success) return;
        failure.clear();
        const draft = parsed.data;
        try {
            if (editing === null) {
                await create.mutateAsync(draft);
                toast.success(t('ledgerRecords.payouts.recorded'));
            } else {
                await update.mutateAsync({
                    approvedOn: draft.approvedOn,
                    grossCents: draft.grossCents,
                    id: editing.id,
                    netCents: draft.netCents,
                    note: draft.note,
                    paidOn: draft.paidOn,
                    requestedOn: draft.requestedOn,
                    status: draft.status,
                });
                toast.success(t('ledgerRecords.payouts.saved'));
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
                    ? 'ledgerRecords.payouts.add'
                    : 'ledgerRecords.payouts.save',
            )}
            title={t(
                editing === null
                    ? 'ledgerRecords.payouts.addTitle'
                    : 'ledgerRecords.payouts.editTitle',
            )}
        >
            <DateField
                control={form.control}
                label={t('ledgerRecords.payouts.requestedOn')}
                name="requestedOn"
            />
            <Controller
                control={form.control}
                name="status"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-status`}>
                            {t('ledgerRecords.status')}
                        </FieldLabel>
                        <Select
                            onValueChange={(next) => {
                                field.onChange(next);
                                const chosen = statusSchema.parse(next);
                                if (chosen === PayoutStatus.Paid) return;
                                if (!isPayoutDebited(chosen)) {
                                    form.setValue(
                                        'approvedOn',
                                        defaults.approvedOn,
                                    );
                                }
                                form.setValue('paidOn', defaults.paidOn);
                                form.setValue('netCents', defaults.netCents);
                            }}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-status`}
                            >
                                <SelectValue>
                                    {payoutStatusLabel(
                                        accountsText,
                                        field.value,
                                    )}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {Object.values(PayoutStatus).map((status) => (
                                    <SelectItem key={status} value={status}>
                                        {payoutStatusLabel(
                                            accountsText,
                                            status,
                                        )}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            {(isPayoutDebited(status) || hasStoredApproval) && (
                <DateField
                    control={form.control}
                    isOptional
                    label={t('ledgerRecords.payouts.approvedOn')}
                    name="approvedOn"
                />
            )}
            {(status === PayoutStatus.Paid || hasStoredPayment) && (
                <DateField
                    control={form.control}
                    isOptional={status !== PayoutStatus.Paid}
                    label={t('ledgerRecords.paidOn')}
                    name="paidOn"
                />
            )}
            <MoneyField
                control={form.control}
                label={t('ledgerRecords.payouts.grossAmount')}
                name="grossCents"
            />
            {(status === PayoutStatus.Paid || hasStoredNet) && (
                <MoneyField
                    control={form.control}
                    isOptional
                    label={t('ledgerRecords.payouts.netReceived')}
                    name="netCents"
                />
            )}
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

function payoutFormSchema(accountId: string) {
    return payoutFormShape.transform((values, context) => {
        const gross = parseMoneyText(values.grossCents);
        const net = parseMoneyText(values.netCents);
        if (gross.kind === EntryTextKind.Invalid) {
            context.addIssue({
                code: 'custom',
                message: gross.message,
                path: ['grossCents'],
            });
        }
        if (gross.kind === EntryTextKind.Empty) {
            context.addIssue({
                code: 'custom',
                message: errorText('propAccounts.form.grossAmount'),
                path: ['grossCents'],
            });
        }
        if (net.kind === EntryTextKind.Invalid) {
            context.addIssue({
                code: 'custom',
                message: net.message,
                path: ['netCents'],
            });
        }
        if (
            gross.kind !== EntryTextKind.Valid ||
            net.kind === EntryTextKind.Invalid
        ) {
            return z.NEVER;
        }
        const parsed = payoutCreateSchema.safeParse({
            accountId,
            approvedOn: nullIfBlank(values.approvedOn),
            grossCents: gross.cents,
            netCents: net.kind === EntryTextKind.Valid ? net.cents : null,
            note: nullIfBlank(values.note),
            paidOn: nullIfBlank(values.paidOn),
            requestedOn: values.requestedOn,
            status: values.status,
        });
        return parsedOrIssues(parsed, context);
    });
}

function ReceivedPayout({ payout }: { readonly payout: PayoutRow }) {
    const { format, t } = useText('propAccountDetail');
    switch (payout.status) {
        case PayoutStatus.Cancelled:
        case PayoutStatus.Denied: {
            return <MissingValue reason={t('ledgerRecords.payouts.notPaid')} />;
        }
        case PayoutStatus.Paid: {
            return payout.netCents === null ? (
                <MissingValue reason={t('ledgerRecords.payouts.netMissing')} />
            ) : (
                usdCentsText(format, payout.netCents)
            );
        }
        case PayoutStatus.Requested: {
            return payout.netCents === null ? (
                <MissingValue reason={t('ledgerRecords.payouts.netMissing')} />
            ) : (
                t('ledgerRecords.payouts.expected', {
                    amount: usdCentsText(format, payout.netCents),
                })
            );
        }
    }
}

function storedPayoutValues(row: PayoutRow): PayoutFormValues {
    return {
        approvedOn: row.approvedOn ?? '',
        grossCents: usdCentsToText(row.grossCents),
        netCents: row.netCents === null ? '' : usdCentsToText(row.netCents),
        note: row.note ?? '',
        paidOn: row.paidOn ?? '',
        requestedOn: row.requestedOn,
        status: row.status,
    };
}

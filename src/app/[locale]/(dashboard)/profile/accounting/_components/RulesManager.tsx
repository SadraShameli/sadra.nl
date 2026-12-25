'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUpDown, Filter, Landmark, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import type { LedgerReference } from '~/lib/accounting/core/types';

import {
    LedgerLoadNotice,
    TaxCodeLoadNotice,
} from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingLoadNotices';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { FormDialog } from '~/components/FormDialog';
import { FormControlField } from '~/components/FormFields';
import { LoadedContent, LoadNotice } from '~/components/LoadedContent';
import {
    deleteRowAction,
    editRowAction,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { CredentialRole } from '~/lib/accounting/credentials/index';
import { errorText } from '~/lib/i18n/ErrorText';
import { sentenceOf } from '~/lib/i18n/sentenceOf';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { useTRPC } from '~/trpc/react';

import { CurrencyCombobox } from './CurrencyCombobox';
import { dialogModeOf, useDialogSubmitLabels } from './dialogSubmitLabels';
import { useDirectionLabel } from './DirectionBadge';
import { LedgerCombobox } from './LedgerCombobox';
import { NoConnectionPanel } from './NoConnectionPanel';
import { RuleFormDialog, type RuleView } from './RuleFormDialog';
import { RuleOrderDialog } from './RuleOrderDialog';
import { labelledColumn } from './tableColumns';
import { toastError } from './toastError';
import { useActiveCredentials } from './useActiveCredentials';
import { useTaxCodes } from './useTaxCodes';

const PLACEHOLDER_BANK_ACCOUNTS = 3;

interface BankAccountFormValues {
    currency: string;
    ledger: LedgerReference | null;
}

interface BankAccountView {
    currency: string;
    id: string;
    ledger: LedgerReference;
}

const bankAccountFormSchema: z.ZodType<
    BankAccountFormValues,
    BankAccountFormValues
> = z.object({
    currency: z.string().min(1, errorText('validation.pickOne')),
    ledger: z
        .custom<LedgerReference | null>()
        .refine((ledger) => ledger !== null, {
            error: errorText('validation.pickOne'),
        }),
});

export function RulesManager() {
    const loads = useTranslations('accounting.labels.loads');
    const api = useTRPC();
    const { accounting, connections, isError, isLoading, source } =
        useActiveCredentials();
    const credentialId = accounting?.id ?? '';

    const ledgersQ = useQuery(
        api.accounting.ledgers.list.queryOptions(
            { credentialId },
            { enabled: !!credentialId },
        ),
    );
    const ledgerOptions = useMemo<LedgerReference[]>(
        () =>
            (ledgersQ.data ?? []).map((l) => ({
                id: l.externalId,
                label: `${l.code} ${l.description}`,
            })),
        [ledgersQ.data],
    );

    return (
        <div className="flex flex-col gap-6">
            {isLoading || credentialId ? (
                <>
                    <LoadNotice noun={loads('ledgers')} query={ledgersQ} />
                    <BankAccountsCard
                        credentialId={credentialId}
                        ledgerOptions={ledgerOptions}
                    />
                    <RulesCard
                        credentialId={credentialId}
                        ledgerOptions={ledgerOptions}
                        sourceCredentialId={source?.id}
                    />
                </>
            ) : isError ? (
                <LoadNotice noun={loads('connections')} query={connections} />
            ) : (
                <NoConnectionPanel role={CredentialRole.Accounting} />
            )}
        </div>
    );
}

function BankAccountFormDialog({
    credentialId,
    ledgerOptions,
    mode,
    onClose,
}: {
    credentialId: string;
    ledgerOptions: LedgerReference[];
    mode: 'new' | BankAccountView;
    onClose: () => void;
}) {
    const t = useTranslations('accounting.rules.banks');
    const api = useTRPC();
    const isEdit = mode !== 'new';
    const submitLabels = useDialogSubmitLabels(dialogModeOf(isEdit));
    const queryClient = useQueryClient();
    const invalidate = () =>
        void queryClient.invalidateQueries(
            api.accounting.bankAccounts.list.queryFilter({
                credentialId,
            }),
        );
    const upsert = useMutation(
        api.accounting.bankAccounts.upsert.mutationOptions({
            onError: toastError,
            onSuccess: () => {
                invalidate();
                onClose();
            },
        }),
    );
    const form = useForm<BankAccountFormValues>({
        defaultValues: {
            currency: isEdit ? mode.currency : '',
            ledger: isEdit ? mode.ledger : null,
        },
        resolver: zodResolver(bankAccountFormSchema),
    });

    const submit = (values: BankAccountFormValues) => {
        const nextCurrency = currencyCodeSchema.safeParse(values.currency);
        if (values.ledger === null || !nextCurrency.success) return;
        upsert.mutate({
            credentialId,
            currency: nextCurrency.data,
            ledger: values.ledger,
            replacesId:
                isEdit && mode.currency !== nextCurrency.data
                    ? mode.id
                    : undefined,
        });
    };

    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={submit}
            pending={upsert.isPending}
            title={t(isEdit ? 'editTitle' : 'newTitle')}
            {...submitLabels}
            {...(!isEdit && { submitLabel: t('newTitle') })}
        >
            <LedgerLoadNotice credentialId={credentialId} />
            <FormControlField
                control={form.control}
                label={t('currency')}
                name="currency"
            >
                {({ describedBy, field, id, isInvalid }) => (
                    <CurrencyCombobox
                        describedBy={describedBy}
                        id={id}
                        isInvalid={isInvalid}
                        onChange={field.onChange}
                        ref={field.ref}
                        value={field.value}
                    />
                )}
            </FormControlField>
            <FormControlField
                control={form.control}
                label={t('ledger')}
                name="ledger"
            >
                {({ describedBy, field, id, isInvalid }) => (
                    <LedgerCombobox
                        describedBy={describedBy}
                        id={id}
                        isInvalid={isInvalid}
                        onChange={field.onChange}
                        options={ledgerOptions}
                        ref={field.ref}
                        value={field.value}
                    />
                )}
            </FormControlField>
        </FormDialog>
    );
}

function BankAccountsCard({
    credentialId,
    ledgerOptions,
}: {
    credentialId: string;
    ledgerOptions: LedgerReference[];
}) {
    const t = useTranslations('accounting.rules.banks');
    const loads = useTranslations('accounting.labels.loads');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const banksQ = useQuery(
        api.accounting.bankAccounts.list.queryOptions(
            { credentialId },
            { enabled: !!credentialId },
        ),
    );
    const del = useMutation(
        api.accounting.bankAccounts.delete.mutationOptions({
            onError: toastError,
            onSuccess: () =>
                void queryClient.invalidateQueries(
                    api.accounting.bankAccounts.list.queryFilter({
                        credentialId,
                    }),
                ),
        }),
    );

    const [form, setForm] = useState<'new' | BankAccountView | null>(null);

    const allAccounts = useMemo(
        () => (banksQ.data ?? []) as BankAccountView[],
        [banksQ.data],
    );

    const columns = useMemo<DataTableColumn<BankAccountView>[]>(
        () => [
            {
                accessorKey: 'currency',
                filterFn: DataTableFilterFunction.Equals,
                header: t('currency'),
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => r.ledger.label,
                filterFn: DataTableFilterFunction.Equals,
                header: t('ledger'),
                id: 'ledger',
            },
            rowActionsColumn<BankAccountView>({
                actionsOf: (account) => [
                    editRowAction(() => setForm(account)),
                    deleteRowAction({
                        description: t('deleteDescription'),
                        onDelete: () => del.mutate({ id: account.id }),
                        title: t('deleteTitle', { currency: account.currency }),
                    }),
                ],
                isPendingOf: (account) =>
                    del.isPending && del.variables.id === account.id,
                labelOf: (account) => t('row', { currency: account.currency }),
            }),
        ],
        [del, t],
    );

    return (
        <ToolPanel
            actions={
                <Button onClick={() => setForm('new')}>
                    <Plus /> {t('add')}
                </Button>
            }
            description={t('description')}
            title={t('title')}
        >
            <LoadedContent noun={loads('bankAccounts')} query={banksQ}>
                {!banksQ.isPending && allAccounts.length === 0 ? (
                    <EmptyState
                        description={t('emptyDescription')}
                        icon={Landmark}
                        title={t('emptyTitle')}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        data={allAccounts}
                        emptyState={
                            <EmptyState
                                size={EmptyStateSize.Compact}
                                title={t('noMatches')}
                            />
                        }
                        filterPlaceholder={t('search')}
                        headerActions={(table) => (
                            <>
                                <DataTableFacetSelect
                                    column={table.getColumn('currency')}
                                    placeholder={t('allCurrencies')}
                                />
                                <DataTableFacetSelect
                                    column={table.getColumn('ledger')}
                                    placeholder={t('allLedgers')}
                                />
                            </>
                        )}
                        initialSorting={[{ desc: false, id: 'currency' }]}
                        isLoading={banksQ.isPending}
                        rowId={(r) => r.id}
                        skeletonRows={PLACEHOLDER_BANK_ACCOUNTS}
                    />
                )}
            </LoadedContent>
            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setForm(null);
                }}
                open={form !== null}
            >
                {form !== null && (
                    <BankAccountFormDialog
                        credentialId={credentialId}
                        ledgerOptions={ledgerOptions}
                        mode={form}
                        onClose={() => setForm(null)}
                    />
                )}
            </Dialog>
        </ToolPanel>
    );
}

function RulesCard({
    credentialId,
    ledgerOptions,
    sourceCredentialId,
}: {
    credentialId: string;
    ledgerOptions: LedgerReference[];
    sourceCredentialId?: string;
}) {
    const { format, t } = useText('accounting.rules.list');
    const loads = useTranslations('accounting.labels.loads');
    const translateError = useErrorText();
    const directionLabel = useDirectionLabel();
    const api = useTRPC();
    const { labelOf } = useTaxCodes(credentialId);
    const queryClient = useQueryClient();
    const rulesQ = useQuery(
        api.accounting.rules.list.queryOptions(
            { credentialId },
            { enabled: !!credentialId },
        ),
    );
    const del = useMutation(
        api.accounting.rules.delete.mutationOptions({
            onError: toastError,
            onSuccess: () =>
                void queryClient.invalidateQueries(
                    api.accounting.rules.list.queryFilter({ credentialId }),
                ),
        }),
    );
    const [isOrdering, setIsOrdering] = useState(false);
    const [form, setForm] = useState<'new' | null | RuleView>(null);

    const allRules = useMemo(
        () => (rulesQ.data ?? []) as RuleView[],
        [rulesQ.data],
    );
    const placeById = useMemo(
        () => new Map(allRules.map(({ id }, index) => [id, index + 1])),
        [allRules],
    );

    const columns = useMemo<DataTableColumn<RuleView>[]>(
        () => [
            {
                accessorFn: ({ id }) => placeById.get(id),
                header: t('place'),
                id: 'place',
                meta: { cardPriority: DataTableCardPriority.Detail },
            },
            {
                accessorKey: 'match',
                cell: ({ row: { original } }) => (
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                        <span className="wrap-anywhere">{original.match}</span>
                        {original.matchType === 'regex' && (
                            <StatusBadge tone={StatusBadgeTone.Quiet}>
                                {t('pattern')}
                            </StatusBadge>
                        )}
                        {original.patternProblem !== null && (
                            <StatusBadge tone={StatusBadgeTone.Failed}>
                                {t('needsFix')}
                            </StatusBadge>
                        )}
                    </span>
                ),
                header: t('match'),
                meta: { isLongText: true, isRowHeader: true },
            },
            {
                accessorKey: 'display',
                header: t('counterpart'),
                meta: { cardPriority: DataTableCardPriority.Main },
            },
            {
                accessorFn: (r) => r.ledger.label,
                filterFn: DataTableFilterFunction.Equals,
                header: t('ledger'),
                id: 'ledger',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    isLongText: false,
                },
            },
            labelledColumn<RuleView>({
                cell: ({ row }) => labelOf(row.original.taxCode),
                codeOf: (row) => row.taxCode,
                collator: format.collator,
                header: t('vat'),
                id: 'taxCode',
                labelOf,
            }),
            labelledColumn<RuleView>({
                cell: ({ row }) => directionLabel(row.original.direction),
                codeOf: (row) => row.direction,
                collator: format.collator,
                header: t('directionColumn'),
                id: 'direction',
                labelOf: directionLabel,
            }),
            rowActionsColumn<RuleView>({
                actionsOf: (rule) => [
                    editRowAction(() => setForm(rule)),
                    deleteRowAction({
                        description: t('deleteDescription'),
                        onDelete: () => del.mutate({ id: rule.id }),
                        title: t('deleteTitle', { match: rule.match }),
                    }),
                ],
                isPendingOf: (rule) =>
                    del.isPending && del.variables.id === rule.id,
                labelOf: (rule) => rule.match,
            }),
        ],
        [del, directionLabel, format, labelOf, placeById, t],
    );

    return (
        <ToolPanel
            actions={
                <>
                    {allRules.length > 1 && (
                        <Button
                            onClick={() => setIsOrdering(true)}
                            variant="outline"
                        >
                            <ArrowUpDown /> {t('changeOrder')}
                        </Button>
                    )}
                    <Button onClick={() => setForm('new')}>
                        <Plus /> {t('add')}
                    </Button>
                </>
            }
            description={t('description')}
            title={t('title')}
        >
            <TaxCodeLoadNotice credentialId={credentialId} />
            <LoadedContent noun={loads('rules')} query={rulesQ}>
                {!rulesQ.isPending && allRules.length === 0 ? (
                    <EmptyState
                        description={t('emptyDescription')}
                        icon={Filter}
                        title={t('emptyTitle')}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        data={allRules}
                        emptyState={
                            <EmptyState
                                size={EmptyStateSize.Compact}
                                title={t('noMatches')}
                            />
                        }
                        filterPlaceholder={t('search')}
                        headerActions={(table) => (
                            <>
                                <DataTableFacetSelect
                                    column={table.getColumn('direction')}
                                    format={directionLabel}
                                    placeholder={t('allDirections')}
                                />
                                <DataTableFacetSelect
                                    column={table.getColumn('ledger')}
                                    placeholder={t('allLedgers')}
                                />
                                <DataTableFacetSelect
                                    column={table.getColumn('taxCode')}
                                    format={labelOf}
                                    placeholder={t('allVatCodes')}
                                />
                            </>
                        )}
                        initialSorting={[{ desc: false, id: 'place' }]}
                        isLoading={rulesQ.isPending}
                        rowId={(r) => r.id}
                        rowNote={({ patternProblem }) =>
                            patternProblem === null ? null : (
                                <p className="m-0 text-sm text-pretty text-ink-muted">
                                    {sentenceOf(translateError(patternProblem))}
                                </p>
                            )
                        }
                    />
                )}
            </LoadedContent>
            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setForm(null);
                }}
                open={form !== null}
            >
                {form !== null && (
                    <RuleFormDialog
                        credentialId={credentialId}
                        ledgerOptions={ledgerOptions}
                        mode={form}
                        onClose={() => setForm(null)}
                        sourceCredentialId={sourceCredentialId}
                    />
                )}
            </Dialog>
            <Dialog onOpenChange={setIsOrdering} open={isOrdering}>
                {isOrdering && (
                    <RuleOrderDialog
                        credentialId={credentialId}
                        onClose={() => setIsOrdering(false)}
                        rules={allRules}
                    />
                )}
            </Dialog>
        </ToolPanel>
    );
}

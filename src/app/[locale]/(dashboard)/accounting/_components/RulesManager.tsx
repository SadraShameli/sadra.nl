'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { parseISO } from 'date-fns';
import { ArrowDown, ArrowUp, Filter, Landmark, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
    type ReactNode,
    useCallback,
    useEffect,
    useId,
    useMemo,
    useState,
} from 'react';
import { type DateRange } from 'react-day-picker';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import type { MatchType } from '~/lib/accounting/core/rules/matcher';
import type {
    BookingDirection,
    LedgerReference,
} from '~/lib/accounting/core/types';

import {
    LedgerLoadNotice,
    TaxCodeLoadNotice,
} from '~/app/[locale]/(dashboard)/accounting/_components/AccountingLoadNotices';
import { FormDialog } from '~/components/FormDialog';
import { FormControlField } from '~/components/FormFields';
import { InfoNote } from '~/components/InfoNote';
import {
    LoadedContent,
    type LoadedQuery,
    LoadNotice,
} from '~/components/LoadedContent';
import { TitledCardSkeleton } from '~/components/PageSkeleton';
import {
    deleteRowAction,
    editRowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableFilterFunction,
    hasActiveTableFilter,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { DateRangePicker } from '~/components/ui/date-picker';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState } from '~/components/ui/empty-state';
import { FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { Skeleton } from '~/components/ui/skeleton';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import {
    MATCH_TYPES,
    rulePatternProblem,
} from '~/lib/accounting/core/rules/matcher';
import { CredentialRole } from '~/lib/accounting/credentials/index';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/localDate';
import { useTRPC } from '~/trpc/react';

import { dialogModeOf, useDialogSubmitLabels } from './dialogSubmitLabels';
import {
    DirectionBadge,
    useDirectionLabel,
    useDirectionOptions,
} from './DirectionBadge';
import { LedgerCombobox } from './LedgerCombobox';
import { NoConnectionPanel } from './NoConnectionState';
import { labelledColumn } from './tableColumns';
import { useActiveCredentials } from './useActiveCredentials';
import { type TaxCodeOption, useTaxCodes } from './useTaxCodes';

const VAT_NONE = '__none__';
const BACKTEST_LOOKBACK_DAYS = 90;
const toastError = (error: { message: string }) => toast.error(error.message);

export interface RuleFormDialogPrefill {
    direction: BookingDirection;
    match: string;
}

interface BankAccountFormValues {
    currency: string;
    ledger: LedgerReference | null;
}

interface BankAccountView {
    currency: string;
    id: string;
    ledger: LedgerReference;
}

interface RuleFormValues {
    currency: string;
    dateRange: DateRange | undefined;
    direction: BookingDirection;
    display: string;
    ledger: LedgerReference | null;
    match: string;
    matchType: MatchType;
    maxAmount: string;
    minAmount: string;
    taxCode: string;
}

interface RuleView {
    currency: null | string;
    dateFrom: null | string;
    dateTo: null | string;
    direction: BookingDirection;
    display: string;
    id: string;
    ledger: LedgerReference;
    match: string;
    matchType: MatchType;
    maxAmount: null | number;
    minAmount: null | number;
    patternProblem: null | string;
    sortOrder: number;
    taxCode: string;
}

const parseCurrency = (currency: string) =>
    currencyCodeSchema.safeParse(currency.trim().toUpperCase());

export function RuleFormDialog({
    credentialId,
    ledgerOptions,
    mode,
    onClose,
    sourceCredentialId,
}: {
    credentialId: string;
    ledgerOptions: LedgerReference[];
    mode: 'new' | RuleFormDialogPrefill | RuleView;
    onClose: () => void;
    sourceCredentialId?: string;
}) {
    const t = useTranslations('accounting.rules.form');
    const api = useTRPC();
    const isEdit = mode !== 'new' && 'id' in mode;
    const submitLabels = useDialogSubmitLabels(dialogModeOf(isEdit));
    const patternProblemId = useId();
    const isPrefill = mode !== 'new' && !('id' in mode);
    const { options: taxCodeOptions } = useTaxCodes(credentialId);
    const queryClient = useQueryClient();
    const settled = () => {
        void queryClient.invalidateQueries(
            api.accounting.rules.list.queryFilter({ credentialId }),
        );
        onClose();
    };
    const create = useMutation(
        api.accounting.rules.create.mutationOptions({
            onError: toastError,
            onSuccess: settled,
        }),
    );
    const update = useMutation(
        api.accounting.rules.update.mutationOptions({
            onError: toastError,
            onSuccess: settled,
        }),
    );

    const form = useForm<RuleFormValues>({
        defaultValues: {
            currency: isEdit && mode.currency ? mode.currency : '',
            dateRange:
                isEdit && (mode.dateFrom ?? mode.dateTo)
                    ? {
                          from: mode.dateFrom
                              ? parseISO(mode.dateFrom)
                              : undefined,
                          to: mode.dateTo ? parseISO(mode.dateTo) : undefined,
                      }
                    : undefined,
            direction: isEdit || isPrefill ? mode.direction : 'OUT',
            display: isEdit ? mode.display : '',
            ledger: isEdit ? mode.ledger : null,
            match: isEdit || isPrefill ? mode.match : '',
            matchType: isEdit ? mode.matchType : 'contains',
            maxAmount:
                isEdit && mode.maxAmount != null ? String(mode.maxAmount) : '',
            minAmount:
                isEdit && mode.minAmount != null ? String(mode.minAmount) : '',
            taxCode: isEdit ? mode.taxCode : VAT_NONE,
        },
    });
    const [
        currency,
        dateRange,
        direction,
        display,
        ledger,
        match,
        matchType,
        maxAmount,
        minAmount,
        taxCode,
    ] = useWatch({
        control: form.control,
        name: [
            'currency',
            'dateRange',
            'direction',
            'display',
            'ledger',
            'match',
            'matchType',
            'maxAmount',
            'minAmount',
            'taxCode',
        ],
    });

    const storedPatternProblem =
        isEdit && match === mode.match && matchType === mode.matchType
            ? mode.patternProblem
            : null;
    const patternProblem =
        rulePatternProblem(matchType, match.trim()) ?? storedPatternProblem;
    const canSave =
        patternProblem === null &&
        match.trim().length > 0 &&
        display.trim().length > 0 &&
        ledger !== null &&
        taxCode !== VAT_NONE;
    const isPending = create.isPending || update.isPending;

    const candidate = useMemo(
        () =>
            ruleCriteria({
                currency,
                dateRange,
                direction,
                match,
                matchType,
                maxAmount,
                minAmount,
            }),
        [
            currency,
            dateRange,
            direction,
            match,
            matchType,
            maxAmount,
            minAmount,
        ],
    );
    const [debounced, setDebounced] = useState(candidate);
    useEffect(() => {
        const id = setTimeout(() => setDebounced(candidate), 400);
        return () => clearTimeout(id);
    }, [candidate]);

    const today = new Date();
    const ninetyDaysAgo = new Date(today);
    ninetyDaysAgo.setDate(today.getDate() - BACKTEST_LOOKBACK_DAYS);
    const backtestQ = useQuery(
        api.accounting.rules.backtest.queryOptions(
            {
                credentialId: sourceCredentialId ?? '',
                from: localIsoDate(ninetyDaysAgo),
                to: localIsoDate(today),
                ...debounced,
                currency: debounced.currency ?? undefined,
                dateFrom: debounced.dateFrom ?? undefined,
                dateTo: debounced.dateTo ?? undefined,
                maxAmount: debounced.maxAmount ?? undefined,
                minAmount: debounced.minAmount ?? undefined,
            },
            {
                enabled:
                    !!sourceCredentialId &&
                    debounced.match.length > 0 &&
                    rulePatternProblem(debounced.matchType, debounced.match) ===
                        null,
            },
        ),
    );

    const submit = (values: RuleFormValues) => {
        if (!values.ledger || values.taxCode === VAT_NONE) return;
        const rule = {
            ...ruleCriteria(values),
            display: values.display.trim(),
            ledger: values.ledger,
            taxCode: values.taxCode,
        };
        if (isEdit) update.mutate({ id: mode.id, ...rule });
        else create.mutate({ credentialId, ...rule });
    };

    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={submit}
            pending={isPending}
            submitDisabled={!canSave}
            title={t(isEdit ? 'editTitle' : 'newTitle')}
            {...submitLabels}
        >
            <LedgerLoadNotice credentialId={credentialId} />
            <TaxCodeLoadNotice credentialId={credentialId} />
            <FormControlField
                control={form.control}
                label={t('match')}
                name="match"
            >
                {({ field, id }) => (
                    <>
                        <Input
                            aria-describedby={
                                patternProblem === null
                                    ? undefined
                                    : patternProblemId
                            }
                            aria-invalid={patternProblem !== null}
                            id={id}

                            onChange={field.onChange}
                            placeholder={t('matchPlaceholder')}
                            ref={field.ref}
                            value={field.value}
                        />
                        {patternProblem !== null && (
                            <FieldError id={patternProblemId}>
                                {patternProblem}
                            </FieldError>
                        )}
                    </>
                )}
            </FormControlField>
            <FormControlField
                control={form.control}
                label={t('matchType')}
                name="matchType"
            >
                {({ field, id }) => (
                    <MatchTypeSelect
                        id={id}
                        onChange={field.onChange}
                        value={field.value}
                    />
                )}
            </FormControlField>
            <FormControlField
                control={form.control}
                label={t('direction')}
                name="direction"
            >
                {({ field, id }) => (
                    <DirectionSelect
                        id={id}
                        onChange={field.onChange}
                        value={field.value}
                    />
                )}
            </FormControlField>
            <FormControlField
                control={form.control}
                label={t('counterpart')}
                name="display"
            >
                {({ field, id }) => (
                    <Input
                        id={id}

                        onChange={field.onChange}
                        placeholder={t('counterpartPlaceholder')}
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
                {({ field, id }) => (
                    <LedgerCombobox
                        id={id}
                        onChange={field.onChange}
                        options={ledgerOptions}
                        value={field.value}
                    />
                )}
            </FormControlField>
            <FormControlField
                control={form.control}
                label={t('vatCode')}
                name="taxCode"
            >
                {({ field, id }) => (
                    <VatSelect
                        id={id}
                        onChange={field.onChange}
                        options={taxCodeOptions}
                        value={field.value === VAT_NONE ? '' : field.value}
                    />
                )}
            </FormControlField>
            <div className="grid grid-cols-2 gap-3">
                <FormControlField
                    control={form.control}
                    label={t('minAmount')}
                    name="minAmount"
                >
                    {({ field, id }) => (
                        <Input
                            id={id}

                            onChange={field.onChange}
                            placeholder={t('minAmountPlaceholder')}
                            ref={field.ref}
                            type="number"
                            value={field.value}
                        />
                    )}
                </FormControlField>
                <FormControlField
                    control={form.control}
                    label={t('maxAmount')}
                    name="maxAmount"
                >
                    {({ field, id }) => (
                        <Input
                            id={id}

                            onChange={field.onChange}
                            placeholder={t('maxAmountPlaceholder')}
                            ref={field.ref}
                            type="number"
                            value={field.value}
                        />
                    )}
                </FormControlField>
            </div>
            <FormControlField
                control={form.control}
                label={t('currency')}
                name="currency"
            >
                {({ field, id }) => (
                    <Input
                        id={id}

                        onChange={(event) =>
                            field.onChange(event.target.value.toUpperCase())
                        }
                        placeholder={t('currencyPlaceholder')}
                        ref={field.ref}
                        value={field.value}
                    />
                )}
            </FormControlField>
            <FormControlField
                control={form.control}
                label={t('dateRange')}
                name="dateRange"
            >
                {({ field, id }) => (
                    <DateRangePicker
                        className="w-full"
                        id={id}
                        onChange={field.onChange}
                        placeholder={t('anyDate')}
                        value={field.value}
                    />
                )}
            </FormControlField>
            {sourceCredentialId && match.trim().length > 0 && (
                <BacktestPreview query={backtestQ} />
            )}
        </FormDialog>
    );
}

export function RulesManager() {
    const t = useTranslations('accounting.rules');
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
            {isLoading ? (
                <>
                    <TitledCardSkeleton title={t('banks.title')} />
                    <TitledCardSkeleton title={t('list.title')} />
                </>
            ) : credentialId ? (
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

function BacktestPreview({
    query,
}: {
    query: LoadedQuery & {
        data?: {
            matchCount: number;
            totalByCurrency: Record<string, number>;
            transactionCount: number;
        };
        isFetching: boolean;
    };
}) {
    const { format, t } = useText('accounting.rules.backtest');
    const loads = useTranslations('accounting.labels.loads');
    const days = String(BACKTEST_LOOKBACK_DAYS);
    if (query.isFetching && !query.data) {
        return (
            <Skeleton
                aria-busy
                aria-label={t('checking', { days })}
                className="h-12 w-full rounded-lg"
                role="status"
            />
        );
    }
    if (!query.data) {
        return <LoadNotice noun={loads('rulePreview')} query={query} />;
    }
    const totals = Object.entries(query.data.totalByCurrency)
        .map(([code, amount]) => {
            const currency = currencyCodeSchema.safeParse(code);
            return currency.success
                ? format.amount(amount, currency.data)
                : `${String(amount)} ${code}`;
        })
        .join(', ');
    const values = {
        days,
        matched: String(query.data.matchCount),
        strong: (chunks: ReactNode) => <strong>{chunks}</strong>,
        total: query.data.transactionCount,
    };
    return (
        <InfoNote>
            {totals === ''
                ? t.rich('result', values)
                : t.rich('resultWithTotals', { ...values, totals })}
        </InfoNote>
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
    });
    const [currency, ledger] = useWatch({
        control: form.control,
        name: ['currency', 'ledger'],
    });

    const canSave = parseCurrency(currency).success && ledger !== null;

    const submit = (values: BankAccountFormValues) => {
        const nextCurrency = parseCurrency(values.currency);
        if (!values.ledger || !nextCurrency.success) return;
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
            submitDisabled={!canSave}
            title={t(isEdit ? 'editTitle' : 'newTitle')}
            {...submitLabels}
        >
            <LedgerLoadNotice credentialId={credentialId} />
            <FormControlField
                control={form.control}
                label={t('currency')}
                name="currency"
            >
                {({ field, id }) => (
                    <Input
                        id={id}

                        onChange={(event) =>
                            field.onChange(event.target.value.toUpperCase())
                        }
                        placeholder="EUR"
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
                {({ field, id }) => (
                    <LedgerCombobox
                        id={id}
                        onChange={field.onChange}
                        options={ledgerOptions}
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
        api.accounting.bankAccounts.list.queryOptions({ credentialId }),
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
                cell: ({ row }) => (
                    <span className="font-mono text-xs">
                        {row.original.currency}
                    </span>
                ),
                enableSorting: true,
                filterFn: DataTableFilterFunction.Equals,
                header: t('currency'),
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => r.ledger.label,
                cell: ({ row }) => (
                    <span className="font-mono text-xs text-muted-foreground">
                        {row.original.ledger.label}
                    </span>
                ),
                enableSorting: true,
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
            contentClassName="gap-3"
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
                                description={t('noMatches')}
                                icon={Landmark}
                                title={t('noMatchesTitle')}
                            />
                        }
                        filterPlaceholder={t('search')}
                        headerActions={(table) => (
                            <div className="flex flex-wrap items-center gap-2">
                                <DataTableFacetSelect
                                    column={table.getColumn('currency')}
                                    placeholder={t('allCurrencies')}
                                />
                                <DataTableFacetSelect
                                    column={table.getColumn('ledger')}
                                    placeholder={t('allLedgers')}
                                />
                            </div>
                        )}
                        initialSorting={[{ desc: false, id: 'currency' }]}
                        isLoading={banksQ.isPending}
                        rowId={(r) => r.id}
                        showFilter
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

function DirectionSelect({
    id,
    onChange,
    value,
}: {
    id: string;
    onChange: (v: BookingDirection) => void;
    value: BookingDirection;
}) {
    const options = useDirectionOptions();
    return (
        <Select
            onValueChange={(v) =>
                onChange(options.find((o) => o.value === v)?.value ?? value)
            }
            value={value}
        >
            <SelectTrigger id={id}>
                <SelectValue>
                    {options.find((o) => o.value === value)?.label}
                </SelectValue>
            </SelectTrigger>
            <SelectContent>
                {options.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                        {o.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

function MatchTypeSelect({
    id,
    onChange,
    value,
}: {
    id: string;
    onChange: (v: MatchType) => void;
    value: MatchType;
}) {
    const label = useTranslations('accounting.rules.matchTypes');
    return (
        <Select
            onValueChange={(v) =>
                onChange(MATCH_TYPES.find((t) => t === v) ?? value)
            }
            value={value}
        >
            <SelectTrigger id={id}>
                <SelectValue>{label(value)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
                {MATCH_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                        {label(t)}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

function ruleCriteria(
    values: Pick<
        RuleFormValues,
        | 'currency'
        | 'dateRange'
        | 'direction'
        | 'match'
        | 'matchType'
        | 'maxAmount'
        | 'minAmount'
    >,
) {
    const currency = values.currency.trim();
    return {
        currency: currency ? currency.toUpperCase() : null,
        dateFrom: values.dateRange?.from
            ? localIsoDate(values.dateRange.from)
            : null,
        dateTo: values.dateRange?.to ? localIsoDate(values.dateRange.to) : null,
        direction: values.direction,
        match: values.match.trim(),
        matchType: values.matchType,
        maxAmount: values.maxAmount.trim() ? Number(values.maxAmount) : null,
        minAmount: values.minAmount.trim() ? Number(values.minAmount) : null,
    };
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
        api.accounting.rules.list.queryOptions({ credentialId }),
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
    const { mutate: reorderMutate } = useMutation(
        api.accounting.rules.reorder.mutationOptions({
            onError: toastError,
            onSuccess: () =>
                void queryClient.invalidateQueries(
                    api.accounting.rules.list.queryFilter({ credentialId }),
                ),
        }),
    );

    const [form, setForm] = useState<'new' | null | RuleView>(null);

    const allRules = useMemo(
        () => (rulesQ.data ?? []) as RuleView[],
        [rulesQ.data],
    );
    const move = useCallback(
        (id: string, direction: 'down' | 'up') => {
            const index = allRules.findIndex((r) => r.id === id);
            if (index === -1) return;
            const swapWith = direction === 'up' ? index - 1 : index + 1;
            const a = allRules[index];
            const b = allRules[swapWith];
            if (!a || !b) return;
            const next = [...allRules];
            next[index] = b;
            next[swapWith] = a;
            reorderMutate({
                credentialId,
                orderedIds: next.map((r) => r.id),
            });
        },
        [allRules, credentialId, reorderMutate],
    );

    const columns = useMemo<DataTableColumn<RuleView>[]>(
        () => [
            {
                accessorKey: 'match',
                cell: ({ row }) => (
                    <div className="flex flex-col items-start gap-1">
                        <span className="font-mono text-xs">
                            {row.original.match}
                        </span>
                        {row.original.patternProblem !== null && (
                            <>
                                <Badge>{t('needsFix')}</Badge>
                                <span className="text-xs font-normal text-muted-foreground">
                                    {translateError(
                                        row.original.patternProblem,
                                    )}
                                </span>
                            </>
                        )}
                    </div>
                ),
                enableSorting: true,
                header: t('match'),
                meta: { isRowHeader: true },
            },
            labelledColumn<RuleView>({
                cell: ({ row }) => (
                    <DirectionBadge direction={row.original.direction} />
                ),
                codeOf: (row) => row.direction,
                collator: format.collator,
                enableSorting: true,
                header: t('directionColumn'),
                id: 'direction',
                labelOf: directionLabel,
            }),
            {
                accessorKey: 'display',
                enableSorting: true,
                header: t('counterpart'),
            },
            {
                accessorFn: (r) => r.ledger.label,
                cell: ({ row }) => (
                    <span className="font-mono text-xs text-muted-foreground">
                        {row.original.ledger.label}
                    </span>
                ),
                enableSorting: true,
                filterFn: DataTableFilterFunction.Equals,
                header: t('ledger'),
                id: 'ledger',
            },
            labelledColumn<RuleView>({
                cell: ({ row }) => (
                    <Badge>{labelOf(row.original.taxCode)}</Badge>
                ),
                codeOf: (row) => row.taxCode,
                collator: format.collator,
                enableSorting: true,
                header: t('vat'),
                id: 'taxCode',
                labelOf,
            }),
            rowActionsColumn<RuleView>({
                actionsOf: (rule, table) => {
                    const index = allRules.findIndex((r) => r.id === rule.id);
                    const isFiltered = hasActiveTableFilter(table);
                    return [
                        {
                            icon: ArrowUp,
                            isDisabled: isFiltered || index <= 0,
                            kind: RowActionKind.Select,
                            label: t('moveUp'),
                            onSelect: () => move(rule.id, 'up'),
                        },
                        {
                            icon: ArrowDown,
                            isDisabled:
                                isFiltered ||
                                index === -1 ||
                                index >= allRules.length - 1,
                            kind: RowActionKind.Select,
                            label: t('moveDown'),
                            onSelect: () => move(rule.id, 'down'),
                        },
                        editRowAction(() => setForm(rule)),
                        deleteRowAction({
                            description: t('deleteDescription'),
                            onDelete: () => del.mutate({ id: rule.id }),
                            title: t('deleteTitle', { match: rule.match }),
                        }),
                    ];
                },
                isPendingOf: (rule) =>
                    del.isPending && del.variables.id === rule.id,
                labelOf: (rule) => rule.match,
            }),
        ],
        [
            allRules,
            del,
            directionLabel,
            format,
            labelOf,
            move,
            t,
            translateError,
        ],
    );

    return (
        <ToolPanel
            actions={
                <Button onClick={() => setForm('new')}>
                    <Plus /> {t('add')}
                </Button>
            }
            contentClassName="gap-3"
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
                                description={t('noMatches')}
                                icon={Filter}
                                title={t('noMatchesTitle')}
                            />
                        }
                        filterPlaceholder={t('search')}
                        headerActions={(table) => (
                            <div className="flex flex-wrap items-center gap-2">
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
                            </div>
                        )}
                        isLoading={rulesQ.isPending}
                        rowId={(r) => r.id}
                        showFilter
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
        </ToolPanel>
    );
}

function VatSelect({
    id,
    onChange,
    options,
    value,
}: {
    id: string;
    onChange: (v: string) => void;
    options: TaxCodeOption[];
    value: string;
}) {
    const t = useTranslations('accounting.rules.form');
    return (
        <Select onValueChange={onChange} value={value}>
            <SelectTrigger id={id}>
                <SelectValue placeholder={t('vatCode')}>
                    {options.find((o) => o.code === value)?.label}
                </SelectValue>
            </SelectTrigger>
            <SelectContent>
                {options.map((o) => (
                    <SelectItem key={o.code} value={o.code}>
                        {o.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

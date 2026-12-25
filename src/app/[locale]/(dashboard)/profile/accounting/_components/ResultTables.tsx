'use client';

import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { createContext, use, useId, useMemo, useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { Controller, useForm, useWatch } from 'react-hook-form';

import type {
    Booking,
    BookingDirection,
    ConversionResult,
    LedgerReference,
    MatchAudit,
    UnknownMerchant,
} from '~/lib/accounting/core/types';

import {
    LedgerLoadNotice,
    TaxCodeLoadNotice,
} from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingLoadNotices';
import { DetailList } from '~/components/DetailList';
import { FormDialog } from '~/components/FormDialog';
import { useIsPagePending } from '~/components/PendingPage';
import { editRowAction, rowActionsColumn } from '~/components/RowActionsMenu';
import { StatStrip } from '~/components/StatStrip';
import { SwitchCard } from '~/components/ToggleCard';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    dataTableExpanderColumn,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState } from '~/components/ui/empty-state';
import { Field, FieldLabel } from '~/components/ui/field';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { isIsoDateInRange } from '~/lib/localDate';

import { ConversionNotes } from './ConversionNotes';
import { DialogMode, useDialogSubmitLabels } from './dialogSubmitLabels';
import {
    directedAmount,
    DirectionBadge,
    useDirectionLabel,
    useDirectionOptions,
} from './DirectionBadge';
import { LedgerCombobox } from './LedgerCombobox';
import { RuleFormDialog, type RuleFormDialogPrefill } from './RulesManager';
import { labelledColumn } from './tableColumns';
import { type TaxCodeOption, useTaxCodes } from './useTaxCodes';

const ALL = '__all__';
interface BookingEditValues {
    counterpartLedger: LedgerReference;
    counterpartName: string;
    direction: BookingDirection;
    isRefund: boolean;
    taxCode: string;
}

interface BookingLedgerEditing {
    readonly onEdit: (txnId: string, patch: Partial<Booking>) => void;
    readonly options: LedgerReference[];
}

type DirectionFilter = BookingDirection | typeof ALL;

interface PerCounterpartRow {
    count: number;
    direction: BookingDirection;
    name: string;
    total: number;
}

interface RuleView {
    direction: BookingDirection;
    display: string;
    ledger: LedgerReference;
    taxCode: string;
}

const BookingLedgerContext = createContext<BookingLedgerEditing>({
    onEdit: () => undefined,
    options: [],
});

const NO_LOCKS: Readonly<Record<string, string>> = {};

export function BookingsTable({
    bookingLocks = NO_LOCKS,
    bookings,
    credentialId,
    ledgerOptions,
    onEdit,
    rules,
}: {
    bookingLocks?: Readonly<Record<string, string>>;
    bookings: Booking[];
    credentialId: string;
    ledgerOptions: LedgerReference[];
    onEdit: (txnId: string, patch: Partial<Booking>) => void;
    rules: RuleView[];
}) {
    const { format, t } = useText('accounting.bookings.table');
    const directionLabel = useDirectionLabel();
    const { labelOf, options: taxCodeOptions } = useTaxCodes(credentialId);
    const [direction, setDirection] = useState<DirectionFilter>(ALL);
    const [taxCode, setTaxCode] = useState<string>(ALL);
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const [editing, setEditing] = useState<Booking | null>(null);
    const isPending = useIsPagePending();

    const rows = useMemo(
        () =>
            bookings.filter((b) => {
                return (
                    (direction === ALL || b.direction === direction) &&
                    (taxCode === ALL || b.taxCode === taxCode) &&
                    isIsoDateInRange(b.date, dateRange)
                );
            }),
        [bookings, direction, taxCode, dateRange],
    );

    const hasFilters =
        direction !== ALL || taxCode !== ALL || Boolean(dateRange?.from);

    const reset = () => {
        setDirection(ALL);
        setTaxCode(ALL);
        setDateRange(undefined);
    };

    const columns = useMemo<DataTableColumn<Booking>[]>(
        () => [
            {
                ...dataTableExpanderColumn<Booking>(),
                meta: { label: t('details') },
            },
            {
                accessorKey: 'counterpartName',
                cell: ({ row }) => (
                    <span className="inline-flex items-center gap-1.5 font-medium">
                        {row.original.counterpartName}
                        <BookingLock
                            reason={bookingLocks[row.original.txnId]}
                        />
                    </span>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('counterpart'),
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (booking) => booking.counterpartLedger.label,
                cell: ({ row }) => (
                    <BookingLedgerCell
                        booking={row.original}
                        isLocked={
                            bookingLocks[row.original.txnId] !== undefined
                        }
                    />
                ),
                header: t('ledger'),
                id: 'counterpartLedger',
            },
            labelledColumn<Booking>({
                cell: ({ row }) => (
                    <span className="text-muted-foreground">
                        {labelOf(row.original.taxCode)}
                    </span>
                ),
                codeOf: (row) => row.taxCode,
                collator: format.collator,
                header: t('vat'),
                id: 'taxCode',
                labelOf: labelOf,
            }),
            labelledColumn<Booking>({
                cell: ({ row }) => (
                    <DirectionBadge direction={row.original.direction} />
                ),
                codeOf: (row) => row.direction,
                collator: format.collator,
                header: t('directionColumn'),
                id: 'direction',
                labelOf: directionLabel,
            }),
            {
                accessorKey: 'date',
                cell: ({ row }) => (
                    <span className="tabular-nums">
                        {format.date(row.original.date)}
                    </span>
                ),
                header: t('date'),
            },
            {
                accessorKey: 'sourceCurrency',
                filterFn: DataTableFilterFunction.Equals,
                header: t('currency'),
            },
            {
                accessorKey: 'amountEur',
                cell: ({ row }) => (
                    <span className="tabular-nums">
                        {format.signedAmount(
                            directedAmount(
                                row.original.direction,
                                row.original.amountEur,
                            ),
                            'EUR',
                        )}
                    </span>
                ),
                header: t('amount'),
                meta: { align: DataTableAlign.End },
            },
            {
                accessorKey: 'txnId',
                header: t('reference'),
            },
            rowActionsColumn<Booking>({
                actionsOf: (booking) => [
                    editRowAction(
                        () => setEditing(booking),
                        bookingLocks[booking.txnId] !== undefined,
                    ),
                ],
                labelOf: (booking) =>
                    t('row', {
                        counterpart: booking.counterpartName,
                        txnId: booking.txnId,
                    }),
            }),
        ],
        [bookingLocks, directionLabel, format, labelOf, t],
    );

    return !isPending && bookings.length === 0 ? (
        <EmptyState
            description={t('emptyDescription')}
            title={t('emptyTitle')}
        />
    ) : (
        <BookingLedgerContext value={{ onEdit, options: ledgerOptions }}>
            <LedgerLoadNotice credentialId={credentialId} />
            <TaxCodeLoadNotice credentialId={credentialId} />
            <DataTable
                columns={columns}
                data={rows}
                emptyState={
                    <EmptyState
                        description={t('noMatches')}
                        title={t('noMatchesTitle')}
                    />
                }
                filterPlaceholder={t('filter')}
                getRowCanExpand={() => true}
                hasExternalFilters={hasFilters}
                headerActions={(table) => (
                    <>
                        <DirectionSelect
                            onChange={setDirection}
                            value={direction}
                        />
                        <FilterSelect
                            label={t('vat')}
                            onValueChange={(v) => setTaxCode(v ?? ALL)}
                            options={taxCodeOptions.map((o) => ({
                                label: o.label,
                                value: o.code,
                            }))}
                            placeholder={t('allVatCodes')}
                            value={taxCode === ALL ? undefined : taxCode}
                        />
                        <DataTableFacetSelect
                            column={table.getColumn('counterpartName')}
                            label={t('counterpart')}
                            placeholder={t('allCounterparts')}
                        />
                        <DataTableFacetSelect
                            column={table.getColumn('sourceCurrency')}
                            label={t('currency')}
                            placeholder={t('allCurrencies')}
                        />
                        <FilterDateRange
                            align="end"
                            label={t('dateFilter')}
                            onChange={setDateRange}
                            placeholder={t('anyDate')}
                            value={dateRange}
                        />
                    </>
                )}
                initialColumnVisibility={{
                    sourceCurrency: false,
                    txnId: false,
                }}
                onResetFilters={reset}
                renderExpanded={(row) => (
                    <BookingDetail
                        booking={row.original}
                        lock={bookingLocks[row.original.txnId]}
                    />
                )}
                rowId={(r) => r.txnId}
            />
            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setEditing(null);
                }}
                open={editing !== null}
            >
                {editing && (
                    <BookingEditDialog
                        booking={editing}
                        credentialId={credentialId}
                        ledgerOptions={ledgerOptions}
                        onClose={() => setEditing(null)}
                        onSave={(patch) => onEdit(editing.txnId, patch)}
                        rules={rules}
                        taxCodeOptions={taxCodeOptions}
                    />
                )}
            </Dialog>
        </BookingLedgerContext>
    );
}

export function MatchAuditTable({ result }: { result: ConversionResult }) {
    const { format, t } = useText('accounting.bookings.audit');
    const directionLabel = useDirectionLabel();
    const [direction, setDirection] = useState<DirectionFilter>(ALL);

    const rows = useMemo(
        () =>
            direction === ALL
                ? result.matches
                : result.matches.filter((m) => m.direction === direction),
        [result.matches, direction],
    );

    const columns = useMemo<DataTableColumn<MatchAudit>[]>(
        () => [
            labelledColumn<MatchAudit>({
                cell: ({ row }) => (
                    <DirectionBadge direction={row.original.direction} />
                ),
                codeOf: (row) => row.direction,
                collator: format.collator,
                header: t('directionColumn'),
                id: 'direction',
                labelOf: directionLabel,
            }),
            {
                accessorKey: 'rawName',
                cell: ({ row }) => (
                    <span className="tabular-nums">{row.original.rawName}</span>
                ),
                header: t('rawName'),
                meta: { isRowHeader: true },
            },
            {
                accessorKey: 'matchedDisplay',
                cell: ({ row }) => <span>{row.original.matchedDisplay}</span>,
                filterFn: DataTableFilterFunction.Equals,
                header: t('matchedAs'),
            },
            {
                accessorKey: 'count',
                cell: ({ row }) => (
                    <span className="tabular-nums">{row.original.count}</span>
                ),
                header: t('transactions'),
                meta: { align: DataTableAlign.End },
            },
            {
                accessorKey: 'totalEur',
                cell: ({ row }) => (
                    <span className="tabular-nums">
                        {format.signedAmount(
                            directedAmount(
                                row.original.direction,
                                row.original.totalEur,
                            ),
                            'EUR',
                        )}
                    </span>
                ),
                header: t('total'),
                meta: { align: DataTableAlign.End },
            },
        ],
        [directionLabel, format, t],
    );

    return result.matches.length === 0 ? (
        <EmptyState
            description={t('emptyDescription')}
            title={t('emptyTitle')}
        />
    ) : (
        <DataTable
            columns={columns}
            data={rows}
            emptyState={
                <EmptyState
                    description={t('noMatches')}
                    title={t('noMatchesTitle')}
                />
            }
            filterPlaceholder={t('filter')}
            hasExternalFilters={direction !== ALL}
            headerActions={(table) => (
                <>
                    <DirectionSelect
                        onChange={setDirection}
                        value={direction}
                    />
                    <DataTableFacetSelect
                        column={table.getColumn('matchedDisplay')}
                        label={t('matchedLedger')}
                        placeholder={t('allLedgers')}
                    />
                </>
            )}
            onResetFilters={() => setDirection(ALL)}
            rowId={(r) => `${r.direction}|${r.matchedDisplay}|${r.rawName}`}
        />
    );
}

export function PerCounterpartTable({ result }: { result: ConversionResult }) {
    const { format, t } = useText('accounting.bookings.counterparts');
    const directionLabel = useDirectionLabel();
    const [direction, setDirection] = useState<DirectionFilter>(ALL);
    const allRows = useMemo<PerCounterpartRow[]>(() => {
        const map = new Map<string, PerCounterpartRow>();
        for (const b of result.bookings) {
            const key = `${b.direction}|${b.counterpartName}`;
            const existing = map.get(key);
            if (existing) {
                existing.total += b.amountEur;
                existing.count += 1;
            } else {
                map.set(key, {
                    count: 1,
                    direction: b.direction,
                    name: b.counterpartName,
                    total: b.amountEur,
                });
            }
        }
        return map
            .values()
            .toArray()
            .toSorted((a, b) => {
                if (a.direction !== b.direction)
                    return a.direction < b.direction ? -1 : 1;
                return a.name.localeCompare(b.name);
            });
    }, [result]);
    const rows = useMemo(
        () =>
            direction === ALL
                ? allRows
                : allRows.filter((r) => r.direction === direction),
        [allRows, direction],
    );

    const columns = useMemo<DataTableColumn<PerCounterpartRow>[]>(
        () => [
            labelledColumn<PerCounterpartRow>({
                cell: ({ row }) => (
                    <DirectionBadge direction={row.original.direction} />
                ),
                codeOf: (row) => row.direction,
                collator: format.collator,
                header: t('directionColumn'),
                id: 'direction',
                labelOf: directionLabel,
            }),
            {
                accessorKey: 'name',
                header: t('counterpart'),
                meta: { isRowHeader: true },
            },
            {
                accessorKey: 'count',
                cell: ({ row }) => (
                    <span className="tabular-nums">{row.original.count}</span>
                ),
                header: t('transactions'),
                meta: { align: DataTableAlign.End },
            },
            {
                accessorKey: 'total',
                cell: ({ row }) => (
                    <span className="tabular-nums">
                        {format.euros(row.original.total)}
                    </span>
                ),
                header: t('total'),
                meta: { align: DataTableAlign.End },
            },
        ],
        [directionLabel, format, t],
    );

    return allRows.length === 0 ? (
        <EmptyState
            description={t('emptyDescription')}
            title={t('emptyTitle')}
        />
    ) : (
        <DataTable
            columns={columns}
            data={rows}
            emptyState={
                <EmptyState
                    description={t('noMatches')}
                    title={t('noMatchesTitle')}
                />
            }
            filterPlaceholder={t('filter')}
            hasExternalFilters={direction !== ALL}
            headerActions={
                <DirectionSelect onChange={setDirection} value={direction} />
            }
            onResetFilters={() => setDirection(ALL)}
            rowId={(r) => `${r.direction}|${r.name}`}
        />
    );
}

export function TotalPanel({ result }: { result: ConversionResult }) {
    const { format, t } = useText('accounting.bookings.totals');
    const totals = useMemo(() => {
        let inEur = 0;
        let outEur = 0;
        for (const b of result.bookings) {
            if (b.direction === 'IN') inEur += b.amountEur;
            else outEur += b.amountEur;
        }
        const unknownCount = result.unknowns.reduce((s, u) => s + u.count, 0);
        return {
            bookings: result.bookings.length,
            inEur,
            outEur,
            skipped: result.skippedCurrency,
            unknownCount,
            unknownNames: result.unknowns.length,
        };
    }, [result]);

    return (
        <StatStrip
            items={[
                {
                    id: 'bookings',
                    label: t('bookings'),
                    value: totals.bookings.toString(),
                },
                {
                    id: 'in',
                    label: t('in'),
                    value: format.euros(totals.inEur),
                },
                {
                    id: 'out',
                    label: t('out'),
                    value: format.euros(totals.outEur),
                },
                {
                    id: 'unknown',
                    label: t('unknown'),
                    value: t('unknownValue', {
                        names: String(totals.unknownNames),
                        transactions: String(totals.unknownCount),
                    }),
                },
                {
                    id: 'skipped',
                    label: t('skippedCurrency'),
                    value: totals.skipped.toString(),
                },
            ]}
        />
    );
}

export function UnknownsTable({
    credentialId,
    ledgerOptions,
    result,
}: {
    credentialId?: string;
    ledgerOptions?: LedgerReference[];
    result: ConversionResult;
}) {
    const { format, t } = useText('accounting.bookings.unknowns');
    const directionLabel = useDirectionLabel();
    const [direction, setDirection] = useState<DirectionFilter>(ALL);
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const [ruleDialog, setRuleDialog] = useState<null | RuleFormDialogPrefill>(
        null,
    );

    const rows = useMemo(
        () =>
            result.unknowns.filter((u) => {
                return (
                    (direction === ALL || u.direction === direction) &&
                    isIsoDateInRange(u.firstSeen, dateRange)
                );
            }),
        [result.unknowns, direction, dateRange],
    );

    const hasFilters = direction !== ALL || Boolean(dateRange?.from);
    const reset = () => {
        setDirection(ALL);
        setDateRange(undefined);
    };

    const canCreateRule = !!credentialId && !!ledgerOptions;

    const columns = useMemo<DataTableColumn<UnknownMerchant>[]>(
        () => [
            labelledColumn<UnknownMerchant>({
                cell: ({ row }) => (
                    <DirectionBadge direction={row.original.direction} />
                ),
                codeOf: (row) => row.direction,
                collator: format.collator,
                header: t('directionColumn'),
                id: 'direction',
                labelOf: directionLabel,
            }),
            {
                accessorKey: 'rawName',
                cell: ({ row }) => (
                    <span className="tabular-nums">{row.original.rawName}</span>
                ),
                header: t('rawName'),
                meta: { isRowHeader: true },
            },
            {
                accessorKey: 'count',
                cell: ({ row }) => (
                    <span className="tabular-nums">{row.original.count}</span>
                ),
                header: t('transactions'),
                meta: { align: DataTableAlign.End },
            },
            {
                accessorKey: 'firstSeen',
                cell: ({ row }) => (
                    <span className="text-muted-foreground tabular-nums">
                        {format.date(row.original.firstSeen)}
                    </span>
                ),
                header: t('firstSeen'),
            },
            {
                accessorKey: 'lastSeen',
                cell: ({ row }) => (
                    <span className="text-muted-foreground tabular-nums">
                        {format.date(row.original.lastSeen)}
                    </span>
                ),
                header: t('lastSeen'),
            },
            ...(canCreateRule
                ? [
                      {
                          cell: ({ row }) => (
                              <Button
                                  aria-label={t('createRuleFor', {
                                      name: row.original.rawName,
                                  })}
                                  onClick={() =>
                                      setRuleDialog({
                                          direction: row.original.direction,
                                          match: row.original.rawName,
                                      })
                                  }
                                  size="sm"
                                  type="button"
                                  variant="outline"
                              >
                                  {t('createRule')}
                              </Button>
                          ),
                          enableSorting: false,
                          header: '',
                          id: 'createRule',
                          meta: {
                              align: DataTableAlign.End,
                              label: t('createRule'),
                          },
                      } satisfies DataTableColumn<UnknownMerchant>,
                  ]
                : []),
        ],
        [canCreateRule, directionLabel, format, t],
    );

    return result.unknowns.length === 0 ? (
        <EmptyState
            description={t('emptyDescription')}
            title={t('emptyTitle')}
        />
    ) : (
        <>
            <DataTable
                columns={columns}
                data={rows}
                emptyState={
                    <EmptyState
                        description={t('noMatches')}
                        title={t('noMatchesTitle')}
                    />
                }
                filterPlaceholder={t('filter')}
                hasExternalFilters={hasFilters}
                headerActions={
                    <>
                        <DirectionSelect
                            onChange={setDirection}
                            value={direction}
                        />
                        <FilterDateRange
                            align="end"
                            label={t('dateFilter')}
                            onChange={setDateRange}
                            placeholder={t('anyDate')}
                            value={dateRange}
                        />
                    </>
                }
                onResetFilters={reset}
                rowId={(r) => `${r.direction}|${r.rawName}`}
            />
            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setRuleDialog(null);
                }}
                open={ruleDialog !== null}
            >
                {ruleDialog !== null && credentialId && ledgerOptions && (
                    <RuleFormDialog
                        credentialId={credentialId}
                        ledgerOptions={ledgerOptions}
                        mode={ruleDialog}
                        onClose={() => setRuleDialog(null)}
                    />
                )}
            </Dialog>
        </>
    );
}

function BookingDetail({
    booking,
    lock,
}: {
    readonly booking: Booking;
    readonly lock: string | undefined;
}) {
    const t = useTranslations('accounting.bookings.table');
    const translateError = useErrorText();
    return (
        <DetailList
            className="bg-surface-sunken px-4 py-3 text-xs"
            items={[
                {
                    id: 'conversion',
                    label: t('conversion'),
                    value: <ConversionNotes notes={booking.notes} />,
                },
                {
                    id: 'reference',
                    label: t('reference'),
                    value: (
                        <span className="text-muted-foreground tabular-nums">
                            {booking.txnId}
                        </span>
                    ),
                },
                ...(lock === undefined
                    ? []
                    : [
                          {
                              id: 'lock',
                              label: t('editing'),
                              value: translateError(lock),
                          },
                      ]),
            ]}
            label={t('detailsOf', { counterpart: booking.counterpartName })}
        />
    );
}

function BookingEditDialog({
    booking,
    credentialId,
    ledgerOptions,
    onClose,
    onSave,
    rules,
    taxCodeOptions,
}: {
    booking: Booking;
    credentialId: string;
    ledgerOptions: LedgerReference[];
    onClose: () => void;
    onSave: (patch: Partial<Booking>) => void;
    rules: RuleView[];
    taxCodeOptions: TaxCodeOption[];
}) {
    const { format, t } = useText('accounting.bookings.edit');
    const directionOptions = useDirectionOptions();
    const submitLabels = useDialogSubmitLabels(DialogMode.Edit);
    const purchaseRule = useMemo(
        () =>
            rules.find(
                (r) =>
                    r.direction === 'OUT' &&
                    r.display === booking.counterpartName,
            ) ?? null,
        [rules, booking.counterpartName],
    );
    const payoutRule = useMemo(
        () =>
            rules.find(
                (r) =>
                    r.direction === 'IN' &&
                    r.display === booking.counterpartName,
            ) ?? null,
        [rules, booking.counterpartName],
    );

    const form = useForm<BookingEditValues>({
        defaultValues: {
            counterpartLedger: booking.counterpartLedger,
            counterpartName: booking.counterpartName,
            direction: booking.direction,
            isRefund: booking.isRefund === true,
            taxCode: booking.taxCode,
        },
    });
    const direction = useWatch({ control: form.control, name: 'direction' });
    const fieldId = useId();
    const ledgerId = useId();
    const directionId = `${fieldId}-direction`;
    const refundId = `${fieldId}-refund`;
    const counterpartId = `${fieldId}-counterpart`;
    const taxCodeId = `${fieldId}-tax-code`;

    const toggleRefund = (isChecked: boolean) => {
        form.setValue('isRefund', isChecked, { shouldDirty: true });
        if (isChecked && purchaseRule) {
            form.setValue('counterpartLedger', purchaseRule.ledger, {
                shouldDirty: true,
            });
            form.setValue('taxCode', purchaseRule.taxCode, {
                shouldDirty: true,
            });
        } else if (!isChecked) {
            form.setValue(
                'counterpartLedger',
                payoutRule?.ledger ?? booking.counterpartLedger,
                { shouldDirty: true },
            );
            form.setValue('taxCode', payoutRule?.taxCode ?? booking.taxCode, {
                shouldDirty: true,
            });
        }
    };

    const save = (values: BookingEditValues) => {
        onSave({
            counterpartLedger: values.counterpartLedger,
            counterpartName: values.counterpartName,
            direction: values.direction,
            isRefund: values.isRefund,
            taxCode: values.taxCode,
        });
        onClose();
    };

    return (
        <FormDialog
            description={`${format.date(booking.date)} · ${format.euros(booking.amountEur)} · ${booking.txnId}`}
            form={form}
            onCancel={onClose}
            onSubmit={save}
            pending={false}
            title={t('title')}
            {...submitLabels}
        >
            <LedgerLoadNotice credentialId={credentialId} />
            <TaxCodeLoadNotice credentialId={credentialId} />
            <Controller
                control={form.control}
                name="direction"
                render={({ field }) => (
                    <Field>
                        <FieldLabel htmlFor={directionId}>
                            {t('direction')}
                        </FieldLabel>
                        <Select
                            onValueChange={(v) =>
                                field.onChange(
                                    directionOptions.find((o) => o.value === v)
                                        ?.value ?? field.value,
                                )
                            }
                            value={field.value}
                        >
                            <SelectTrigger id={directionId}>
                                <SelectValue>
                                    {
                                        directionOptions.find(
                                            (o) => o.value === field.value,
                                        )?.label
                                    }
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {directionOptions.map((o) => (
                                    <SelectItem key={o.value} value={o.value}>
                                        {o.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                )}
            />
            {direction === 'IN' && (
                <Controller
                    control={form.control}
                    name="isRefund"
                    render={({ field }) => (
                        <SwitchCard
                            checked={field.value}
                            description={
                                purchaseRule
                                    ? t('reversePurchase', {
                                          ledger: purchaseRule.ledger.label,
                                      })
                                    : t('noPurchaseRule')
                            }
                            disabled={!purchaseRule}
                            id={refundId}
                            label={t('refund')}
                            onCheckedChange={toggleRefund}
                        />
                    )}
                />
            )}
            <Controller
                control={form.control}
                name="counterpartName"
                render={({ field }) => (
                    <Field>
                        <FieldLabel htmlFor={counterpartId}>
                            {t('counterpart')}
                        </FieldLabel>
                        <Input
                            id={counterpartId}
                            onChange={field.onChange}
                            ref={field.ref}
                            value={field.value}
                        />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="counterpartLedger"
                render={({ field }) => (
                    <Field>
                        <FieldLabel htmlFor={ledgerId}>
                            {t('ledger')}
                        </FieldLabel>
                        <LedgerCombobox
                            id={ledgerId}
                            onChange={field.onChange}
                            options={ledgerOptions}
                            value={field.value}
                        />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="taxCode"
                render={({ field }) => (
                    <Field>
                        <FieldLabel htmlFor={taxCodeId}>{t('vat')}</FieldLabel>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger id={taxCodeId}>
                                <SelectValue>
                                    {
                                        taxCodeOptions.find(
                                            (o) => o.code === field.value,
                                        )?.label
                                    }
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {taxCodeOptions.map((o) => (
                                    <SelectItem key={o.code} value={o.code}>
                                        {o.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                )}
            />
        </FormDialog>
    );
}

function BookingLedgerCell({
    booking,
    isLocked,
}: {
    readonly booking: Booking;
    readonly isLocked: boolean;
}) {
    const t = useTranslations('accounting.bookings.table');
    const { onEdit, options } = use(BookingLedgerContext);
    if (isLocked) return <span>{booking.counterpartLedger.label}</span>;
    return options.length === 0 ? (
        <span className="-ml-2.5 flex min-h-8 w-56 items-center border border-transparent px-2.5 py-1 whitespace-normal">
            <span className="min-w-0 pr-6 wrap-anywhere">
                {booking.counterpartLedger.label}
            </span>
        </span>
    ) : (
        <LedgerCombobox
            className="-ml-2.5 min-h-8 w-56 border-transparent bg-transparent px-2.5 py-1 shadow-none hover:border-line-hover dark:border-transparent dark:bg-transparent dark:hover:border-line-hover"
            label={t('ledgerOf', { counterpart: booking.counterpartName })}
            onChange={(counterpartLedger) =>
                onEdit(booking.txnId, { counterpartLedger })
            }
            options={options}
            value={booking.counterpartLedger}
        />
    );
}

function BookingLock({ reason }: { readonly reason: string | undefined }) {
    const translateError = useErrorText();
    if (reason === undefined) return null;
    const text = translateError(reason);
    return (
        <Tooltip>
            <TooltipTrigger
                aria-label={text}
                className="text-ink-muted"
                type="button"
            >
                <Lock aria-hidden className="size-3" />
            </TooltipTrigger>
            <TooltipContent className="max-w-64">{text}</TooltipContent>
        </Tooltip>
    );
}

function DirectionSelect({
    onChange,
    value,
}: {
    onChange: (v: DirectionFilter) => void;
    value: DirectionFilter;
}) {
    const t = useTranslations('accounting.bookings.direction');
    const options = useDirectionOptions();
    return (
        <FilterSelect
            label={t('label')}
            onValueChange={(v) => onChange((v ?? ALL) as DirectionFilter)}
            options={options}
            placeholder={t('all')}
            value={value === ALL ? undefined : value}
        />
    );
}

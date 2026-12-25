'use client';

import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { createContext, use, useMemo, useState } from 'react';
import { type DateRange } from 'react-day-picker';

import type { Booking, LedgerReference } from '~/lib/accounting/core/types';

import {
    LedgerLoadNotice,
    TaxCodeLoadNotice,
} from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingLoadNotices';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { DetailList } from '~/components/DetailList';
import { useIsPagePending } from '~/components/PendingPage';
import { editRowAction, rowActionsColumn } from '~/components/RowActionsMenu';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    dataTableExpanderColumn,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { sentenceOf } from '~/lib/i18n/sentenceOf';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { isIsoDateInRange } from '~/lib/localDate';

import { BookingEditDialog, type PurchaseRule } from './BookingEditDialog';
import { ConversionNotes } from './ConversionNotes';
import { directedAmount, useDirectionLabel } from './DirectionBadge';
import { DirectionFacet } from './DirectionFacet';
import { LedgerCombobox } from './LedgerCombobox';
import { labelledColumn } from './tableColumns';
import { type BookingPosting, BookingPostingState } from './useRunPosting';
import { useTaxCodes } from './useTaxCodes';

interface BookingLedgerEditing {
    readonly onEdit: (txnId: string, patch: Partial<Booking>) => void;
    readonly options: LedgerReference[];
}

const BookingLedgerContext = createContext<BookingLedgerEditing>({
    onEdit: () => undefined,
    options: [],
});

const NO_LOCKS: Readonly<Record<string, string>> = {};

const NO_POSTINGS: ReadonlyMap<string, BookingPosting> = new Map();

const STATE_TONE: Readonly<Record<BookingPostingState, StatusBadgeTone>> = {
    [BookingPostingState.Failed]: StatusBadgeTone.Failed,
    [BookingPostingState.Open]: StatusBadgeTone.Quiet,
    [BookingPostingState.Posted]: StatusBadgeTone.Neutral,
    [BookingPostingState.Unconfirmed]: StatusBadgeTone.Attention,
    [BookingPostingState.Waiting]: StatusBadgeTone.Quiet,
};

export function BookingsTable({
    bookingLocks = NO_LOCKS,
    bookings,
    credentialId,
    ledgerOptions,
    onEdit,
    postings = NO_POSTINGS,
    rules,
}: {
    bookingLocks?: Readonly<Record<string, string>>;
    bookings: Booking[];
    credentialId: string;
    ledgerOptions: LedgerReference[];
    onEdit: (txnId: string, patch: Partial<Booking>) => void;
    postings?: ReadonlyMap<string, BookingPosting>;
    rules: PurchaseRule[];
}) {
    const { format, t } = useText('accounting.bookings.table');
    const stateText = useTranslations('accounting.bookings.postingState');
    const directionLabel = useDirectionLabel();
    const { labelOf, options: taxCodeOptions } = useTaxCodes(credentialId);
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const [editing, setEditing] = useState<Booking | null>(null);
    const isPending = useIsPagePending();
    const hasSeveralCurrencies =
        new Set(bookings.map(({ sourceCurrency }) => sourceCurrency)).size > 1;
    const isEveryBookingLocked =
        !isPending &&
        bookings.every(({ txnId }) => bookingLocks[txnId] !== undefined);

    const stateOf = useMemo(
        () => (txnId: string) =>
            postings.get(txnId)?.state ?? BookingPostingState.Open,
        [postings],
    );

    const rows = useMemo(() => {
        const shown = bookings.filter(({ date }) =>
            isIsoDateInRange(date, dateRange),
        );
        const isFailed = ({ txnId }: Booking) =>
            stateOf(txnId) === BookingPostingState.Failed;
        return [
            ...shown.filter((booking) => isFailed(booking)),
            ...shown.filter((booking) => !isFailed(booking)),
        ];
    }, [bookings, dateRange, stateOf]);

    const columns = useMemo<DataTableColumn<Booking>[]>(
        () => [
            dataTableExpanderColumn<Booking>(),
            {
                accessorKey: 'counterpartName',
                cell: ({ row }) => (
                    <LockedName
                        name={row.original.counterpartName}
                        reason={bookingLocks[row.original.txnId]}
                    />
                ),
                header: t('counterpart'),
                meta: { isRowHeader: true },
            },
            {
                accessorFn: ({ amountEur, direction }) =>
                    directedAmount(direction, amountEur),
                cell: ({ row }) =>
                    format.signedAmount(
                        directedAmount(
                            row.original.direction,
                            row.original.amountEur,
                        ),
                        'EUR',
                    ),
                header: t('amount'),
                id: 'amountEur',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorKey: 'date',
                cell: ({ row }) => format.date(row.original.date),
                header: t('date'),
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Date,
                },
            },
            {
                accessorFn: ({ txnId }) => stateText(stateOf(txnId)),
                cell: ({ row }) => {
                    const state = stateOf(row.original.txnId);
                    return (
                        <StatusBadge tone={STATE_TONE[state]}>
                            {stateText(state)}
                        </StatusBadge>
                    );
                },
                header: t('status'),
                id: 'postingState',
                meta: { cardPriority: DataTableCardPriority.Main },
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
                meta: { isLongText: false },
            },
            labelledColumn<Booking>({
                cell: ({ row }) => labelOf(row.original.taxCode),
                codeOf: (row) => row.taxCode,
                collator: format.collator,
                header: t('vat'),
                id: 'taxCode',
                labelOf,
            }),
            labelledColumn<Booking>({
                cell: ({ row }) => directionLabel(row.original.direction),
                codeOf: (row) => row.direction,
                collator: format.collator,
                header: t('directionColumn'),
                id: 'direction',
                labelOf: directionLabel,
            }),
            {
                accessorKey: 'sourceCurrency',
                filterFn: DataTableFilterFunction.Equals,
                header: t('currency'),
            },
            {
                accessorKey: 'txnId',
                header: t('reference'),
            },
            ...(isEveryBookingLocked
                ? []
                : [
                      rowActionsColumn<Booking>({
                          actionsOf: (booking) =>
                              bookingLocks[booking.txnId] === undefined
                                  ? [editRowAction(() => setEditing(booking))]
                                  : [],
                          labelOf: (booking) =>
                              t('row', {
                                  counterpart: booking.counterpartName,
                                  date: format.date(booking.date),
                              }),
                      }),
                  ]),
        ],
        [
            bookingLocks,
            directionLabel,
            format,
            isEveryBookingLocked,
            labelOf,
            stateOf,
            stateText,
            t,
        ],
    );

    return (
        <BookingLedgerContext value={{ onEdit, options: ledgerOptions }}>
            <LedgerLoadNotice credentialId={credentialId} />
            <TaxCodeLoadNotice credentialId={credentialId} />
            <DataTable
                columns={columns}
                data={rows}
                emptyState={
                    <EmptyState
                        size={EmptyStateSize.Compact}
                        title={t('noMatches')}
                    />
                }
                filterPlaceholder={t('filter')}
                getRowCanExpand={() => true}
                hasExternalFilters={dateRange?.from !== undefined}
                headerActions={(table) => (
                    <>
                        <DirectionFacet column={table.getColumn('direction')} />
                        <DataTableFacetSelect
                            column={table.getColumn('taxCode')}
                            format={labelOf}
                            label={t('vat')}
                            placeholder={t('allVatCodes')}
                        />
                        <FilterDateRange
                            label={t('dateFilter')}
                            onChange={setDateRange}
                            placeholder={t('anyDate')}
                            value={dateRange}
                        />
                        {hasSeveralCurrencies && (
                            <DataTableFacetSelect
                                column={table.getColumn('sourceCurrency')}
                                label={t('currency')}
                                placeholder={t('allCurrencies')}
                            />
                        )}
                    </>
                )}
                initialColumnVisibility={{
                    direction: false,
                    sourceCurrency: false,
                    txnId: false,
                }}
                onResetFilters={() => setDateRange(undefined)}
                renderExpanded={(row) => (
                    <BookingDetail
                        booking={row.original}
                        lock={bookingLocks[row.original.txnId]}
                        posting={postings.get(row.original.txnId)}
                    />
                )}
                rowId={(r) => r.txnId}
                rowNote={({ txnId }) => {
                    const reason = postings.get(txnId)?.reason;
                    return reason === undefined ? null : (
                        <FailureNote reason={reason} />
                    );
                }}
                totalRows={bookings.length}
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

function BookingDetail({
    booking,
    lock,
    posting,
}: {
    readonly booking: Booking;
    readonly lock: string | undefined;
    readonly posting: BookingPosting | undefined;
}) {
    const t = useTranslations('accounting.bookings.table');
    const translateError = useErrorText();
    return (
        <div className="flex flex-col gap-2 py-3 text-sm whitespace-normal md:pl-9">
            <DetailList
                className="gap-y-2 md:grid-cols-[max-content_minmax(0,1fr)]"
                items={[
                    ...(booking.notes.length === 0
                        ? []
                        : [
                              {
                                  id: 'conversion',
                                  label: t('conversion'),
                                  value: (
                                      <ConversionNotes notes={booking.notes} />
                                  ),
                              },
                          ]),
                    ...(posting?.externalId === undefined
                        ? []
                        : [
                              {
                                  id: 'externalId',
                                  label: t('externalId'),
                                  value: posting.externalId,
                              },
                          ]),
                    {
                        id: 'reference',
                        label: t('reference'),
                        value: booking.txnId,
                    },
                ]}
                label={t('detailsOf', {
                    counterpart: booking.counterpartName,
                })}
            />
            {lock !== undefined && (
                <p className="m-0 text-ink-muted">{translateError(lock)}</p>
            )}
        </div>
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
    return isLocked || options.length === 0 ? (
        <span>{booking.counterpartLedger.label}</span>
    ) : (
        <LedgerCombobox
            className="-mx-3.25 my-[-5px] min-h-8 w-[calc(100%+1.625rem)] border-transparent bg-transparent py-1 text-sm shadow-none hover:border-line-hover md:min-h-8 dark:border-transparent dark:bg-transparent dark:hover:border-line-hover table-cards:mr-0 table-cards:w-auto table-cards:text-right table-cards:has-[>svg]:pr-0"
            label={t('ledgerOf', { counterpart: booking.counterpartName })}
            note={t('savedAtOnce')}
            onChange={(counterpartLedger) =>
                onEdit(booking.txnId, { counterpartLedger })
            }
            options={options}
            value={booking.counterpartLedger}
        />
    );
}

function FailureNote({ reason }: { readonly reason: string }) {
    const translateError = useErrorText();
    return (
        <p className="m-0 text-sm text-pretty text-ink-muted">
            {sentenceOf(translateError(reason))}
        </p>
    );
}

function LockedName({
    name,
    reason,
}: {
    readonly name: string;
    readonly reason: string | undefined;
}) {
    const translateError = useErrorText();
    if (reason === undefined)
        return <span className="font-medium">{name}</span>;
    const text = translateError(reason);
    const words = name.split(' ');
    return (
        <span className="font-medium">
            {words.slice(0, -1).map((word) => `${word} `)}
            <span className="whitespace-nowrap">
                {words.at(-1)}
                <Tooltip>
                    <TooltipTrigger
                        aria-label={text}
                        className="relative ml-1.5 inline-flex align-[-0.1em] text-ink-muted before:absolute before:-inset-2.5"
                        type="button"
                    >
                        <Lock aria-hidden className="size-3" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-64">{text}</TooltipContent>
                </Tooltip>
            </span>
        </span>
    );
}

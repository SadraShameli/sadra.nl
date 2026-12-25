'use client';

import { useMemo, useState } from 'react';
import { type DateRange } from 'react-day-picker';

import type {
    BookingDirection,
    ConversionResult,
    LedgerReference,
    MatchAudit,
    UnknownMerchant,
} from '~/lib/accounting/core/types';

import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import { Eur } from '~/lib/accounting/core/money';
import { useText } from '~/lib/i18n/useText';
import { isIsoDateInRange } from '~/lib/localDate';

import { directedAmount, useDirectionLabel } from './DirectionBadge';
import { DirectionFacet } from './DirectionFacet';
import { RuleFormDialog, type RuleFormDialogPrefill } from './RuleFormDialog';
import { labelledColumn } from './tableColumns';

interface PerCounterpartRow {
    count: number;
    direction: BookingDirection;
    name: string;
    total: number;
}

export function MatchAuditTable({ result }: { result: ConversionResult }) {
    const { format, t } = useText('accounting.bookings.audit');
    const directionLabel = useDirectionLabel();

    const columns = useMemo<DataTableColumn<MatchAudit>[]>(
        () => [
            {
                accessorKey: 'rawName',
                header: t('rawName'),
                meta: { isRowHeader: true },
            },
            labelledColumn<MatchAudit>({
                cell: ({ row }) => directionLabel(row.original.direction),
                codeOf: (row) => row.direction,
                collator: format.collator,
                header: t('directionColumn'),
                id: 'direction',
                labelOf: directionLabel,
            }),
            {
                accessorKey: 'matchedDisplay',
                filterFn: DataTableFilterFunction.Equals,
                header: t('matchedAs'),
            },
            {
                accessorKey: 'count',
                header: t('transactions'),
                meta: { kind: DataTableColumnKind.Number },
            },
            {
                accessorKey: 'totalEur',
                cell: ({ row }) =>
                    format.signedAmount(
                        directedAmount(
                            row.original.direction,
                            row.original.totalEur,
                        ),
                        'EUR',
                    ),
                header: t('total'),
                meta: { kind: DataTableColumnKind.Number },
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
            data={result.matches}
            emptyState={
                <EmptyState
                    size={EmptyStateSize.Compact}
                    title={t('noMatches')}
                />
            }
            filterPlaceholder={t('filter')}
            headerActions={(table) => (
                <>
                    <DirectionFacet column={table.getColumn('direction')} />
                    <DataTableFacetSelect
                        column={table.getColumn('matchedDisplay')}
                        label={t('matchedLedger')}
                        placeholder={t('allLedgers')}
                    />
                </>
            )}
            rowId={(r) => `${r.direction}|${r.matchedDisplay}|${r.rawName}`}
        />
    );
}

export function PerCounterpartTable({ result }: { result: ConversionResult }) {
    const { format, t } = useText('accounting.bookings.counterparts');
    const directionLabel = useDirectionLabel();
    const rows = useMemo<PerCounterpartRow[]>(() => {
        const map = new Map<string, PerCounterpartRow>();
        for (const b of result.bookings) {
            const key = `${b.direction}|${b.counterpartName}`;
            const existing = map.get(key);
            if (existing) {
                existing.total = Eur.toNumber(
                    Eur.add(
                        Eur.fromNumber(existing.total),
                        Eur.fromNumber(b.amountEur),
                    ),
                );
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
    const columns = useMemo<DataTableColumn<PerCounterpartRow>[]>(
        () => [
            {
                accessorKey: 'name',
                header: t('counterpart'),
                meta: { isRowHeader: true },
            },
            labelledColumn<PerCounterpartRow>({
                cell: ({ row }) => directionLabel(row.original.direction),
                codeOf: (row) => row.direction,
                collator: format.collator,
                header: t('directionColumn'),
                id: 'direction',
                labelOf: directionLabel,
            }),
            {
                accessorKey: 'count',
                header: t('transactions'),
                meta: { kind: DataTableColumnKind.Number },
            },
            {
                accessorKey: 'total',
                cell: ({ row }) =>
                    format.signedAmount(
                        directedAmount(
                            row.original.direction,
                            row.original.total,
                        ),
                        'EUR',
                    ),
                header: t('total'),
                meta: { kind: DataTableColumnKind.Number },
            },
        ],
        [directionLabel, format, t],
    );

    return rows.length === 0 ? (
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
                    size={EmptyStateSize.Compact}
                    title={t('noMatches')}
                />
            }
            filterPlaceholder={t('filter')}
            headerActions={(table) => (
                <DirectionFacet column={table.getColumn('direction')} />
            )}
            rowId={(r) => `${r.direction}|${r.name}`}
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
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const [ruleDialog, setRuleDialog] = useState<null | RuleFormDialogPrefill>(
        null,
    );

    const rows = useMemo(
        () =>
            result.unknowns.filter(({ firstSeen }) =>
                isIsoDateInRange(firstSeen, dateRange),
            ),
        [result.unknowns, dateRange],
    );

    const canCreateRule = !!credentialId && !!ledgerOptions;

    const columns = useMemo<DataTableColumn<UnknownMerchant>[]>(
        () => [
            {
                accessorKey: 'rawName',
                header: t('rawName'),
                meta: { isRowHeader: true },
            },
            labelledColumn<UnknownMerchant>({
                cell: ({ row }) => directionLabel(row.original.direction),
                codeOf: (row) => row.direction,
                collator: format.collator,
                header: t('directionColumn'),
                id: 'direction',
                labelOf: directionLabel,
            }),
            {
                accessorKey: 'count',
                header: t('transactions'),
                meta: { kind: DataTableColumnKind.Number },
            },
            {
                accessorKey: 'firstSeen',
                cell: ({ row }) => format.date(row.original.firstSeen),
                header: t('firstSeen'),
                meta: { kind: DataTableColumnKind.Date },
            },
            {
                accessorKey: 'lastSeen',
                cell: ({ row }) => format.date(row.original.lastSeen),
                header: t('lastSeen'),
                meta: { kind: DataTableColumnKind.Date },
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
                              isHeaderHidden: true,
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
                        size={EmptyStateSize.Compact}
                        title={t('noMatches')}
                    />
                }
                filterPlaceholder={t('filter')}
                hasExternalFilters={dateRange?.from !== undefined}
                headerActions={(table) => (
                    <>
                        <DirectionFacet column={table.getColumn('direction')} />
                        <FilterDateRange
                            label={t('dateFilter')}
                            onChange={setDateRange}
                            placeholder={t('anyDate')}
                            value={dateRange}
                        />
                    </>
                )}
                onResetFilters={() => setDateRange(undefined)}
                rowId={(r) => `${r.direction}|${r.rawName}`}
                totalRows={result.unknowns.length}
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

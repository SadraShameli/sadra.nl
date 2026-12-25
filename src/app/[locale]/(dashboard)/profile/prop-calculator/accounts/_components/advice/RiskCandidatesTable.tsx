import { uncertainCurrencyText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/valueCardsModel';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { EstimateText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EstimateText';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { MissingValue } from '~/components/MissingValue';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import {
    type RiskCandidateRowView,
    type RiskCandidatesView,
} from './adviceValueModel';
import { LiveTransferNotesList } from './LiveTransferNotesList';

enum RiskCandidateColumn {
    Continuation = 'continuation',
    Contracts = 'contracts',
    CreditFree = 'credit-free',
    NetOfDurationCharge = 'net-of-duration-charge',
    Risk = 'risk',
}

const PENDING_CANDIDATES = 4;

export function PendingRiskCandidates() {
    const text = useText('propAccountDetail');
    return (
        <DataTable
            columns={riskCandidateColumns(text, { hasContracts: false })}
            data={[]}
            isLoading
            kind={DataTableKind.Comparison}
            skeletonRows={PENDING_CANDIDATES}
        />
    );
}

export function RiskCandidatesTable({
    view,
}: {
    readonly view: RiskCandidatesView;
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    return (
        <>
            <DataTable
                columns={riskCandidateColumns(text, {
                    hasContracts: view.rows.some(
                        (row) => row.contracts !== null,
                    ),
                })}
                data={[...view.rows]}
                initialSorting={[
                    {
                        desc: true,
                        id: view.isRanked
                            ? RiskCandidateColumn.NetOfDurationCharge
                            : RiskCandidateColumn.Risk,
                    },
                ]}
                kind={DataTableKind.Comparison}
                rowId={(row) => String(row.rank)}
            />
            {(view.sizingNote ?? view.creditNote) !== null && (
                <p className="text-sm text-muted-foreground">
                    {view.sizingNote ?? view.creditNote}
                </p>
            )}
            <LiveTransferNotesList
                label={t('advicePanel.candidates.hazardLabel')}
                notes={view.liveTransferNotes}
            />
        </>
    );
}

function riskCandidateColumns(
    text: AccountDetailText,
    { hasContracts }: { readonly hasContracts: boolean },
): DataTableColumn<RiskCandidateRowView>[] {
    const { format, t } = text;
    return [
        {
            accessorFn: (row) => row.riskDollars,
            cell: ({ row: { original: row } }) => (
                <span className="inline-flex flex-wrap items-center gap-2">
                    {row.risk.text}
                    {row.isDocumented && (
                        <StatusBadge tone={StatusBadgeTone.Attention}>
                            {t('advicePanel.candidates.documentedRung')}
                        </StatusBadge>
                    )}
                    {row.rank === 1 && (
                        <StatusBadge>
                            {t('advicePanel.candidates.best')}
                        </StatusBadge>
                    )}
                </span>
            ),
            header: t('advicePanel.candidates.column.risk'),
            id: RiskCandidateColumn.Risk,
            meta: { isRowHeader: true },
        },
        ...(hasContracts
            ? [
                  {
                      accessorFn: (row) => row.contracts ?? undefined,
                      cell: ({ row: { original: row } }) =>
                          row.contractsText ?? <MissingValue />,
                      header: t('advicePanel.candidates.column.contracts'),
                      id: RiskCandidateColumn.Contracts,
                      meta: { kind: DataTableColumnKind.Number },
                  } satisfies DataTableColumn<RiskCandidateRowView>,
              ]
            : []),
        {
            accessorFn: (row) => row.netOfDurationCharge,
            cell: ({ row: { original: row } }) =>
                format.currency(row.netOfDurationCharge),
            header: t('advicePanel.candidates.column.netOfDurationCharge'),
            id: RiskCandidateColumn.NetOfDurationCharge,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            accessorFn: (row) => row.creditFreeNetOfDurationCharge,
            cell: ({ row: { original: row } }) =>
                format.currency(row.creditFreeNetOfDurationCharge),
            header: t('advicePanel.candidates.column.creditFree'),
            id: RiskCandidateColumn.CreditFree,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            accessorFn: (row) => row.continuation.value,
            cell: ({ row: { original: row } }) => (
                <EstimateText
                    text={uncertainCurrencyText(format, row.continuation)}
                />
            ),
            header: t('advicePanel.candidates.column.continuation'),
            id: RiskCandidateColumn.Continuation,
            meta: { kind: DataTableColumnKind.Number },
        },
    ];
}

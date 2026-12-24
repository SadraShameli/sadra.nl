import { uncertainCurrencyText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/valueCardsModel';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { SkeletonText } from '~/components/ui/skeleton';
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
    Note = 'note',
    Rank = 'rank',
    Risk = 'risk',
}

export function PendingRiskCandidates() {
    const text = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-2">
            <p className="text-sm">
                <SkeletonText className="w-full" />
            </p>
            <p className="text-sm text-muted-foreground">
                {text.t('advicePanel.candidates.documentedStays')}
            </p>
            <DataTable
                columns={riskCandidateColumns(text, true)}
                data={[]}
                isLoading
                kind={DataTableKind.Comparison}
            />
        </div>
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
        <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">
                {t('advicePanel.candidates.intro', {
                    basis: t('adviceValue.candidateBasis'),
                    label: view.label,
                })}
            </p>
            <p className="text-sm text-muted-foreground">
                {t('advicePanel.candidates.documentedStays')}
            </p>
            {view.creditNote !== null && (
                <p className="text-sm">{view.creditNote}</p>
            )}
            {view.sizingNote !== null && (
                <p className="text-sm text-muted-foreground">
                    {view.sizingNote}
                </p>
            )}
            <DataTable
                columns={riskCandidateColumns(text, view.isRanked)}
                data={[...view.rows]}
                initialSorting={
                    view.isRanked
                        ? [{ desc: false, id: RiskCandidateColumn.Rank }]
                        : undefined
                }
                kind={DataTableKind.Comparison}
                rowId={(row) => String(row.rank)}
            />
            <LiveTransferNotesList
                label={t('advicePanel.candidates.hazardLabel')}
                notes={view.liveTransferNotes}
            />
        </div>
    );
}

function riskCandidateColumns(
    text: AccountDetailText,
    isRanked: boolean,
): DataTableColumn<RiskCandidateRowView>[] {
    const { format, t } = text;
    const rank: DataTableColumn<RiskCandidateRowView>[] = isRanked
        ? [
              {
                  accessorFn: (row) => row.rank,
                  cell: ({ row: { original: row } }) => row.rank,
                  header: t('advicePanel.candidates.column.rank'),
                  id: RiskCandidateColumn.Rank,
              },
          ]
        : [];
    return [
        ...rank,
        {
            accessorFn: (row) => row.riskDollars,
            cell: ({ row: { original: row } }) => (
                <>
                    {row.risk.text}
                    <span className="sr-only"> ({row.risk.label})</span>
                </>
            ),
            header: t('advicePanel.candidates.column.risk'),
            id: RiskCandidateColumn.Risk,
            meta: { align: DataTableAlign.End, isRowHeader: true },
        },
        {
            accessorFn: (row) => row.contracts ?? undefined,
            cell: ({ row: { original: row } }) => row.contractsText ?? '',
            header: t('advicePanel.candidates.column.contracts'),
            id: RiskCandidateColumn.Contracts,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => row.continuation.value,
            cell: ({ row: { original: row } }) =>
                uncertainCurrencyText(format, row.continuation),
            header: t('advicePanel.candidates.column.continuation'),
            id: RiskCandidateColumn.Continuation,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => row.netOfDurationCharge,
            cell: ({ row: { original: row } }) =>
                format.wholeOrCentsCurrency(row.netOfDurationCharge),
            header: t('advicePanel.candidates.column.netOfDurationCharge'),
            id: RiskCandidateColumn.NetOfDurationCharge,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => row.creditFreeNetOfDurationCharge,
            cell: ({ row: { original: row } }) =>
                format.wholeOrCentsCurrency(row.creditFreeNetOfDurationCharge),
            header: t('advicePanel.candidates.column.creditFree'),
            id: RiskCandidateColumn.CreditFree,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) =>
                rowMarksOf(text, row, isRanked).join('; ') || undefined,
            cell: ({ row: { original: row } }) =>
                rowMarksOf(text, row, isRanked).join('; '),
            header: t('advicePanel.candidates.column.note'),
            id: RiskCandidateColumn.Note,
        },
    ];
}

function rowMarksOf(
    { t }: AccountDetailText,
    row: RiskCandidateRowView,
    isRanked: boolean,
): readonly string[] {
    return [
        ...(row.isDocumented
            ? [t('advicePanel.candidates.documentedRung')]
            : []),
        ...(!isRanked && row.isEngineOptimum
            ? [t('advicePanel.candidates.engineOptimum')]
            : []),
    ];
}

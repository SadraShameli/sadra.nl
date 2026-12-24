import { uncertainCurrencyText } from '~/app/[locale]/(dashboard)/prop-calculator/_components/value/valueCardsModel';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/AccountDetailText';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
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
    Note = 'note',
    Rank = 'rank',
    Risk = 'risk',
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
                isSortable={false}
                pageSize={null}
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
                  cell: ({ row: { original: row } }) => row.rank,
                  header: t('advicePanel.candidates.column.rank'),
                  id: RiskCandidateColumn.Rank,
              },
          ]
        : [];
    return [
        ...rank,
        {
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
            cell: ({ row: { original: row } }) => row.contractsText ?? '',
            header: t('advicePanel.candidates.column.contracts'),
            id: RiskCandidateColumn.Contracts,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: row } }) =>
                uncertainCurrencyText(format, row.continuation),
            header: t('advicePanel.candidates.column.continuation'),
            id: RiskCandidateColumn.Continuation,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: row } }) =>
                format.wholeOrCentsCurrency(row.netOfDurationCharge),
            header: t('advicePanel.candidates.column.netOfDurationCharge'),
            id: RiskCandidateColumn.NetOfDurationCharge,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: row } }) =>
                format.wholeOrCentsCurrency(row.creditFreeNetOfDurationCharge),
            header: t('advicePanel.candidates.column.creditFree'),
            id: RiskCandidateColumn.CreditFree,
            meta: { align: DataTableAlign.End },
        },
        {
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

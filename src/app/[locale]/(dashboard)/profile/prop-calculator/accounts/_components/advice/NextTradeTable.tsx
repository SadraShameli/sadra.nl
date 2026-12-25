import {
    signedCurrencyText,
    uncertainCurrencyText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/valueCardsModel';
import { withMargin } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/withMargin';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { EstimateText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EstimateText';
import { InfoNote } from '~/components/InfoNote';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

import {
    type EvSwingRowView,
    type OneStepTreeView,
    ValueSectionKind,
} from './adviceValueModel';
import { type ValueFigures } from './outlookFigures';

enum NextTradeColumn {
    Chance = 'chance',
    Loss = 'loss',
    Risk = 'risk',
    Trade = 'trade',
    Win = 'win',
}

const PENDING_TRADES = 2;

export function NextTradeTable({
    isLoading = false,
    swings,
    tree,
}: Pick<ValueFigures, 'swings' | 'tree'> & { readonly isLoading?: boolean }) {
    const text = useText('propAccountDetail');
    const { t } = text;
    if (!isLoading && swings.length === 0) {
        return <InfoNote>{t('advicePanel.values.noTrade')}</InfoNote>;
    }
    const rows = swings.flatMap((swing) =>
        swing.kind === ValueSectionKind.Ready ? [swing.row] : [],
    );
    return (
        <>
            {(isLoading || rows.length > 0) && (
                <DataTable
                    columns={nextTradeColumns(text)}
                    data={rows}
                    isLoading={isLoading}
                    kind={DataTableKind.Sequence}
                    skeletonRows={PENDING_TRADES}
                />
            )}
            {swings.map((swing) =>
                swing.kind === ValueSectionKind.Ready ? null : (
                    <InfoNote key={swing.index}>
                        {swing.kind === ValueSectionKind.Failed
                            ? t('advicePanel.swing.leftOut', {
                                  reason: swing.reason,
                                  trade: String(swing.index),
                              })
                            : t('advicePanel.swing.notModeled', {
                                  trade: String(swing.index),
                              })}
                    </InfoNote>
                ),
            )}
            {tree !== null && <TradeSummary rows={rows} tree={tree} />}
        </>
    );
}

function deltaText({ format, t }: AccountDetailText, delta: UncertainValue) {
    if (
        delta.standardError !== null &&
        Math.abs(delta.value) < delta.standardError
    ) {
        return t('advicePanel.swing.aboutSame');
    }
    const amount = signedCurrencyText(format, delta.value);
    return delta.standardError === null
        ? amount
        : withMargin(amount, format.currency(delta.standardError));
}

function nextTradeColumns(
    text: AccountDetailText,
): DataTableColumn<EvSwingRowView>[] {
    const { format, t } = text;
    return [
        {
            accessorFn: (row) => row.index,
            cell: ({ row: { original: row } }) =>
                t('advicePanel.swing.trade', { trade: String(row.index) }),
            header: t('advicePanel.swing.column.trade'),
            id: NextTradeColumn.Trade,
            meta: { isRowHeader: true },
        },
        {
            accessorFn: (row) => row.riskDollars,
            cell: ({ row: { original: row } }) => row.risk.text,
            header: t('advicePanel.swing.column.risk'),
            id: NextTradeColumn.Risk,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            accessorFn: (row) => row.winDelta.value,
            cell: ({ row: { original: row } }) => (
                <EstimateText text={deltaText(text, row.winDelta)} />
            ),
            header: t('advicePanel.swing.column.win'),
            id: NextTradeColumn.Win,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            accessorFn: (row) => row.lossDelta.value,
            cell: ({ row: { original: row } }) => (
                <EstimateText text={deltaText(text, row.lossDelta)} />
            ),
            header: t('advicePanel.swing.column.loss'),
            id: NextTradeColumn.Loss,
            meta: { kind: DataTableColumnKind.Number },
        },
        {
            accessorFn: (row) => row.winProbability,
            cell: ({ row: { original: row } }) =>
                format.percent(row.winProbability, 0),
            header: t('advicePanel.swing.column.chance'),
            id: NextTradeColumn.Chance,
            meta: { kind: DataTableColumnKind.Number },
        },
    ];
}

function TradeSummary({
    rows,
    tree,
}: {
    readonly rows: readonly EvSwingRowView[];
    readonly tree: OneStepTreeView;
}) {
    const { format, t } = useText('propAccountDetail');
    const lost = rows.find((row) => row.bust !== null);
    return (
        <div className="flex flex-col gap-1 text-sm">
            <p>
                {t('advicePanel.swing.average', {
                    average: uncertainCurrencyText(format, tree.continuation),
                    now: format.currency(tree.valueNow.value),
                })}
            </p>
            {lost?.bust != null && (
                <p>
                    {t('advicePanel.swing.bust', {
                        fee: format.currency(lost.bust.replacementFee, 2),
                        lag:
                            lost.bust.rebuyLagDays === 0
                                ? 'none'
                                : format.exact(lost.bust.rebuyLagDays),
                        trade: String(lost.index),
                    })}
                </p>
            )}
        </div>
    );
}

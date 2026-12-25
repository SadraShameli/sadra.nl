import { Sigma } from 'lucide-react';
import { memo } from 'react';

import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import {
    type FigureColumn,
    figureColumns,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';

import { ModelFailureNote, ModelStatusPanel } from './ModelStatusPanel';
import { type ExpectedNetCardModel, ExpectedNetStatus } from './overviewModel';
import { InfoLines, InfoStack, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

enum ExpectedNetCardColumn {
    ActiveFundedSlots = 'active-funded-slots',
    DocumentedPolicyCreditInclusive = 'documented-policy-credit-inclusive',
    DocumentedPolicyMonthlyNetCreditFree = 'documented-policy-monthly-net-credit-free',
    DocumentedRequest = 'documented-request',
    DocumentedTimesSlots = 'documented-times-slots',
    OptimumRequest = 'optimum-request',
    OptimumTimesSlots = 'optimum-times-slots',
    PayoutSizeOptimumCreditInclusive = 'payout-size-optimum-credit-inclusive',
    PayoutSizeOptimumMonthlyNetCreditFree = 'payout-size-optimum-monthly-net-credit-free',
    Plan = 'plan',
    RankDocumented = 'rank-documented',
    RankOptimum = 'rank-optimum',
}

type ExpectedNetRow = ExpectedNetCardModel['rows'][number];

function expectedNetFigureColumns(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
): readonly FigureColumn<ExpectedNetRow>[] {
    return [
        {
            align: DataTableAlign.End,
            header: t('expectedNet.activeSlots'),
            id: ExpectedNetCardColumn.ActiveFundedSlots,
            sortValueOf: (row) => row.sortValues.activeSlots,
            textOf: (row) => row.activeSlots,
        },
        {
            align: DataTableAlign.End,
            header: t('expectedNet.documentedTimesSlots'),
            id: ExpectedNetCardColumn.DocumentedTimesSlots,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.documented.sortValues.totalCreditFree,
            textOf: (row) => row.documented.totalCreditFree,
        },
        {
            align: DataTableAlign.End,
            header: t('expectedNet.optimumTimesSlots'),
            id: ExpectedNetCardColumn.OptimumTimesSlots,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.optimum.sortValues.totalCreditFree,
            textOf: (row) => row.optimum.totalCreditFree,
        },
        {
            align: DataTableAlign.End,
            header: t('expectedNet.optimumRequest'),
            id: ExpectedNetCardColumn.OptimumRequest,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.optimum.sortValues.requestSize,
            textOf: (row) => row.optimum.requestSize,
        },
        {
            align: DataTableAlign.End,
            header: t('expectedNet.documentedNet'),
            id: ExpectedNetCardColumn.DocumentedPolicyMonthlyNetCreditFree,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.documented.sortValues.creditFree,
            textOf: (row) => row.documented.creditFree,
        },
        {
            align: DataTableAlign.End,
            header: t('expectedNet.optimumNet'),
            id: ExpectedNetCardColumn.PayoutSizeOptimumMonthlyNetCreditFree,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.optimum.sortValues.creditFree,
            textOf: (row) => row.optimum.creditFree,
        },
        {
            align: DataTableAlign.End,
            header: t('expectedNet.documentedRequest'),
            id: ExpectedNetCardColumn.DocumentedRequest,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.documented.sortValues.requestSize,
            textOf: (row) => row.documented.requestSize,
        },
        {
            align: DataTableAlign.End,
            className: 'text-muted-foreground',
            header: t('expectedNet.documentedInclusive'),
            id: ExpectedNetCardColumn.DocumentedPolicyCreditInclusive,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.documented.sortValues.creditInclusive,
            textOf: (row) => row.documented.creditInclusive,
        },
        {
            align: DataTableAlign.End,
            className: 'text-muted-foreground',
            header: t('expectedNet.optimumInclusive'),
            id: ExpectedNetCardColumn.PayoutSizeOptimumCreditInclusive,
            missingReason: toolsT('missingReason.engine'),
            sortValueOf: (row) => row.optimum.sortValues.creditInclusive,
            textOf: (row) => row.optimum.creditInclusive,
        },
        {
            align: DataTableAlign.End,
            header: t('expectedNet.rankDocumented'),
            id: ExpectedNetCardColumn.RankDocumented,
            missingReason: toolsT('missingReason.ranked'),
            sortValueOf: (row) => row.sortValues.rankDocumented,
            textOf: (row) => row.rankDocumented,
        },
        {
            align: DataTableAlign.End,
            header: t('expectedNet.rankOptimum'),
            id: ExpectedNetCardColumn.RankOptimum,
            missingReason: toolsT('missingReason.ranked'),
            sortValueOf: (row) => row.sortValues.rankOptimum,
            textOf: (row) => row.rankOptimum,
        },
    ];
}

const HIDDEN_AT_FIRST: Readonly<Partial<Record<ExpectedNetCardColumn, false>>> =
    {
        [ExpectedNetCardColumn.DocumentedPolicyCreditInclusive]: false,
        [ExpectedNetCardColumn.DocumentedPolicyMonthlyNetCreditFree]: false,
        [ExpectedNetCardColumn.DocumentedRequest]: false,
        [ExpectedNetCardColumn.PayoutSizeOptimumCreditInclusive]: false,
        [ExpectedNetCardColumn.PayoutSizeOptimumMonthlyNetCreditFree]: false,
        [ExpectedNetCardColumn.RankDocumented]: false,
        [ExpectedNetCardColumn.RankOptimum]: false,
    };

export const ExpectedNetCard = memo(function ExpectedNetCard({
    model,
}: {
    readonly model: ExpectedNetCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    if (
        !isPending &&
        model.rows.length === 0 &&
        model.status !== ExpectedNetStatus.Pending
    ) {
        return (
            <ModelStatusPanel
                emptyTitle={t('expectedNet.emptyTitle')}
                icon={Sigma}
                section={OverviewSectionId.ExpectedNet}
                status={model.status}
                statusNote={model.statusNote}
            />
        );
    }
    const isOrderSensitive = model.rows.some(
        (row) => row.policySensitiveNote !== null,
    );
    return (
        <OverviewPanel
            hasCalculatedFigures
            info={<ExpectedNetInfo model={model} />}
            section={OverviewSectionId.ExpectedNet}
        >
            <ModelFailureNote
                status={model.status}
                statusNote={model.statusNote}
            />
            <OverviewTable
                columns={[
                    {
                        accessorFn: (row) => row.plan,
                        header: t('columns.plan'),
                        id: ExpectedNetCardColumn.Plan,
                        meta: { isRowHeader: true },
                    },
                    ...figureColumns(
                        expectedNetFigureColumns(t, toolsT),
                        model.rows,
                        {
                            isLoading: model.rows.length === 0,
                        },
                    ),
                ]}
                data={[...model.rows]}
                hasColumnsMenu
                initialColumnVisibility={HIDDEN_AT_FIRST}
                initialSorting={[
                    { desc: false, id: ExpectedNetCardColumn.Plan },
                ]}
                isLoading={model.rows.length === 0}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
            />
            {isOrderSensitive && (
                <WarningNote className="text-xs">
                    {t('expectedNet.orderSensitive')}
                </WarningNote>
            )}
            {model.refused.length > 0 && (
                <QueryErrorNotice
                    items={model.refused.map((refusal) => ({
                        key: refusal.key,
                        text: `${refusal.plan}, ${refusal.run}: ${refusal.reason}`,
                    }))}
                    title={t('expectedNet.refusedTitle')}
                />
            )}
        </OverviewPanel>
    );
});

function ExpectedNetInfo({ model }: { readonly model: ExpectedNetCardModel }) {
    const { t } = useText('propOverview');
    return (
        <InfoStack>
            {model.rows.map((row) => (
                <p key={row.key}>
                    {row.plan}: {row.labels.startBasis}, {row.labels.trials};{' '}
                    {row.labels.retainedCushion}; {row.labels.payoutPolicy};{' '}
                    {row.labels.lifetimeCapBasis}. {row.labels.creditBasis}
                </p>
            ))}
            {model.rows.some((row) => row.liveTransferNotes.length > 0) && (
                <ul
                    aria-label={t('expectedNet.assumptionsLabel')}
                    className="flex flex-col gap-1"
                >
                    {model.rows.flatMap((row) =>
                        row.liveTransferNotes.map((note) => (
                            <li key={`${row.key}-${note}`}>
                                {row.plan}: {note}
                            </li>
                        )),
                    )}
                </ul>
            )}
            <InfoLines lines={model.disclosures} />
        </InfoStack>
    );
}

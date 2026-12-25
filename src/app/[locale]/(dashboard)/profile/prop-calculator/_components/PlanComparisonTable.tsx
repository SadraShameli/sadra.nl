'use client';

import { Layers } from 'lucide-react';
import { useMemo } from 'react';

import { InfoNote } from '~/components/InfoNote';
import { SampledText } from '~/components/SampledText';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import {
    type Plan,
    type PlanOptIns,
    rankablePlans,
    type SimInputs,
    type TradingFirm,
} from '~/lib/prop-calculator';
import { simInputsSizingIssue } from '~/lib/prop-calculator/simulator';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

import { PendingCaptionedFigure } from './CaptionedFigure';
import {
    COMPARISON_HIDDEN_COLUMNS,
    comparisonFigureColumns,
    ComparisonName,
    type ComparisonRow,
} from './comparisonColumns';
import { ComputationId } from './ComputationId';
import { planComparisonDescription } from './kpiDescriptions';
import { formatPtdd, planPtdd, ptddBench, ptddBenchScale } from './ptddBench';
import { simInputsCacheKey, SimInputsKeyField } from './simInputsCacheKey';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import { ToolSection } from './ToolSection';
import {
    comparePlans,
    type ComparisonRequest,
    useComparisonView,
} from './useComparisonView';
import { useDebouncedComputation } from './useDebouncedSimulation';
import { useOpenInSimulator } from './useOpenInSimulator';

const DEBOUNCE_MS = 600;
const PTDD_COLUMN = 'ptdd';
const HIDDEN_COLUMNS = { ...COMPARISON_HIDDEN_COLUMNS, [PTDD_COLUMN]: false };

export interface Row extends ComparisonRow {
    readonly ptdd: number;
}

interface PlanComparisonTableProperties {
    readonly activePlan: Plan;
    readonly firm: TradingFirm;
    readonly request: ComparisonRequest;
}

export default function PlanComparisonTable({
    activePlan,
    firm,
    request,
}: PlanComparisonTableProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const pagesText = useText('propToolPages');
    const { baseInputs, planOptIns } = request;
    const candidates = useMemo(
        () =>
            rankablePlans(firm.plans, false).map((plan) => ({
                plan,
                ptdd: planPtdd(plan),
            })),
        [firm.plans],
    );
    const {
        error,
        pending,
        result: rows,
    } = useDebouncedComputation(
        ComputationId.PlanComparison,
        buildCacheKey(baseInputs, firm.id, planOptIns),
        DEBOUNCE_MS,
        (signal) => comparePlans(signal, candidates, request),
        [],
        simInputsSizingIssue(baseInputs),
    );
    const openInSimulator = useOpenInSimulator(planOptIns);
    const isFirstRun = pending && rows.length === 0;
    const { note, ranked, screenTime, shownRows } = useComparisonView(
        rows,
        request,
    );
    const columns = useMemo<DataTableColumn<Row>[]>(
        () => [
            {
                accessorFn: ({ plan }) => plan.label,
                cell: ({ row: { original: row } }) => (
                    <ComparisonName
                        isBest={row.isBest}
                        name={row.plan.label}
                        onOpen={() => openInSimulator(firm, row.plan)}
                        toolsText={toolsText}
                    />
                ),
                header: t('column.plan'),
                id: 'plan',
                meta: {
                    isLongText: true,
                    isRowHeader: true,
                    pending: (index) => (
                        <SampledText>
                            {candidates[index]?.plan.label}
                        </SampledText>
                    ),
                },
            },
            ...comparisonFigureColumns<Row>(toolsText, screenTime),
            {
                accessorFn: ({ ptdd }) => ptdd,
                cell: ({ row: { original: row } }) => (
                    <span className="flex flex-col">
                        <span>{formatPtdd(format, row.ptdd)}</span>
                        <span className="text-xs text-muted-foreground">
                            {t(`ptddBench.${ptddBench(row.ptdd)}`)}
                        </span>
                    </span>
                ),
                header: t('planStats.ptdd'),
                id: PTDD_COLUMN,
                meta: {
                    kind: DataTableColumnKind.Number,
                    pending: PendingCaptionedFigure,
                },
            },
        ],
        [candidates, firm, format, openInSimulator, screenTime, t, toolsText],
    );

    return (
        <ToolSection
            description={
                shownRows.length < rows.length
                    ? t('comparison.planLeadShown', {
                          firm: firm.displayName,
                          objective: ranked.label,
                          shown: String(shownRows.length),
                          total: String(rows.length),
                      })
                    : t('comparison.planLead', {
                          firm: firm.displayName,
                          objective: ranked.label,
                      })
            }
            id={ToolSectionId.PlanComparison}
            info={planComparisonDescription(
                pagesText,
                ptddBenchScale(toolsText),
            )}
            isComputing={pending}
            isPanel
            title={t('comparison.planTitle')}
        >
            {error === null ? (
                <DataTable<Row>
                    className="app-prop-calculator__plan-comparison-table"
                    columns={columns}
                    data={shownRows}
                    emptyState={
                        <EmptyState
                            icon={Layers}
                            size={EmptyStateSize.Compact}
                            title={t('comparison.planEmpty')}
                        />
                    }
                    filterPlaceholder={t('comparison.planSearch')}
                    hasColumnsMenu
                    initialColumnVisibility={HIDDEN_COLUMNS}
                    isCurrentRow={({ plan }) => plan === activePlan}
                    isLoading={isFirstRun}
                    kind={DataTableKind.Comparison}
                    rowId={({ plan }) => JSON.stringify(plan.id)}
                    skeletonRows={candidates.length}
                    totalRows={rows.length}
                />
            ) : (
                <SimulationFailureNotice message={error} />
            )}
            {isFirstRun || note === null ? null : <InfoNote>{note}</InfoNote>}
        </ToolSection>
    );
}

function buildCacheKey(
    inputs: Omit<SimInputs, 'plan'>,
    firmId: string,
    optIns: PlanOptIns,
): string {
    return simInputsCacheKey(inputs, {
        extra: { firmId, optIns },
        omit: [SimInputsKeyField.PlanId],
    });
}

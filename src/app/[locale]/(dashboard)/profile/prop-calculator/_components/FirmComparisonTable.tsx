'use client';

import { Building2 } from 'lucide-react';
import { type ReactNode, useMemo } from 'react';

import { InfoNote } from '~/components/InfoNote';
import { SampledText } from '~/components/SampledText';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import InfoPopover from '~/components/ui/info-popover';
import { useText } from '~/lib/i18n/useText';
import {
    type FirmId,
    type Plan,
    type PlanOptIns,
    rankablePlans,
    type SimInputs,
    type TradingFirm,
} from '~/lib/prop-calculator';
import { simInputsSizingIssue } from '~/lib/prop-calculator/simulator';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

import {
    COMPARISON_HIDDEN_COLUMNS,
    comparisonFigureColumns,
    ComparisonName,
    type ComparisonRow,
} from './comparisonColumns';
import { ComputationId } from './ComputationId';
import { FirmPlanSummary } from './FirmPlanSummary';
import { panelDescription } from './kpiDescriptions';
import { readablePlanName } from './readablePlanName';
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

const DEBOUNCE_MS = 700;

export interface Row extends ComparisonRow {
    readonly firm: TradingFirm;
}

interface FirmComparisonTableProperties {
    readonly activeFirmId: FirmId;
    readonly firms: readonly TradingFirm[];
    readonly request: ComparisonRequest;
    readonly targetAccountSize: number;
}

export default function FirmComparisonTable({
    activeFirmId,
    firms,
    request,
    targetAccountSize,
}: FirmComparisonTableProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const pagesText = useText('propToolPages');
    const { baseInputs, planOptIns } = request;
    const candidates = useMemo(
        () =>
            firms.flatMap((firm) => {
                const plan = pickPlan(firm, targetAccountSize);
                return plan ? { firm, plan } : [];
            }),
        [firms, targetAccountSize],
    );
    const {
        error,
        pending,
        result: rows,
    } = useDebouncedComputation(
        ComputationId.FirmComparison,
        buildCacheKey(baseInputs, targetAccountSize, planOptIns),
        DEBOUNCE_MS,
        (signal) => comparePlans(signal, candidates, request),
        [],
        simInputsSizingIssue(baseInputs),
    );
    const openInSimulator = useOpenInSimulator(planOptIns);
    const isFirstRun = pending && rows.length === 0;
    const { note, screenTime, shownRows } = useComparisonView(rows, request);
    const size = format.compactCurrency(targetAccountSize);
    const columns = useMemo<DataTableColumn<Row>[]>(
        () => [
            {
                accessorFn: ({ firm, plan }) =>
                    `${firm.displayName} ${readablePlanName(pagesText, plan)}`,
                cell: ({ row: { original: row } }) => (
                    <ComparisonName
                        isBest={row.isBest}
                        name={row.firm.displayName}
                        onOpen={() => openInSimulator(row.firm, row.plan)}
                        toolsText={toolsText}
                    >
                        <InfoPopover title={row.firm.displayName}>
                            <FirmPlanSummary firm={row.firm} plan={row.plan} />
                        </InfoPopover>
                        <PlanLabel>
                            {readablePlanName(pagesText, row.plan)}
                        </PlanLabel>
                    </ComparisonName>
                ),
                header: t('column.firm'),
                id: 'firm',
                meta: {
                    isLongText: true,
                    isRowHeader: true,
                    pending: (index) => (
                        <SampledText>
                            {candidates[index]?.firm.displayName}
                            <PlanLabel>
                                {candidates[index] !== undefined &&
                                    readablePlanName(
                                        pagesText,
                                        candidates[index].plan,
                                    )}
                            </PlanLabel>
                        </SampledText>
                    ),
                },
            },
            ...comparisonFigureColumns<Row>(toolsText, screenTime),
        ],
        [candidates, openInSimulator, pagesText, screenTime, t, toolsText],
    );

    return (
        <ToolSection
            description={
                shownRows.length < rows.length
                    ? t('comparison.firmLeadShown', {
                          shown: String(shownRows.length),
                          size,
                          total: String(rows.length),
                      })
                    : t('comparison.firmLead', {
                          size,
                      })
            }
            id={ToolSectionId.FirmComparison}
            info={panelDescription(pagesText, 'firmComparison')}
            isComputing={pending}
            isPanel
            title={t('comparison.firmTitle')}
        >
            {error === null ? (
                <DataTable<Row>
                    className="app-prop-calculator__firm-comparison-table"
                    columns={columns}
                    data={shownRows}
                    emptyState={
                        <EmptyState
                            icon={Building2}
                            size={EmptyStateSize.Compact}
                            title={t('comparison.firmEmpty')}
                        />
                    }
                    filterPlaceholder={t('comparison.firmSearch')}
                    hasColumnsMenu
                    initialColumnVisibility={COMPARISON_HIDDEN_COLUMNS}
                    isCurrentRow={({ firm }) => firm.id === activeFirmId}
                    isLoading={isFirstRun}
                    kind={DataTableKind.Comparison}
                    rowId={({ firm }) => firm.id}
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
    accountSize: number,
    optIns: PlanOptIns,
): string {
    return simInputsCacheKey(inputs, {
        extra: { accountSize, optIns },
        omit: [SimInputsKeyField.PlanId],
    });
}

function pickPlan(firm: TradingFirm, targetSize: number): null | Plan {
    const candidates = rankablePlans(firm.plans, false);
    const sameSize = candidates.filter((p) => p.accountSize === targetSize);
    if (sameSize.length > 0) {
        return sameSize.reduce<null | Plan>((best, p) => {
            if (!best) return p;
            return p.profitTarget < best.profitTarget ? p : best;
        }, null);
    }
    let closest: null | Plan = null;
    let closestDiff = Infinity;
    for (const p of candidates) {
        const diff = Math.abs(p.accountSize - targetSize);
        if (!(diff < closestDiff)) {
            continue;
        }

        closest = p;
        closestDiff = diff;
    }
    return closest;
}

function PlanLabel({ children }: { readonly children: ReactNode }) {
    return (
        <span className="block w-full text-xs font-normal text-muted-foreground">
            {children}
        </span>
    );
}

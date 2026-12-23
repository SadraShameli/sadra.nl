'use client';

import { CalendarClock, UserPlus } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useMemo } from 'react';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import { CalculatorInputsForm } from '~/app/[locale]/(app)/prop-calculator/_components/CalculatorInputsForm';
import {
    useBaseResult,
    useCalculatorActions,
    useCalculatorInputs,
    useLabSlots,
} from '~/app/[locale]/(app)/prop-calculator/_components/CalculatorProvider';
import { DeferredPanel } from '~/app/[locale]/(app)/prop-calculator/_components/DeferredPanel';
import { kpiDescriptions } from '~/app/[locale]/(app)/prop-calculator/_components/kpiDescriptions';
import { NO_PASS_DAYS_REASON } from '~/app/[locale]/(app)/prop-calculator/_components/missingReasons';
import {
    PanelSkeleton,
    PanelSkeletonSize,
} from '~/app/[locale]/(app)/prop-calculator/_components/PanelSkeleton';
import PercentileBar from '~/app/[locale]/(app)/prop-calculator/_components/PercentileBar';
import { currentBaseFailure } from '~/app/[locale]/(app)/prop-calculator/_components/simulationFailure';
import { SimulationFailureNotice } from '~/app/[locale]/(app)/prop-calculator/_components/SimulationFailureNotice';
import { ToolId } from '~/app/[locale]/(app)/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(app)/prop-calculator/_components/ToolPageHeading';
import { ToolSection } from '~/app/[locale]/(app)/prop-calculator/_components/ToolSection';
import { useToolRulebook } from '~/app/[locale]/(app)/prop-calculator/_components/useToolRulebook';
import { FundedValueCard } from '~/app/[locale]/(app)/prop-calculator/_components/value/FundedValueCard';
import {
    valueBasisText,
    valueCardsInputFor,
} from '~/app/[locale]/(app)/prop-calculator/_components/value/valueCardsModel';
import { ValueChainCard } from '~/app/[locale]/(app)/prop-calculator/_components/value/ValueChainCard';
import { accountPrefillHref } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/accountPrefill';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Button } from '~/components/ui/button';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import InfoPopover from '~/components/ui/info-popover';
import { formatCompactCurrency, formatDays } from '~/lib/format';
import { Link } from '~/lib/i18n/navigation';
import { ToolSectionId } from '~/lib/site/toolSectionIds';
import { cn } from '~/lib/utilities';

const ResultsPanel = dynamic(
    () =>
        import('~/app/[locale]/(app)/prop-calculator/_components/ResultsPanel'),
    { loading: () => <PanelSkeleton size={PanelSkeletonSize.Aside} /> },
);

const ChartPanel = dynamic(
    () => import('~/app/[locale]/(app)/prop-calculator/_components/ChartPanel'),
    { loading: () => <PanelSkeleton /> },
);

export function SimulatorView() {
    const { planOptIns, simInputs, state } = useCalculatorInputs();
    const { error, isPending, result } = useBaseResult();
    const failure = currentBaseFailure(simInputs, {
        error,
        isPending,
        result,
    });
    const failureNotice =
        failure === null ? null : <SimulationFailureNotice message={failure} />;
    const { chartType, pinned } = useLabSlots();
    const actions = useCalculatorActions();

    const { rulebook, source: rulebookSource } = useToolRulebook();
    const valueCards = useMemo(
        () => valueCardsInputFor(state, rulebook),
        [state, rulebook],
    );

    return (
        <>
            <ToolPageHeading toolId={ToolId.Simulator} />
            <div className="mb-10 flex flex-col gap-6">
                <ToolSection
                    className="gap-6"
                    id={ToolSectionId.Simulator}
                    title="Inputs and results"
                >
                    <CalculatorInputsForm
                        aside={
                            failureNotice ??
                            (result === null ? (
                                <PanelSkeleton size={PanelSkeletonSize.Aside} />
                            ) : (
                                <ResultsPanel
                                    fundedHorizonDays={state.fundedHorizonDays}
                                    isPending={isPending}
                                    onPin={() => actions.pinScenario(result)}
                                    onUnpin={actions.unpinScenario}
                                    pinned={pinned?.result ?? null}
                                    plan={state.plan}
                                    result={result}
                                />
                            ))
                        }
                    />
                    <Button
                        asChild
                        className="self-end"
                        size="sm"
                        variant="outline"
                    >
                        <Link
                            href={accountPrefillHref(
                                state.firm.id,
                                state.plan,
                                planOptIns,
                            )}
                            prefetch={false}
                        >
                            <UserPlus aria-hidden />
                            Save as account
                        </Link>
                    </Button>
                </ToolSection>

                <ToolSection
                    className="gap-3"
                    id={ToolSectionId.Charts}
                    title="Charts"
                >
                    {failureNotice ??
                        (result === null ? (
                            <>
                                <div className="grid gap-3 md:grid-cols-2">
                                    <PanelSkeleton
                                        size={PanelSkeletonSize.Bar}
                                    />
                                    <PanelSkeleton
                                        size={PanelSkeletonSize.Bar}
                                    />
                                </div>
                                <PanelSkeleton />
                            </>
                        ) : (
                            <>
                                <div className="grid gap-3 md:grid-cols-2">
                                    <PercentileBar
                                        description={
                                            kpiDescriptions.finalBalance
                                        }
                                        formatValue={formatCompactCurrency}
                                        label="Final balance distribution"
                                        p5={result.finalBalanceP5}
                                        p25={result.finalBalanceP25}
                                        p50={result.finalBalanceP50}
                                        p75={result.finalBalanceP75}
                                        p95={result.finalBalanceP95}
                                        referenceLine={{
                                            label: 'Starting balance',
                                            value: state.plan.accountSize,
                                        }}
                                    />
                                    <PercentileBar
                                        description={kpiDescriptions.daysToPass}
                                        emptyState={
                                            result.daysToPassValues.length ===
                                            0 ? (
                                                <EmptyState
                                                    description={
                                                        NO_PASS_DAYS_REASON
                                                    }
                                                    icon={CalendarClock}
                                                    size={
                                                        EmptyStateSize.Compact
                                                    }
                                                    title="No passes to chart"
                                                />
                                            ) : undefined
                                        }
                                        formatValue={formatDays}
                                        label="Days to pass distribution"
                                        p5={result.daysToPassP5}
                                        p25={result.daysToPassP25}
                                        p50={result.daysToPassP50}
                                        p75={result.daysToPassP75}
                                        p95={result.daysToPassP95}
                                    />
                                </div>
                                <DeferredPanel>
                                    <ChartPanel
                                        chartType={chartType}
                                        maxEvalDays={state.maxEvalDays}
                                        onChartTypeChange={actions.setChartType}
                                        result={result}
                                        totalTrials={state.trials}
                                    />
                                </DeferredPanel>
                            </>
                        ))}
                </ToolSection>

                <section
                    aria-labelledby="value-heading"
                    className={cn('flex flex-col gap-6', HEADER_SCROLL_MARGIN)}
                    id="value"
                >
                    <div className="flex items-center gap-2">
                        <ToolSectionHeading id="value-heading">
                            Value
                        </ToolSectionHeading>
                        <InfoPopover title="Value">
                            {valueBasisText(state, rulebook, rulebookSource)}
                        </InfoPopover>
                    </div>
                    <DeferredPanel
                        heading={{
                            as: 'h3',
                            id: 'value-chain-heading',
                            title: 'Value chain',
                        }}
                    >
                        <ValueChainCard cards={valueCards} />
                    </DeferredPanel>
                    <DeferredPanel
                        heading={{
                            as: 'h3',
                            id: 'funded-value-heading',
                            title: 'Funded value',
                        }}
                    >
                        <FundedValueCard
                            cards={valueCards}
                            rulebookSampleThreshold={
                                rulebook.samples.minFundedAccounts
                            }
                        />
                    </DeferredPanel>
                </section>
            </div>
        </>
    );
}

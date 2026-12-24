'use client';

import { CalendarClock, UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useMemo } from 'react';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import { CalculatorInputsForm } from '~/app/[locale]/(dashboard)/prop-calculator/_components/CalculatorInputsForm';
import {
    useBaseResult,
    useCalculatorActions,
    useCalculatorInputs,
    useLabSlots,
} from '~/app/[locale]/(dashboard)/prop-calculator/_components/CalculatorProvider';
import { DeferredPanel } from '~/app/[locale]/(dashboard)/prop-calculator/_components/DeferredPanel';
import { kpiDescription } from '~/app/[locale]/(dashboard)/prop-calculator/_components/kpiDescriptions';
import {
    PanelSkeleton,
    PanelSkeletonSize,
} from '~/app/[locale]/(dashboard)/prop-calculator/_components/PanelSkeleton';
import PercentileBar from '~/app/[locale]/(dashboard)/prop-calculator/_components/PercentileBar';
import { currentBaseFailure } from '~/app/[locale]/(dashboard)/prop-calculator/_components/simulationFailure';
import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/prop-calculator/_components/SimulationFailureNotice';
import { ToolId } from '~/app/[locale]/(dashboard)/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/prop-calculator/_components/ToolPageHeading';
import { ToolSection } from '~/app/[locale]/(dashboard)/prop-calculator/_components/ToolSection';
import { useToolRulebook } from '~/app/[locale]/(dashboard)/prop-calculator/_components/useToolRulebook';
import { FundedValueCard } from '~/app/[locale]/(dashboard)/prop-calculator/_components/value/FundedValueCard';
import {
    valueBasisText,
    valueCardsInputFor,
} from '~/app/[locale]/(dashboard)/prop-calculator/_components/value/valueCardsModel';
import { ValueChainCard } from '~/app/[locale]/(dashboard)/prop-calculator/_components/value/ValueChainCard';
import { accountPrefillHref } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/accountPrefill';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Button } from '~/components/ui/button';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import InfoPopover from '~/components/ui/info-popover';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { ToolSectionId } from '~/lib/site/toolSectionIds';
import { cn } from '~/lib/utilities';

const ResultsPanel = dynamic(
    () =>
        import('~/app/[locale]/(dashboard)/prop-calculator/_components/ResultsPanel'),
    { loading: () => <PanelSkeleton size={PanelSkeletonSize.Aside} /> },
);

const ChartPanel = dynamic(
    () =>
        import('~/app/[locale]/(dashboard)/prop-calculator/_components/ChartPanel'),
    { loading: () => <PanelSkeleton /> },
);

export function SimulatorView() {
    const t = useTranslations('propToolPages.section.simulator');
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const { format } = toolText;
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
        () => valueCardsInputFor(toolText, toolsText, state, rulebook),
        [rulebook, state, toolText, toolsText],
    );

    return (
        <>
            <ToolPageHeading toolId={ToolId.Simulator} />
            <div className="mb-10 flex flex-col gap-6">
                <ToolSection
                    className="gap-6"
                    id={ToolSectionId.Simulator}
                    title={t('inputsAndResults')}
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
                            {t('saveAsAccount')}
                        </Link>
                    </Button>
                </ToolSection>

                <ToolSection
                    className="gap-3"
                    id={ToolSectionId.Charts}
                    title={t('charts')}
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
                                        description={kpiDescription(
                                            toolText,
                                            'finalBalance',
                                        )}
                                        formatValue={format.compactCurrency}
                                        label={t('finalBalance')}
                                        p5={result.finalBalanceP5}
                                        p25={result.finalBalanceP25}
                                        p50={result.finalBalanceP50}
                                        p75={result.finalBalanceP75}
                                        p95={result.finalBalanceP95}
                                        referenceLine={{
                                            label: t('startingBalance'),
                                            value: state.plan.accountSize,
                                        }}
                                    />
                                    <PercentileBar
                                        description={kpiDescription(
                                            toolText,
                                            'daysToPass',
                                        )}
                                        emptyState={
                                            result.daysToPassValues.length ===
                                            0 ? (
                                                <EmptyState
                                                    description={toolsText.t(
                                                        'missingReason.noPassDays',
                                                    )}
                                                    icon={CalendarClock}
                                                    size={
                                                        EmptyStateSize.Compact
                                                    }
                                                    title={t('noPasses')}
                                                />
                                            ) : undefined
                                        }
                                        formatValue={format.days}
                                        label={t('daysToPass')}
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
                            {t('value')}
                        </ToolSectionHeading>
                        <InfoPopover title={t('value')}>
                            {valueBasisText(
                                toolText,
                                state,
                                rulebook,
                                rulebookSource,
                            )}
                        </InfoPopover>
                    </div>
                    <DeferredPanel
                        heading={{
                            as: 'h3',
                            id: 'value-chain-heading',
                            title: toolText.t('valueChain.title'),
                        }}
                    >
                        <ValueChainCard cards={valueCards} />
                    </DeferredPanel>
                    <DeferredPanel
                        heading={{
                            as: 'h3',
                            id: 'funded-value-heading',
                            title: toolText.t('fundedValue.title'),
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

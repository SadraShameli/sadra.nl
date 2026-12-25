'use client';

import { CalendarClock, UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import { readyValue } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/bankrollStatItems';
import { RulebookSource } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/rulebookSource';
import { CalculatorInputsForm } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorInputsForm';
import {
    useBaseResult,
    useCalculatorActions,
    useCalculatorInputs,
    useLabSlots,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import ChartPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ChartPanel';
import { DeferredPanel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredPanel';
import { kpiDescription } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/kpiDescriptions';
import PercentileBar from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PercentileBar';
import ResultsPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ResultsPanel';
import { currentBaseFailure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/simulationFailure';
import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SimulationFailureNotice';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { ToolSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolSection';
import {
    ToolRulebookStatus,
    useToolRulebook,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolRulebook';
import { FundedValueCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/FundedValueCard';
import {
    valueBasisText,
    type ValueCardsInput,
    valueCardsInputFor,
    ValueCardsInputKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/valueCardsModel';
import { ValueChainCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/ValueChainCard';
import { accountPrefillHref } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountPrefill';
import { SampledSentence } from '~/components/SampledText';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Button } from '~/components/ui/button';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import InfoPopover from '~/components/ui/info-popover';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { ToolSectionId } from '~/lib/site/toolSectionIds';
import { cn } from '~/lib/utilities';

const VALUE_CARDS_LOADING: ValueCardsInput = {
    kind: ValueCardsInputKind.Loading,
};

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

    const {
        rulebook,
        source: rulebookSource,
        status: rulebookStatus,
    } = useToolRulebook();
    const isRulebookLoading = rulebookStatus === ToolRulebookStatus.Loading;
    const valueCards = useMemo(
        () =>
            isRulebookLoading
                ? VALUE_CARDS_LOADING
                : valueCardsInputFor(toolText, toolsText, state, rulebook),
        [isRulebookLoading, rulebook, state, toolText, toolsText],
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
                            failureNotice ?? (
                                <ResultsPanel
                                    fundedHorizonDays={state.fundedHorizonDays}
                                    isPending={isPending}
                                    maxAttempts={state.maxAttempts}
                                    onPin={() => {
                                        if (result !== null)
                                            actions.pinScenario(result);
                                    }}
                                    onUnpin={actions.unpinScenario}
                                    pinned={pinned?.result ?? null}
                                    plan={state.plan}
                                    result={result}
                                />
                            )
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
                    {failureNotice ?? (
                        <>
                            <div className="grid gap-3 md:grid-cols-2">
                                <PercentileBar
                                    description={kpiDescription(
                                        toolText,
                                        'finalBalance',
                                    )}
                                    formatValue={format.compactCurrency}
                                    label={t('finalBalance')}
                                    percentiles={readyValue(
                                        result,
                                        (ready) => ({
                                            p5: ready.finalBalanceP5,
                                            p25: ready.finalBalanceP25,
                                            p50: ready.finalBalanceP50,
                                            p75: ready.finalBalanceP75,
                                            p95: ready.finalBalanceP95,
                                        }),
                                    )}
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
                                        result?.daysToPassValues.length ===
                                        0 ? (
                                            <EmptyState
                                                description={toolsText.t(
                                                    'missingReason.noPassDays',
                                                )}
                                                icon={CalendarClock}
                                                size={EmptyStateSize.Compact}
                                                title={t('noPasses')}
                                            />
                                        ) : undefined
                                    }
                                    formatValue={format.days}
                                    label={t('daysToPass')}
                                    percentiles={readyValue(
                                        result,
                                        (ready) => ({
                                            p5: ready.daysToPassP5,
                                            p25: ready.daysToPassP25,
                                            p50: ready.daysToPassP50,
                                            p75: ready.daysToPassP75,
                                            p95: ready.daysToPassP95,
                                        }),
                                    )}
                                />
                            </div>
                            <ChartPanel
                                chartType={chartType}
                                maxEvalDays={state.maxEvalDays}
                                onChartTypeChange={actions.setChartType}
                                result={result}
                                totalTrials={state.trials}
                            />
                        </>
                    )}
                </ToolSection>

                <section
                    aria-labelledby="value-heading"
                    className={cn('flex flex-col gap-6', HEADER_SCROLL_MARGIN)}
                    id="value"
                >
                    <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                            <ToolSectionHeading id="value-heading">
                                {t('value')}
                            </ToolSectionHeading>
                            <InfoPopover title={t('value')}>
                                {toolText.t('value.notCounted')}
                            </InfoPopover>
                        </div>
                        <p className="m-0 text-sm text-pretty text-ink-muted">
                            {isRulebookLoading ? (
                                <SampledSentence
                                    write={(sampled) =>
                                        valueBasisText(
                                            toolText,
                                            state,
                                            rulebook,
                                            RulebookSource.User,
                                            sampled,
                                        )
                                    }
                                />
                            ) : (
                                valueBasisText(
                                    toolText,
                                    state,
                                    rulebook,
                                    rulebookSource,
                                )
                            )}
                        </p>
                    </div>
                    <DeferredPanel>
                        <ValueChainCard
                            cards={valueCards}
                            fundedHorizonDays={state.fundedHorizonDays}
                            isInstantFunded={state.plan.isInstantFunded}
                        />
                    </DeferredPanel>
                    <DeferredPanel>
                        <FundedValueCard
                            cards={valueCards}
                            fundedHorizonDays={state.fundedHorizonDays}
                            isRulebookLoading={isRulebookLoading}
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

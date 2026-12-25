'use client';

import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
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
import {
    InvalidInputsProvider,
    OUTDATED_CLASS,
    useHasInvalidInput,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/invalidInputs';
import { ResultsBar } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ResultsBar';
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
import { Button } from '~/components/ui/button';
import { Separator } from '~/components/ui/separator';
import { useSession } from '~/lib/auth/client';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { ToolSectionId } from '~/lib/site/toolSectionIds';
import { cn } from '~/lib/utilities';

const VALUE_CARDS_LOADING: ValueCardsInput = {
    kind: ValueCardsInputKind.Loading,
};

export function SimulatorView() {
    return (
        <InvalidInputsProvider>
            <Simulator />
        </InvalidInputsProvider>
    );
}

function Simulator() {
    const isOutdated = useHasInvalidInput();
    const t = useTranslations('propToolPages.section.simulator');
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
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
    const session = useSession();
    const isVisitor =
        !session.isPending && session.error === null && !session.data;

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
            <ToolPageHeading
                extraAction={
                    <Button asChild variant="outline">
                        <Link
                            href={accountPrefillHref(
                                state.firm.id,
                                state.plan,
                                planOptIns,
                            )}
                            prefetch={false}
                        >
                            <Plus aria-hidden />
                            {t(isVisitor ? 'logInToSave' : 'saveAsAccount')}
                        </Link>
                    </Button>
                }
                toolId={ToolId.Simulator}
            />
            <div className="flex flex-col gap-6">
                <div
                    className={cn(
                        'app-prop-calculator__section-simulator flex flex-col gap-6',
                        HEADER_SCROLL_MARGIN,
                    )}
                    id={ToolSectionId.Simulator}
                >
                    <CalculatorInputsForm
                        aside={
                            failureNotice ?? (
                                <ResultsPanel
                                    fundedHorizonDays={state.fundedHorizonDays}
                                    isOutdated={isOutdated}
                                    isPending={isPending}
                                    maxAttempts={state.maxAttempts}
                                    onPin={() => {
                                        if (result !== null)
                                            actions.pinScenario(state, result);
                                    }}
                                    onUnpin={actions.unpinScenario}
                                    pinned={pinned}
                                    plan={state.plan}
                                    result={result}
                                />
                            )
                        }
                        asideOnPhone={
                            failure === null && (
                                <ResultsBar
                                    hasEval={!state.plan.isInstantFunded}
                                    isOutdated={isOutdated}
                                    result={result}
                                />
                            )
                        }
                    />
                </div>
                {failureNotice ?? (
                    <ChartPanel
                        accountSize={state.plan.accountSize}
                        chartType={chartType}
                        evalDayCap={state.plan.evalDayCap(state.maxEvalDays)}
                        hasEval={!state.plan.isInstantFunded}
                        isOutdated={isOutdated}
                        onChartTypeChange={actions.setChartType}
                        result={result}
                        totalTrials={state.trials}
                    />
                )}
                <ToolSection
                    contentClassName={isOutdated ? OUTDATED_CLASS : undefined}
                    description={
                        isOutdated ? (
                            toolsText.t('results.outdated')
                        ) : isRulebookLoading ? (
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
                        )
                    }
                    id={ToolSectionId.Value}
                    info={toolText.t('value.notCounted')}
                    isComputing={isRulebookLoading}
                    isPanel
                    title={t('value')}
                >
                    <DeferredPanel>
                        <ValueChainCard
                            cards={valueCards}
                            fundedHorizonDays={state.fundedHorizonDays}
                            isInstantFunded={state.plan.isInstantFunded}
                        />
                    </DeferredPanel>
                    <Separator />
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
                </ToolSection>
            </div>
        </>
    );
}

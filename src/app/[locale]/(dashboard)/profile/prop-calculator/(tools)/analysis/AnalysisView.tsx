'use client';

import { useTranslations } from 'next-intl';

import { AnalysisKeyFigures } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/AnalysisKeyFigures';
import {
    useBaseResult,
    useCalculatorInputs,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { DeferredPanel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredPanel';
import DrawdownDurationPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DrawdownDurationPanel';
import { FoldedToolSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FoldedToolSection';
import { InputsSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary';
import { panelDescription } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/kpiDescriptions';
import ResiliencePanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ResiliencePanel';
import RuleStressTestPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/RuleStressTestPanel';
import { currentBaseFailure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/simulationFailure';
import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SimulationFailureNotice';
import StrategyAnalysis from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/StrategyAnalysis';
import TailRiskPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/TailRiskPanel';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { ToolSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolSection';
import { useText } from '~/lib/i18n/useText';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

export function AnalysisView() {
    const t = useTranslations('propToolPages.section.analysis');
    const toolText = useText('propToolPages');
    const { simInputs, state } = useCalculatorInputs();
    const { error, isPending, result } = useBaseResult();
    const failure = currentBaseFailure(simInputs, {
        error,
        isPending,
        result,
    });
    const current = isPending ? null : result;
    const failureNotice =
        failure === null ? null : <SimulationFailureNotice message={failure} />;

    return (
        <>
            <ToolPageHeading toolId={ToolId.Analysis} />
            <div className="flex flex-col gap-6">
                <InputsSummary />
                {failureNotice ?? (
                    <>
                        <AnalysisKeyFigures
                            baseInputs={simInputs}
                            isComputing={isPending}
                            result={current}
                        />
                        <FoldedToolSection
                            description={panelDescription(
                                toolText,
                                'strategyAnalysis',
                            )}
                            id={ToolSectionId.Strategy}
                            isComputing={isPending}
                            title={t('strategy')}
                        >
                            <StrategyAnalysis
                                baseInputs={simInputs}
                                result={current}
                            />
                        </FoldedToolSection>
                        <FoldedToolSection
                            description={panelDescription(toolText, 'tailRisk')}
                            id={ToolSectionId.TailRisk}
                            isComputing={isPending}
                            title={t('tailRisk')}
                        >
                            <TailRiskPanel plan={state.plan} result={current} />
                        </FoldedToolSection>
                        <FoldedToolSection
                            description={panelDescription(
                                toolText,
                                'drawdownDuration',
                            )}
                            id={ToolSectionId.Drawdown}
                            isComputing={isPending}
                            title={t('drawdown')}
                        >
                            <DrawdownDurationPanel result={current} />
                        </FoldedToolSection>
                        <FoldedToolSection
                            description={panelDescription(
                                toolText,
                                'resilience',
                            )}
                            id={ToolSectionId.Resilience}
                            isComputing={isPending}
                            title={t('resilience')}
                        >
                            <ResiliencePanel
                                baseInputs={simInputs}
                                result={current}
                            />
                        </FoldedToolSection>
                    </>
                )}
                <ToolSection
                    description={panelDescription(toolText, 'ruleStressTest')}
                    id={ToolSectionId.RuleStressTest}
                    isPanel
                    title={t('ruleStressTest')}
                >
                    <DeferredPanel>
                        <RuleStressTestPanel baseInputs={simInputs} />
                    </DeferredPanel>
                </ToolSection>
            </div>
        </>
    );
}

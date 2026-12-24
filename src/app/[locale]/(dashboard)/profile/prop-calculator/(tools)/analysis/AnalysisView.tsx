'use client';

import { useTranslations } from 'next-intl';

import {
    useBaseResult,
    useCalculatorInputs,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { DeferredPanel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredPanel';
import DrawdownDurationPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DrawdownDurationPanel';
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
    const { simInputs } = useCalculatorInputs();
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
            <div className="mb-10 flex flex-col gap-6">
                <InputsSummary />

                <ToolSection
                    id={ToolSectionId.Strategy}
                    info={panelDescription(toolText, 'strategyAnalysis')}
                    isComputing={isPending}
                    isPanel
                    title={t('strategy')}
                >
                    {failureNotice ?? (
                        <StrategyAnalysis
                            baseInputs={simInputs}
                            result={current}
                        />
                    )}
                </ToolSection>

                <ToolSection
                    id={ToolSectionId.TailRisk}
                    info={panelDescription(toolText, 'tailRisk')}
                    isComputing={isPending}
                    isPanel
                    title={t('tailRisk')}
                >
                    {failureNotice ?? <TailRiskPanel result={current} />}
                </ToolSection>

                <ToolSection
                    id={ToolSectionId.Drawdown}
                    info={panelDescription(toolText, 'drawdownDuration')}
                    isComputing={isPending}
                    isPanel
                    title={t('drawdown')}
                >
                    {failureNotice ?? (
                        <DrawdownDurationPanel result={current} />
                    )}
                </ToolSection>

                <ToolSection
                    id={ToolSectionId.Resilience}
                    info={panelDescription(toolText, 'resilience')}
                    isComputing={isPending}
                    isPanel
                    title={t('resilience')}
                >
                    {failureNotice ?? (
                        <ResiliencePanel
                            baseInputs={simInputs}
                            result={current}
                        />
                    )}
                </ToolSection>

                <ToolSection
                    id={ToolSectionId.RuleStressTest}
                    info={panelDescription(toolText, 'ruleStressTest')}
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

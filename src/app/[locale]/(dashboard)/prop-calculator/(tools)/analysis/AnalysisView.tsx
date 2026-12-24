'use client';

import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';

import {
    useBaseResult,
    useCalculatorInputs,
} from '~/app/[locale]/(dashboard)/prop-calculator/_components/CalculatorProvider';
import { DeferredPanel } from '~/app/[locale]/(dashboard)/prop-calculator/_components/DeferredPanel';
import { InputsSummary } from '~/app/[locale]/(dashboard)/prop-calculator/_components/InputsSummary';
import { panelDescription } from '~/app/[locale]/(dashboard)/prop-calculator/_components/kpiDescriptions';
import { PanelSkeleton } from '~/app/[locale]/(dashboard)/prop-calculator/_components/PanelSkeleton';
import { currentBaseFailure } from '~/app/[locale]/(dashboard)/prop-calculator/_components/simulationFailure';
import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/prop-calculator/_components/SimulationFailureNotice';
import { ToolId } from '~/app/[locale]/(dashboard)/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/prop-calculator/_components/ToolPageHeading';
import { ToolSection } from '~/app/[locale]/(dashboard)/prop-calculator/_components/ToolSection';
import { useText } from '~/lib/i18n/useText';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

const StrategyAnalysis = dynamic(
    () =>
        import('~/app/[locale]/(dashboard)/prop-calculator/_components/StrategyAnalysis'),
    { loading: () => <PanelSkeleton /> },
);

const TailRiskPanel = dynamic(
    () =>
        import('~/app/[locale]/(dashboard)/prop-calculator/_components/TailRiskPanel'),
    { loading: () => <PanelSkeleton /> },
);

const DrawdownDurationPanel = dynamic(
    () =>
        import('~/app/[locale]/(dashboard)/prop-calculator/_components/DrawdownDurationPanel'),
    { loading: () => <PanelSkeleton /> },
);

const ResiliencePanel = dynamic(
    () =>
        import('~/app/[locale]/(dashboard)/prop-calculator/_components/ResiliencePanel'),
    { loading: () => <PanelSkeleton /> },
);

const RuleStressTestPanel = dynamic(
    () =>
        import('~/app/[locale]/(dashboard)/prop-calculator/_components/RuleStressTestPanel'),
    { loading: () => <PanelSkeleton /> },
);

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
                    {failureNotice ??
                        (result === null || isPending ? (
                            <PanelSkeleton />
                        ) : (
                            <StrategyAnalysis
                                baseInputs={simInputs}
                                result={result}
                            />
                        ))}
                </ToolSection>

                <ToolSection
                    id={ToolSectionId.TailRisk}
                    info={panelDescription(toolText, 'tailRisk')}
                    isComputing={isPending}
                    isPanel
                    title={t('tailRisk')}
                >
                    {failureNotice ??
                        (result === null || isPending ? (
                            <PanelSkeleton />
                        ) : (
                            <DeferredPanel>
                                <TailRiskPanel result={result} />
                            </DeferredPanel>
                        ))}
                </ToolSection>

                <ToolSection
                    id={ToolSectionId.Drawdown}
                    info={panelDescription(toolText, 'drawdownDuration')}
                    isComputing={isPending}
                    isPanel
                    title={t('drawdown')}
                >
                    {failureNotice ??
                        (result === null || isPending ? (
                            <PanelSkeleton />
                        ) : (
                            <DeferredPanel>
                                <DrawdownDurationPanel result={result} />
                            </DeferredPanel>
                        ))}
                </ToolSection>

                <ToolSection
                    id={ToolSectionId.Resilience}
                    info={panelDescription(toolText, 'resilience')}
                    isComputing={isPending}
                    isPanel
                    title={t('resilience')}
                >
                    {failureNotice ??
                        (result === null || isPending ? (
                            <PanelSkeleton />
                        ) : (
                            <DeferredPanel>
                                <ResiliencePanel
                                    baseInputs={simInputs}
                                    result={result}
                                />
                            </DeferredPanel>
                        ))}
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

'use client';

import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';

import { EvalLadderScope } from '~/app/[locale]/(dashboard)/prop-calculator/_components/AppliedEvalLadderNotice';
import {
    useCalculatorActions,
    useCalculatorInputs,
} from '~/app/[locale]/(dashboard)/prop-calculator/_components/CalculatorProvider';
import { InputsSummary } from '~/app/[locale]/(dashboard)/prop-calculator/_components/InputsSummary';
import { PanelSkeleton } from '~/app/[locale]/(dashboard)/prop-calculator/_components/PanelSkeleton';
import { ToolId } from '~/app/[locale]/(dashboard)/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/prop-calculator/_components/ToolPageHeading';
import { ToolSection } from '~/app/[locale]/(dashboard)/prop-calculator/_components/ToolSection';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

const StrategyLabPanel = dynamic(
    () =>
        import('~/app/[locale]/(dashboard)/prop-calculator/_components/StrategyLabPanel'),
    { loading: () => <PanelSkeleton /> },
);

export function StrategyLabView() {
    const t = useTranslations('propToolPages.section.strategyLab');
    const { simInputs, state } = useCalculatorInputs();
    const actions = useCalculatorActions();
    return (
        <>
            <ToolPageHeading toolId={ToolId.StrategyLab} />
            <div className="app-prop-calculator__strategy-lab-page mb-10 flex flex-col gap-6">
                <InputsSummary evalLadderScope={EvalLadderScope.NotUsedHere} />
                <ToolSection
                    id={ToolSectionId.StrategyLab}
                    srOnlyHeading
                    title={t('comparison')}
                >
                    <StrategyLabPanel
                        activationDiscountPercent={
                            state.activationDiscountPercent
                        }
                        commissionPerRoundTrip={state.commissionPerRoundTrip}
                        evalDiscountPercent={state.evalDiscountPercent}
                        fundedHorizonDays={state.fundedHorizonDays}
                        labLink={state.labLink}
                        linkActivationDiscount={state.linkActivationDiscount}
                        liveTransferHazard={state.liveTransferHazard}
                        maxEvalDays={state.maxEvalDays}
                        minRetainedCushion={simInputs.minRetainedCushion}
                        monthlySubscriptionDiscountPercent={
                            state.monthlySubscriptionDiscountPercent
                        }
                        onAdd={actions.addLabScenario}
                        onRemove={actions.removeLabScenario}
                        onReset={actions.resetLabScenarios}
                        onUpdate={actions.updateLabScenario}
                        payoutRequestSize={simInputs.payoutRequestSize}
                        plan={simInputs.plan}
                        resetDiscountPercent={state.resetDiscountPercent}
                        rungSizing={simInputs.rungSizing}
                        scenarios={state.labScenarios}
                        seed={state.seed}
                    />
                </ToolSection>
            </div>
        </>
    );
}

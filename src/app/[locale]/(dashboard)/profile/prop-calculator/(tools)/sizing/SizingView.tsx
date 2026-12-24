'use client';

import { useTranslations } from 'next-intl';

import { useBankrollVariant } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollVariant';
import { useCalculatorInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { DeferredPanel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredPanel';
import { InputsSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary';
import OptimalRiskTable from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/OptimalRiskTable';
import { riskDollarsToPercent } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/riskConversion';
import SensitivityHeatmap from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SensitivityHeatmap';
import TakeProfitWhatIf from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/TakeProfitWhatIf';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { ToolSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolSection';
import { SizingMode } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import { CENTS_PER_DOLLAR, dollars } from '~/lib/prop-calculator';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

export function SizingView() {
    const t = useTranslations('propToolPages.section.sizing');
    const { simInputs, state } = useCalculatorInputs();
    const { rulebook } = useBankrollVariant();
    const roundBudgetCents = rulebook.bankroll.defaultRoundBudgetCents;

    return (
        <>
            <ToolPageHeading toolId={ToolId.Sizing} />
            <div className="mb-10 flex flex-col gap-6">
                <InputsSummary />

                <ToolSection
                    id={ToolSectionId.OptimalRisk}
                    isPanel
                    title={t('optimalRisk')}
                >
                    <OptimalRiskTable
                        bankroll={
                            roundBudgetCents === null
                                ? null
                                : dollars(roundBudgetCents / CENTS_PER_DOLLAR)
                        }
                        baseInputs={simInputs}
                        currentRiskPercent={
                            state.sizingMode === SizingMode.Percent
                                ? state.riskPercent
                                : riskDollarsToPercent(
                                      state.riskDollars,
                                      state.plan.accountSize,
                                  )
                        }
                        plan={state.plan}
                    />
                </ToolSection>

                <ToolSection
                    id={ToolSectionId.Sensitivity}
                    title={t('sensitivity')}
                >
                    <DeferredPanel>
                        <SensitivityHeatmap
                            baseInputs={simInputs}
                            currentRR={state.rrRatio}
                            currentWinrate={state.winrate}
                        />
                    </DeferredPanel>
                </ToolSection>

                <DeferredPanel>
                    <TakeProfitWhatIf />
                </DeferredPanel>
            </div>
        </>
    );
}

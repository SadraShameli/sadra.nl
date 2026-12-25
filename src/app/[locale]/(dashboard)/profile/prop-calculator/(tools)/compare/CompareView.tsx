'use client';

import { useTranslations } from 'next-intl';

import {
    useAvailableBankroll,
    useCalculatorActions,
    useCalculatorInputs,
    useObjectiveChoice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { CalculatorActionType } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import CopySplitSection from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CopySplitSection';
import { DeferredPanel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredPanel';
import FirmComparisonTable from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmComparisonTable';
import { InputsSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary';
import {
    objectiveChoiceNotes,
    ObjectiveNotes,
    ObjectiveSelect,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ObjectiveChip';
import PlanComparisonTable from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PlanComparisonTable';
import { RulebookHold } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/RulebookHold';
import {
    ScreenHourInputs,
    useScreenHourFilters,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ScreenHourFilters';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { ToolSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolSection';
import { FilterToolbar } from '~/components/FilterToolbar';
import { Card } from '~/components/ui/card';
import { useText } from '~/lib/i18n/useText';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

export function CompareView() {
    const t = useTranslations('propToolPages.section.compare');
    const engineText = useText('propEngine');
    const toolsText = useText('propTools');
    const { firms, planOptIns, simInputs, state } = useCalculatorInputs();
    const { dispatch } = useCalculatorActions();
    const choice = useObjectiveChoice();
    const { availableCents: bankrollCents, isPending: isBankrollPending } =
        useAvailableBankroll();
    const screenHourFilters = useScreenHourFilters();
    return (
        <>
            <ToolPageHeading toolId={ToolId.Compare} />
            <div className="app-prop-calculator__compare mb-10 flex flex-col gap-6">
                <InputsSummary />
                <Card className="app-prop-calculator__compare-toolbar gap-3 px-5 py-4">
                    <FilterToolbar label={t('toolbar')}>
                        <ObjectiveSelect
                            objective={state.objective}
                            onChange={(objective) =>
                                dispatch({
                                    objective,
                                    type: CalculatorActionType.SetObjective,
                                })
                            }
                        />
                        <ScreenHourInputs
                            idPrefix="comparison"
                            {...screenHourFilters}
                        />
                    </FilterToolbar>
                </Card>
                <ToolSection
                    description={t('plansWithin', {
                        firm: state.firm.displayName,
                    })}
                    id={ToolSectionId.PlanComparison}
                    isPanel
                    title={t('plans')}
                >
                    <PlanComparisonTable
                        activePlan={state.plan}
                        bankrollCents={bankrollCents}
                        baseInputs={simInputs}
                        firm={state.firm}
                        isBankrollPending={isBankrollPending}
                        objective={state.objective}
                        planOptIns={planOptIns}
                        screenHourFilters={screenHourFilters}
                    />
                </ToolSection>
                <ToolSection
                    id={ToolSectionId.FirmComparison}
                    isPanel
                    title={t('firms')}
                >
                    <DeferredPanel>
                        <FirmComparisonTable
                            activeFirmId={state.firm.id}
                            bankrollCents={bankrollCents}
                            baseInputs={simInputs}
                            firms={firms}
                            isBankrollPending={isBankrollPending}
                            objective={state.objective}
                            planOptIns={planOptIns}
                            screenHourFilters={screenHourFilters}
                            targetAccountSize={state.plan.accountSize}
                        />
                    </DeferredPanel>
                </ToolSection>
                <DeferredPanel>
                    <RulebookHold>
                        <CopySplitSection />
                    </RulebookHold>
                </DeferredPanel>
                <ObjectiveNotes
                    choiceNotes={objectiveChoiceNotes(
                        toolsText,
                        engineText,
                        choice,
                        state.objective,
                        state.objective,
                    )}
                />
            </div>
        </>
    );
}

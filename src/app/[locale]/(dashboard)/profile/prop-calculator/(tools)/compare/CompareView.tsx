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
    objectiveNote,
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
import { type ComparisonRequest } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useComparisonView';
import { ToolPanel } from '~/components/ToolPanel';
import { useText } from '~/lib/i18n/useText';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import { RankingSurface } from '~/lib/prop-calculator/advisor/actions';
import { RuinFirstFallback } from '~/lib/prop-calculator/economics';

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
    const { objective } = state;
    const request: ComparisonRequest = {
        bankrollCents,
        baseInputs: simInputs,
        isBankrollPending,
        objective,
        planOptIns,
        screenHourFilters,
    };
    const isNeedsBankroll =
        objective === SizingObjective.RuinFirst &&
        bankrollCents === null &&
        !isBankrollPending;
    return (
        <>
            <ToolPageHeading toolId={ToolId.Compare} />
            <div className="app-prop-calculator__compare flex flex-col gap-6">
                <InputsSummary />
                <ToolPanel title={t('sorting')}>
                    <ObjectiveSelect
                        note={
                            isNeedsBankroll
                                ? {
                                      isWarning: false,
                                      text: engineText.t(
                                          `economics.ruinFirstFallback.${RuinFirstFallback.NeedsBankroll}`,
                                      ),
                                  }
                                : objectiveNote(
                                      toolsText,
                                      engineText,
                                      choice,
                                      objective,
                                      RankingSurface.Compare,
                                  )
                        }
                        noteClassName="min-h-10.5 md:min-h-5"
                        objective={objective}
                        onChange={(next) =>
                            dispatch({
                                objective: next,
                                type: CalculatorActionType.SetObjective,
                            })
                        }
                    />
                    <ScreenHourInputs {...screenHourFilters} />
                </ToolPanel>
                <PlanComparisonTable
                    activePlan={state.plan}
                    firm={state.firm}
                    request={request}
                />
                <DeferredPanel>
                    <FirmComparisonTable
                        activeFirmId={state.firm.id}
                        firms={firms}
                        request={request}
                        targetAccountSize={state.plan.accountSize}
                    />
                </DeferredPanel>
                <DeferredPanel>
                    <RulebookHold>
                        <CopySplitSection />
                    </RulebookHold>
                </DeferredPanel>
            </div>
        </>
    );
}

'use client';

import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';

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

const PortfolioPanel = dynamic(
    () =>
        import('~/app/[locale]/(dashboard)/prop-calculator/_components/PortfolioPanel'),
    { loading: () => <PanelSkeleton /> },
);

export function PlannerView() {
    const t = useTranslations('propToolPages.section.planner');
    const { firms, planOptIns, simInputs, state } = useCalculatorInputs();
    const { setPortfolio } = useCalculatorActions();
    return (
        <>
            <ToolPageHeading toolId={ToolId.Planner} />
            <div className="app-prop-calculator__planner mb-10 flex flex-col gap-6">
                <InputsSummary />
                <ToolSection
                    id={ToolSectionId.Portfolio}
                    srOnlyHeading
                    title={t('portfolio')}
                >
                    <PortfolioPanel
                        baseInputs={simInputs}
                        currentFirm={state.firm}
                        currentPlan={state.plan}
                        firms={firms}
                        onPortfolioChange={setPortfolio}
                        planOptIns={planOptIns}
                        portfolio={state.portfolio}
                    />
                </ToolSection>
            </div>
        </>
    );
}

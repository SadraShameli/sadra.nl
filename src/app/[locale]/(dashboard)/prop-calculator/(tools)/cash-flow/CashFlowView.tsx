'use client';

import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';

import { useCalculatorInputs } from '~/app/[locale]/(dashboard)/prop-calculator/_components/CalculatorProvider';
import { InputsSummary } from '~/app/[locale]/(dashboard)/prop-calculator/_components/InputsSummary';
import { PanelSkeleton } from '~/app/[locale]/(dashboard)/prop-calculator/_components/PanelSkeleton';
import { ToolId } from '~/app/[locale]/(dashboard)/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/prop-calculator/_components/ToolPageHeading';
import { ToolSection } from '~/app/[locale]/(dashboard)/prop-calculator/_components/ToolSection';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

const CashFlowPanel = dynamic(
    () =>
        import('~/app/[locale]/(dashboard)/prop-calculator/_components/CashFlowPanel'),
    { loading: () => <PanelSkeleton /> },
);

export function CashFlowView() {
    const t = useTranslations('propToolPages.section.cashFlow');
    const { simInputs, state } = useCalculatorInputs();
    return (
        <>
            <ToolPageHeading toolId={ToolId.CashFlow} />
            <div className="app-prop-calculator__cash-flow mb-10 flex flex-col gap-6">
                <InputsSummary />
                <ToolSection
                    id={ToolSectionId.CashFlow}
                    srOnlyHeading
                    title={t('projection')}
                >
                    <CashFlowPanel
                        baseInputs={simInputs}
                        firmDisplayName={state.firm.displayName}
                        maxAccounts={state.firm.maxFundedAccounts(state.plan)}
                    />
                </ToolSection>
            </div>
        </>
    );
}

'use client';

import { useTranslations } from 'next-intl';

import {
    useCalculatorActions,
    useCalculatorInputs,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { InputsSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary';
import LadderLabPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/LadderLabPanel';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { ToolSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolSection';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

export function LadderLabView() {
    const t = useTranslations('propToolPages.section.ladderLab');
    const { simInputs, state } = useCalculatorInputs();
    const { setEvalDayPolicy } = useCalculatorActions();
    return (
        <>
            <ToolPageHeading toolId={ToolId.LadderLab} />
            <div className="app-prop-calculator__ladder-lab-page mb-10 flex flex-col gap-6">
                <InputsSummary />
                <ToolSection
                    id={ToolSectionId.LadderLabSection}
                    srOnlyHeading
                    title={t('search')}
                >
                    <LadderLabPanel
                        activePolicy={state.evalDayPolicy}
                        baseInputs={simInputs}
                        onApply={setEvalDayPolicy}
                    />
                </ToolSection>
            </div>
        </>
    );
}

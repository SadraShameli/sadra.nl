import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { ToolSection } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolSection';
import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { DetailList } from '~/components/DetailList';
import { type PageTab } from '~/components/PageTabs';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { serverText } from '~/lib/i18n/serverText';
import {
    ALL_FIRMS,
    type FirmId,
    type Plan,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';
import { describePlanRules } from '~/lib/prop-calculator/describe';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { RulesTabs } from './RulesTabs';

export enum RulesUrlParameter {
    Firm = 'rfirm',
}

const DEFAULT_RULES_FIRM_ID = defaultCalculatorState().firm.id;

export async function RulesView() {
    const engineText = await serverText('propEngine');
    const toolsText = await serverText('propTools');
    const noEvalPhase = toolsText.t('missingReason.noEvalPhase');
    const tabs: PageTab<FirmId>[] = ALL_FIRMS.map((firm) => ({
        content: (
            <FirmRules
                engineText={engineText}
                firm={firm}
                noEvalPhase={noEvalPhase}
            />
        ),
        label: firm.displayName,
        value: firm.id,
    }));
    return (
        <>
            <ToolPageHeading toolId={ToolId.Rules} />
            <RulesTabs
                className="app-prop-calculator__rules mb-10"
                defaultValue={DEFAULT_RULES_FIRM_ID}
                searchParameter={RulesUrlParameter.Firm}
                tabs={tabs}
            />
        </>
    );
}

function FirmRules({
    engineText,
    firm,
    noEvalPhase,
}: {
    engineText: EngineText;
    firm: TradingFirm;
    noEvalPhase: string;
}) {
    return (
        <ToolSection
            id={firmRulesSectionId(firm)}
            srOnlyHeading
            title={firm.displayName}
        >
            <div className="grid gap-4 lg:grid-cols-2 lg:[&>*:last-child:nth-child(odd)]:col-span-2">
                {firm.plans.map((plan) => (
                    <PlanRules
                        engineText={engineText}
                        key={serializePlanId(plan.id)}
                        noEvalPhase={noEvalPhase}
                        plan={plan}
                    />
                ))}
            </div>
        </ToolSection>
    );
}

function firmRulesSectionId(firm: TradingFirm): `rules-${FirmId}` {
    return `rules-${firm.id}`;
}

function PlanRules({
    engineText,
    noEvalPhase,
    plan,
}: {
    engineText: EngineText;
    noEvalPhase: string;
    plan: Plan;
}) {
    return (
        <article>
            <ToolPanel
                className="h-full gap-4"
                title={
                    <span className="flex flex-wrap items-center gap-2">
                        {plan.label}
                        {!plan.isPurchasable && (
                            <Badge asChild>
                                <span>
                                    {engineText.t(
                                        `core.planAvailability.${plan.availability}`,
                                    )}
                                </span>
                            </Badge>
                        )}
                    </span>
                }
                titleAs="h3"
            >
                <DetailList
                    className="tabular-nums"
                    items={describePlanRules(engineText, plan)
                        .flat()
                        .map((segment) => ({
                            id: segment.kind,
                            label: engineText.t(
                                `describe.segmentLabel.${segment.kind}`,
                            ),
                            value: (
                                <ValueOrMissing
                                    reason={noEvalPhase}
                                    value={segment.value}
                                />
                            ),
                        }))}
                />
            </ToolPanel>
        </article>
    );
}

'use client';

import { RulesUrlParameter } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/rules/RulesUrlParameter';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { type Plan, type TradingFirm } from '~/lib/prop-calculator';
import { routes } from '~/lib/site/routes';

import { describeFirstPayoutGate } from './firstPayoutGate';
import PlanStats from './PlanStats';
import { readablePlanName } from './readablePlanName';

interface FirmPlanSummaryProperties {
    readonly firm: Pick<TradingFirm, 'displayName' | 'id'>;
    readonly plan: Plan;
}

export function FirmPlanSummary({ firm, plan }: FirmPlanSummaryProperties) {
    const toolsText = useText('propTools');
    const engineText = useText('propEngine');
    const pagesText = useText('propToolPages');
    const { t } = toolsText;
    return (
        <div className="flex flex-col gap-3">
            <p>{readablePlanName(pagesText, plan)}</p>
            <PlanStats className="md:grid-cols-1" plan={plan} />
            <p>
                {t('comparison.firstPayout', {
                    conditions: describeFirstPayoutGate(
                        toolsText,
                        engineText,
                        plan,
                    ),
                })}
            </p>
            <Link
                className="text-ink underline underline-offset-4"
                href={{
                    pathname: routes.propCalculator.rules,
                    query: { [RulesUrlParameter.Firm]: firm.id },
                }}
            >
                {t('comparison.allRules', { firm: firm.displayName })}
            </Link>
        </div>
    );
}

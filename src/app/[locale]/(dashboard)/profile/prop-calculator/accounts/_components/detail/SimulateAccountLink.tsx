import { useMemo } from 'react';

import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SimulationFailureNotice';
import { overviewPlanOptInsOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { calculatorLinkForAccount } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/calculatorLinkForAccount';
import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    type Dollars,
    type Plan,
    serializePlanId,
} from '~/lib/prop-calculator';
import {
    type MeasuredRebuyLag,
    type RulebookParameters,
    type SizingStage,
} from '~/lib/prop-calculator/advisor';

import { DetailSection } from './DetailParts';

export function SimulateAccountLink({
    measuredRebuyLag = null,
    personalMaxRiskPerTrade,
    plan,
    rulebook,
    rulebookError,
    stage,
}: {
    readonly measuredRebuyLag?: MeasuredRebuyLag | null;
    readonly personalMaxRiskPerTrade: Dollars | null;
    readonly plan: Plan;
    readonly rulebook: RulebookParameters | undefined;
    readonly rulebookError: null | string;
    readonly stage: SizingStage;
}) {
    const { format, t } = useText('propAccountDetail');
    const { link, measuredLink } = useMemo(() => {
        if (rulebook === undefined) return { link: null, measuredLink: null };
        const linkWith = (lag: MeasuredRebuyLag | null) =>
            calculatorLinkForAccount({
                firmId: plan.id.firm,
                measuredRebuyLag: lag,
                optIns: overviewPlanOptInsOf(plan),
                personalMaxRiskPerTrade,
                planSerial: serializePlanId(plan.id),
                rulebook,
                stage,
            });
        return {
            link: linkWith(null),
            measuredLink:
                measuredRebuyLag === null ? null : linkWith(measuredRebuyLag),
        };
    }, [measuredRebuyLag, personalMaxRiskPerTrade, plan, rulebook, stage]);
    if (rulebook === undefined) {
        return rulebookError === null ? null : (
            <SimulationFailureNotice
                message={t('state.simulate.rulebookFailed', {
                    reason: rulebookError,
                })}
            />
        );
    }
    if (link === null) return null;
    return (
        <DetailSection
            actions={
                <>
                    <Button asChild size="sm" variant="outline">
                        <Link href={link.href}>
                            {t('state.simulate.button')}
                        </Link>
                    </Button>
                    {measuredLink !== null && (
                        <Button asChild size="sm" variant="outline">
                            <Link href={measuredLink.href}>
                                {t('state.simulate.withMeasuredLag')}
                            </Link>
                        </Button>
                    )}
                </>
            }
            id="simulate"
            title={t('state.section.simulate')}
        >
            <p className="text-sm text-ink-muted">
                {[
                    t('state.simulate.freshStart'),
                    ...link.flags.map((flag) =>
                        t(`state.simulate.flag.${flag}`),
                    ),
                    ...(measuredRebuyLag === null
                        ? []
                        : [
                              t('state.simulate.lag', {
                                  days: format.number(measuredRebuyLag.days, 1),
                                  samples: String(measuredRebuyLag.samples),
                              }),
                          ]),
                ].join(' ')}
            </p>
        </DetailSection>
    );
}

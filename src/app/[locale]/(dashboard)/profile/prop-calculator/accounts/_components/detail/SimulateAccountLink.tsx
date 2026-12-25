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
        return rulebookError === null ? (
            <p className="text-sm text-muted-foreground">
                {t('state.simulate.rulebookPending')}
            </p>
        ) : (
            <SimulationFailureNotice
                message={t('state.simulate.rulebookFailed', {
                    reason: rulebookError,
                })}
            />
        );
    }
    if (link === null) {
        return (
            <p className="text-sm text-muted-foreground">
                {t('state.simulate.live')}
            </p>
        );
    }
    return (
        <div className="flex flex-col gap-2">
            <div>
                <Button asChild variant="outline">
                    <Link href={link.href}>{t('state.simulate.button')}</Link>
                </Button>
            </div>
            <p className="text-xs text-muted-foreground">
                {t('state.simulate.freshStart')}
            </p>
            {measuredLink !== null && measuredRebuyLag !== null && (
                <>
                    <div>
                        <Button asChild variant="outline">
                            <Link href={measuredLink.href}>
                                {t('state.simulate.withMeasuredLag')}
                            </Link>
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {t('state.simulate.lag', {
                            days: format.number(measuredRebuyLag.days, 1),
                            samples: String(measuredRebuyLag.samples),
                        })}
                    </p>
                </>
            )}
            {link.flags.length > 0 && (
                <ul className="flex list-disc flex-col gap-1 pl-5 text-xs">
                    {link.flags.map((flag) => (
                        <li key={flag}>{t(`state.simulate.flag.${flag}`)}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}

import { DailyLossLimitKind, FirmId, type Plan } from '~/lib/prop-calculator';

import { type ToolPagesText } from './ToolPagesText';

const USUAL_VEST_SHARE = 0.95;

export function readablePlanName(pagesText: ToolPagesText, plan: Plan): string {
    const { format } = pagesText;
    return plan.id.firm === FirmId.Vest
        ? `${format.compactCurrency(plan.accountSize)} · ${vestPlanName(pagesText, plan)}`
        : format.planName(plan.label);
}

export function vestPlanName({ format, t }: ToolPagesText, plan: Plan): string {
    const share = plan.payoutSplit.schedule[0]?.tiers[0]?.traderShare ?? 0;
    return [
        t('rules.vestPlan', {
            drawdown: format.percent(
                plan.drawdown.amount / plan.accountSize,
                0,
            ),
            target: format.percent(plan.profitTarget / plan.accountSize, 0),
        }),
        ...(share === USUAL_VEST_SHARE
            ? []
            : [t('rules.vestSplit', { share: format.percent(share, 0) })]),
        ...(plan.evalDailyLossLimit.kind === DailyLossLimitKind.None
            ? [t('rules.noDailyLimit')]
            : []),
    ].join(', ');
}

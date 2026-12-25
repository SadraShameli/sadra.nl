import { describePayoutDayGate, type Plan } from '~/lib/prop-calculator';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type ToolsText } from './ToolsText';

const SMALLEST_NAMED_PROFIT = 1;

export function describeFirstPayoutGate(
    { format, t }: ToolsText,
    engineText: EngineText,
    plan: Plan,
): string {
    const perCycle = plan.minPayoutProfitPerCycle;
    const bufferBalance = plan.payoutBufferBalance();
    const parts = [
        hasNoDayGate(plan)
            ? t('firstPayoutGate.noMinDays')
            : describePayoutDayGate(engineText, plan),
        ...(plan.minPayoutProfit > 0
            ? [
                  t('firstPayoutGate.profit', {
                      amount: format.currency(plan.minPayoutProfit),
                  }),
              ]
            : []),
        ...(perCycle === null || perCycle <= 0
            ? []
            : [
                  perCycle < SMALLEST_NAMED_PROFIT
                      ? t('firstPayoutGate.newProfit')
                      : t('firstPayoutGate.perCycle', {
                            amount: format.wholeOrCentsCurrency(perCycle, {
                                compact: true,
                            }),
                        }),
              ]),
        ...(bufferBalance === null
            ? []
            : [
                  t('firstPayoutGate.balance', {
                      amount: format.currency(bufferBalance),
                  }),
              ]),
    ];
    return parts.join(' · ');
}

function hasNoDayGate({
    minDaysAfterPassForPayout,
    minDaysAfterPassForPayoutPerCycle,
}: Plan): boolean {
    return (
        minDaysAfterPassForPayout === 0 &&
        (minDaysAfterPassForPayoutPerCycle ?? 0) === 0
    );
}

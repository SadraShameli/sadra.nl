import { describePayoutDayGate, type Plan } from '~/lib/prop-calculator';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type ToolsText } from './ToolsText';

export function describeFirstPayoutGate(
    { format, t }: ToolsText,
    engineText: EngineText,
    plan: Plan,
): string {
    const perCycle = plan.minPayoutProfitPerCycle;
    const bufferBalance = plan.payoutBufferBalance();
    const parts = [
        describePayoutDayGate(engineText, plan),
        t('firstPayoutGate.profit', {
            amount: format.compactCurrency(plan.minPayoutProfit),
        }),
        ...(perCycle === null
            ? []
            : [
                  t('firstPayoutGate.perCycle', {
                      amount: format.wholeOrCentsCurrency(perCycle, {
                          compact: true,
                      }),
                  }),
              ]),
        ...(bufferBalance === null
            ? []
            : [
                  t('firstPayoutGate.balance', {
                      amount: format.compactCurrency(bufferBalance),
                  }),
              ]),
    ];
    return parts.join(' · ');
}

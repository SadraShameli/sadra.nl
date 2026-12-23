import {
    formatCompactCurrency,
    formatWholeOrCentsCurrency,
} from '~/lib/format';
import { describePayoutDayGate, type Plan } from '~/lib/prop-calculator';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export function describeFirstPayoutGate(
    engineText: EngineText,
    plan: Plan,
): string {
    const gate = `${describePayoutDayGate(engineText, plan)} · ${formatCompactCurrency(plan.minPayoutProfit)} profit`;
    const perCycle = plan.minPayoutProfitPerCycle;
    const withCycle =
        perCycle === null
            ? gate
            : `${gate} · ${formatWholeOrCentsCurrency(perCycle, { compact: true })}/cycle`;
    const bufferBalance = plan.payoutBufferBalance();
    return bufferBalance === null
        ? withCycle
        : `${withCycle} · balance at least ${formatCompactCurrency(bufferBalance)}`;
}

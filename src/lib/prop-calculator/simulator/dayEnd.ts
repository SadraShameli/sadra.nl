import { type AccountState } from '~/lib/prop-calculator/core/AccountState';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import { closeTradingDay } from '~/lib/prop-calculator/core/TradingDayLedger';
import { type TradingPhase } from '~/lib/prop-calculator/core/TradingPhase';

export interface DayRunResult {
    busted: boolean;
    closedForInactivity: boolean;
    traded: boolean;
}

export function endDay(
    plan: Plan,
    phase: TradingPhase,
    state: AccountState,
    isTraded: boolean,
): DayRunResult {
    const maxConsecutiveIdleDays = plan.maxConsecutiveIdleDaysFor(phase);
    const dayCloseResult = closeTradingDay(plan, phase, state, isTraded);
    if (plan.isBust(state, phase)) {
        return { busted: true, closedForInactivity: false, traded: isTraded };
    }
    if (dayCloseResult.closedForCalendarWeekInactivity) {
        return { busted: true, closedForInactivity: true, traded: isTraded };
    }
    return maxConsecutiveIdleDays !== null &&
        state.consecutiveIdleDays >= maxConsecutiveIdleDays
        ? { busted: true, closedForInactivity: true, traded: isTraded }
        : { busted: false, closedForInactivity: false, traded: isTraded };
}

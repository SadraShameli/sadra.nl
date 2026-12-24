import {
    computedDayPolicy,
    type DayPolicy,
    type DayStopRule,
    policySizingOf,
} from './DayPolicy';
import { type Fraction0to1 } from './lib/units';
import { type Plan } from './Plan';
import { type TradingPhase } from './TradingPhase';

export interface RoomDayPolicyOptions {
    readonly maxTrades: number;
    readonly phase: TradingPhase;
    readonly plan: Plan;
    readonly share: Fraction0to1;
    readonly stopRule?: DayStopRule;
}

export function roomDayPolicy(options: RoomDayPolicyOptions): DayPolicy {
    const { maxTrades, phase, plan, share, stopRule } = options;
    return computedDayPolicy(
        (state) => Math.max(0, share * plan.affordableRisk(state, phase, 0)),
        maxTrades,
        stopRule,
        policySizingOf(phase),
    );
}

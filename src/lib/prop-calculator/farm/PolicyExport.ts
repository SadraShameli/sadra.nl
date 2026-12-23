import { dollars } from '~/lib/prop-calculator/core/lib/units';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import { TradingPhase } from '~/lib/prop-calculator/core/TradingPhase';

import { farmDayPolicy, type FarmStage } from './FarmPolicy';

export interface RiskStep {
    readonly risk: number;
    readonly room: number;
}

export interface StageRiskTable {
    readonly dailyLossLimit: null | number;
    readonly drawdown: number;
    readonly giveUpBelowRoom: number;
    readonly risk: FarmStage['risk'];
    readonly steps: readonly RiskStep[];
}

const DRAWDOWNS_COVERED = 2;

export function stageRiskTable(
    plan: Plan,
    phase: TradingPhase,
    stage: FarmStage,
    roomStep: number,
): StageRiskTable {
    if (!(roomStep > 0)) {
        throw new RangeError(`The room step must be above zero: ${roomStep}`);
    }
    const start = plan.initialState();
    if (phase === TradingPhase.Funded) plan.beginFundedPhase(start);
    const dailyLossLimit = plan.resolvedDailyLossLimit(start, phase);
    const drawdown = plan.drawdownFor(phase).amount;
    const mostRoom = dailyLossLimit ?? drawdown * DRAWDOWNS_COVERED;
    const count = Math.floor(mostRoom / roomStep + Number.EPSILON);
    return {
        dailyLossLimit,
        drawdown,
        giveUpBelowRoom: stage.giveUpBelowRoom,
        risk: stage.risk,
        steps: Array.from({ length: count }, (_, index): RiskStep => {
            const room = (index + 1) * roomStep;
            return { risk: riskAt(plan, phase, stage, room), room };
        }),
    };
}

function riskAt(
    plan: Plan,
    phase: TradingPhase,
    stage: FarmStage,
    room: number,
): number {
    const state = plan.initialState();
    if (phase === TradingPhase.Funded) plan.beginFundedPhase(state);
    state.balance = dollars(state.threshold + room);
    const policy = farmDayPolicy(plan, phase, stage.risk, 1);
    const asked = policy.computeRisk?.(state, 0) ?? policy.ladder[0] ?? 0;
    return Math.min(asked, plan.affordableRisk(state, phase, 0));
}

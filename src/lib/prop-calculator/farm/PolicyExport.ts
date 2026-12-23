import {
    DailyLossLimitBreachEffect,
    type DailyLossLimitConfig,
    DailyLossLimitKind,
} from '~/lib/prop-calculator/core/DailyLossLimit';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import { TradingPhase } from '~/lib/prop-calculator/core/TradingPhase';

import { farmDayPolicy, FarmRiskKind, type FarmStage } from './FarmPolicy';

export interface RiskStep {
    readonly risk: number;
    readonly room: number;
}

export interface StageRiskTable {
    readonly dailyLossLimit: DailyLossLimitConfig;
    readonly drawdown: number;
    readonly giveUpBelowRoom: number;
    readonly risk: FarmStage['risk'];
    readonly steps: readonly RiskStep[];
}

const DRAWDOWNS_COVERED = 2;

export function riskAtRoom(table: StageRiskTable, room: number): number {
    const { risk, steps } = table;
    const last = steps.at(-1);
    if (last === undefined || room <= last.room) {
        return steps.findLast((step) => step.room <= room)?.risk ?? 0;
    }
    switch (risk.kind) {
        case FarmRiskKind.Even: {
            return Math.min(risk.dollars, room);
        }
        case FarmRiskKind.Room: {
            return risk.share * room;
        }
    }
}

export function stageRiskTable(
    plan: Plan,
    phase: TradingPhase,
    stage: FarmStage,
    roomStep: number,
): StageRiskTable {
    if (!(roomStep > 0)) {
        throw new RangeError(`The room step must be above zero: ${roomStep}`);
    }
    const drawdown = plan.drawdownFor(phase).amount;
    const count = Math.ceil((drawdown * DRAWDOWNS_COVERED) / roomStep);
    const unlimited = plan.withOverrides({
        evalDailyLossLimit: { kind: DailyLossLimitKind.None },
        evalDailyLossLimitBreach: DailyLossLimitBreachEffect.Lockout,
        fundedDailyLossLimit: { kind: DailyLossLimitKind.None },
        fundedDailyLossLimitBreach: DailyLossLimitBreachEffect.Lockout,
    });
    return {
        dailyLossLimit: plan.dailyLossLimitFor(phase),
        drawdown,
        giveUpBelowRoom: stage.giveUpBelowRoom,
        risk: stage.risk,
        steps: Array.from({ length: count }, (_, index): RiskStep => {
            const room = (index + 1) * roomStep;
            return { risk: riskOfRoom(unlimited, phase, stage, room), room };
        }),
    };
}

function riskOfRoom(
    plan: Plan,
    phase: TradingPhase,
    stage: FarmStage,
    room: number,
): number {
    const state = plan.initialState();
    if (phase === TradingPhase.Funded) plan.beginFundedPhase(state);
    state.balance = state.threshold + room;
    const policy = farmDayPolicy(plan, phase, stage.risk, 1);
    const asked = policy.computeRisk?.(state, 0) ?? policy.ladder[0] ?? 0;
    return Math.min(asked, plan.affordableRisk(state, phase, 0));
}

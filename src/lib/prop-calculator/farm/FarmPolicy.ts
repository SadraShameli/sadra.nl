import {
    type DayPolicy,
    flatDayPolicy,
    policySizingOf,
} from '~/lib/prop-calculator/core/DayPolicy';
import { type Fraction0to1 } from '~/lib/prop-calculator/core/lib/units';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import { roomDayPolicy } from '~/lib/prop-calculator/core/RoomDayPolicy';
import { type TradingPhase } from '~/lib/prop-calculator/core/TradingPhase';

export enum FarmRiskKind {
    Even = 'even',
    Room = 'room',
}

export type FarmRisk =
    | { readonly dollars: number; readonly kind: FarmRiskKind.Even }
    | { readonly kind: FarmRiskKind.Room; readonly share: Fraction0to1 };

export interface FarmStage {
    readonly giveUpBelowRoom: number;
    readonly risk: FarmRisk;
}

export function farmDayPolicy(
    plan: Plan,
    phase: TradingPhase,
    risk: FarmRisk,
    maxTrades: number,
): DayPolicy {
    switch (risk.kind) {
        case FarmRiskKind.Even: {
            return flatDayPolicy(
                risk.dollars,
                maxTrades,
                undefined,
                policySizingOf(phase),
            );
        }
        case FarmRiskKind.Room: {
            return roomDayPolicy({
                maxTrades,
                phase,
                plan,
                share: risk.share,
            });
        }
    }
}

export function farmRiskKey(risk: FarmRisk): string {
    const amount = risk.kind === FarmRiskKind.Even ? risk.dollars : risk.share;
    return `${risk.kind}:${amount}`;
}

export function farmStageKey(stage: FarmStage): string {
    return `${farmRiskKey(stage.risk)}:${stage.giveUpBelowRoom}`;
}

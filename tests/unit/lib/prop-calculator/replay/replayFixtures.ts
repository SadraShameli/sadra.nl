import {
    dollars,
    FirmId,
    InstrumentSymbol,
    type Plan,
    type PlanInit,
    points,
    StaticDrawdown,
    VestVariant,
} from '~/lib/prop-calculator';
import { ALL_FIRMS } from '~/lib/prop-calculator/firms';
import {
    type ReplayTrade,
    TradeReplay,
    type TradeReplayInit,
} from '~/lib/prop-calculator/replay';
import { type ReplaySimInputs } from '~/lib/prop-calculator/simulator';

export const MONDAY = '2024-01-08';

const MINUTES_PER_HOUR = 60;
const MS_PER_MINUTE = 60_000;

export function moneyPlan(overrides: Partial<PlanInit> = {}): Plan {
    const plan = ALL_FIRMS.find((firm) => firm.id === FirmId.Vest)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Vest,
        variant: VestVariant.Dd8NoDllTarget10Split95,
    });
    if (plan === undefined) throw new Error('no Vest plan');
    return plan.withOverrides({
        drawdown: new StaticDrawdown({ amount: dollars(1000) }),
        fundedDrawdown: new StaticDrawdown({ amount: dollars(1000) }),
        holdsOvernight: true,
        isSizedInContracts: false,
        profitTarget: dollars(1000),
        ...overrides,
    });
}

export function replayOf(
    trades: readonly ReplayTrade[],
    init: Partial<TradeReplayInit> = {},
): TradeReplay {
    return new TradeReplay({
        fallbackInstrument: InstrumentSymbol.NQ,
        trades,
        ...init,
    });
}

export function simInputs(
    plan: Plan,
    overrides: Partial<ReplaySimInputs> = {},
): ReplaySimInputs {
    return {
        fundedHorizonDays: 60,
        maxEvalDays: 60,
        plan,
        riskPerTrade: 100,
        rrRatio: 2,
        seed: 3,
        tradesPerDay: 50,
        trials: 50,
        winrate: 0.4,
        ...overrides,
    };
}

export function trade(
    entry: string,
    exit: string,
    resultR: number,
    overrides: Partial<ReplayTrade> = {},
): ReplayTrade {
    return {
        bestOpenR: Math.max(0, resultR),
        costAltR: null,
        costR: 0,
        entryTime: Date.parse(entry),
        exitTime: Date.parse(exit),
        instrument: null,
        resultR,
        stopLossR: 1,
        stopPoints: points(10),
        strategy: 'alpha',
        worstOpenR: Math.min(0, resultR),
        ...overrides,
    };
}

export function tradeOn(
    date: string,
    hour: number,
    resultR: number,
    overrides: Partial<ReplayTrade> & { minutes?: number } = {},
): ReplayTrade {
    const { minutes = MINUTES_PER_HOUR / 2, ...rest } = overrides;
    const entry = Date.parse(`${date}T${String(hour).padStart(2, '0')}:00:00Z`);
    return trade(
        new Date(entry).toISOString(),
        new Date(entry + minutes * MS_PER_MINUTE).toISOString(),
        resultR,
        rest,
    );
}

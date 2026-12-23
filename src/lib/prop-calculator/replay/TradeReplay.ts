import { type InstrumentSymbol } from '~/lib/prop-calculator/core/Instruments';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import {
    NEW_YORK_FUTURES_RESET,
    type SessionReset,
    sessionResetKey,
} from '~/lib/prop-calculator/core/SessionReset';
import { deriveSubSeed } from '~/lib/prop-calculator/rng';

import { ReplayCalendar } from './ReplayCalendar';
import { ReplayCursor } from './ReplayCursor';
import { ReplayTally } from './ReplayTally';
import { SessionClock } from './SessionClock';
import {
    DEFAULT_BLOCK_DAYS,
    historyDaysOf,
    type HistoryRange,
    type SessionTrade,
    sessionTradesOf,
} from './SessionTrades';
import { type ReplayTrade, TradeCostBasis, TradeFileError } from './TradeFile';

export enum TradeSpread {
    Copy = 'copy',
    Strategies = 'strategies',
    Turns = 'turns',
}

export interface CursorOptions {
    readonly plan: Plan;
    readonly seed: number;
    readonly startDay?: number;
    readonly stream?: number;
    readonly tally?: ReplayTally;
    readonly trial: number;
}

export interface TradeReplayInit {
    readonly blockDays?: number;
    readonly commissionPerContract?: number;
    readonly costBasis?: TradeCostBasis;
    readonly edgeShare?: number;
    readonly extraCostR?: number;
    readonly fallbackInstrument: InstrumentSymbol;
    readonly range?: HistoryRange;
    readonly roundsUpToOneContract?: boolean;
    readonly spread?: TradeSpread;
    readonly strategies?: readonly string[];
    readonly streams?: number;
    readonly trades: readonly ReplayTrade[];
}

const CALENDAR_SEED_OFFSET = 611_953;

export class TradeReplay {
    private readonly calendars = new Map<string, ReplayCalendar>();

    private readonly clocks = new Map<string, SessionClock>();

    private readonly sessions = new Map<string, SessionTrade[][]>();

    private readonly streamTrades: readonly (readonly ReplayTrade[])[];

    readonly blockDays: number;

    readonly commissionPerContract: number;

    readonly historyDays: number;

    readonly range: HistoryRange;

    readonly spread: TradeSpread;

    readonly streams: number;

    readonly trades: readonly ReplayTrade[];

    constructor(private readonly init: TradeReplayInit) {
        this.blockDays = init.blockDays ?? DEFAULT_BLOCK_DAYS;
        this.commissionPerContract = init.commissionPerContract ?? 0;
        this.spread = init.spread ?? TradeSpread.Copy;
        this.streams = init.streams ?? 1;
        const clock = this.clockFor(NEW_YORK_FUTURES_RESET);
        const chosen = chosenStrategies(init.trades, init.strategies);
        const { range } = init;
        const kept = chosen.filter((trade) => {
            if (range === undefined) return true;
            const session = clock.sessionOf(trade.entryTime);
            return session >= range.firstDay && session <= range.lastDay;
        });
        this.trades = adjustedTrades(kept, init);
        this.range = range ?? rangeOf(this.trades, clock);
        this.historyDays = historyDaysOf(this.range);
        this.streamTrades = splitStreams(
            this.trades,
            this.spread,
            this.streams,
        );
    }

    private calendarFor(seed: number, trial: number): ReplayCalendar {
        const key = `${seed}:${trial}`;
        const known = this.calendars.get(key);
        if (known !== undefined) return known;
        const calendar = new ReplayCalendar(
            this.historyDays,
            this.blockDays,
            deriveSubSeed(seed + CALENDAR_SEED_OFFSET, trial, 0),
        );
        this.calendars.set(key, calendar);
        return calendar;
    }

    private clockFor(reset: SessionReset): SessionClock {
        const key = sessionResetKey(reset);
        const known = this.clocks.get(key);
        if (known !== undefined) return known;
        const clock = new SessionClock(reset);
        this.clocks.set(key, clock);
        return clock;
    }

    private sessionsFor(plan: Plan, stream: number): SessionTrade[][] {
        const key = [
            sessionResetKey(plan.sessionReset),
            plan.holdsOvernight,
            plan.isSizedInContracts,
            stream,
        ].join('|');
        const known = this.sessions.get(key);
        if (known !== undefined) return known;
        const sessions = sessionTradesOf({
            clock: this.clockFor(plan.sessionReset),
            fallbackInstrument: this.init.fallbackInstrument,
            holdsOvernight: plan.holdsOvernight,
            isSizedInContracts: plan.isSizedInContracts,
            planLabel: plan.label,
            range: this.range,
            trades: this.streamTrades[stream] ?? [],
        });
        this.sessions.set(key, sessions);
        return sessions;
    }

    get strategies(): readonly string[] {
        return strategiesOf(this.trades);
    }

    cursor(options: CursorOptions): ReplayCursor {
        const {
            plan,
            seed,
            startDay = 0,
            stream = 0,
            tally = new ReplayTally(),
            trial,
        } = options;
        return new ReplayCursor({
            calendar: this.calendarFor(seed, trial),
            commissionPerContract: this.commissionPerContract,
            roundsUpToOneContract: this.init.roundsUpToOneContract ?? false,
            sessions: this.sessionsFor(plan, stream % this.streams),
            startDay,
            tally,
        });
    }

    mostEntriesInOneDay(plan: Plan): number {
        let most = 1;
        for (let stream = 0; stream < this.streams; stream++) {
            for (const session of this.sessionsFor(plan, stream)) {
                most = Math.max(most, session.length);
            }
        }
        return most;
    }
}

export function strategiesOf(trades: readonly ReplayTrade[]): string[] {
    return [...new Set(trades.map((trade) => trade.strategy))].toSorted(
        (a, b) => a.localeCompare(b),
    );
}

function adjustedTrades(
    trades: readonly ReplayTrade[],
    init: TradeReplayInit,
): readonly ReplayTrade[] {
    const {
        costBasis = TradeCostBasis.Measured,
        edgeShare = 1,
        extraCostR = 0,
    } = init;
    const isUnchanged = edgeShare === 1 && extraCostR === 0;
    if (isUnchanged && costBasis === TradeCostBasis.Measured) return trades;
    const meanGross = meanGrossByStrategy(trades);
    return trades.map((trade) => {
        const costR = costOf(trade, costBasis) + extraCostR;
        const haircut = (1 - edgeShare) * (meanGross.get(trade.strategy) ?? 0);
        const shift = trade.costR - costR - haircut;
        return {
            ...trade,
            bestOpenR: trade.bestOpenR + shift,
            costR,
            resultR: trade.resultR + shift,
            worstOpenR: trade.worstOpenR + shift,
        };
    });
}

function chosenStrategies(
    trades: readonly ReplayTrade[],
    strategies: readonly string[] | undefined,
): readonly ReplayTrade[] {
    if (strategies === undefined) return trades;
    const known = strategiesOf(trades);
    const missing = strategies.filter((name) => !known.includes(name));
    if (missing.length > 0) {
        throw new TradeFileError(
            `The trade file has no strategy ${missing.join(', ')}. It has: ${known.join(', ')}`,
        );
    }
    return trades.filter((trade) => strategies.includes(trade.strategy));
}

function costOf(trade: ReplayTrade, basis: TradeCostBasis): number {
    switch (basis) {
        case TradeCostBasis.Alternative: {
            if (trade.costAltR === null) {
                throw new TradeFileError(
                    'The alternative cost basis needs a cost_alt_r value on every trade',
                );
            }
            return trade.costAltR;
        }
        case TradeCostBasis.Measured: {
            return trade.costR;
        }
    }
}

function meanGrossByStrategy(
    trades: readonly ReplayTrade[],
): ReadonlyMap<string, number> {
    const totals = new Map<string, { count: number; sum: number }>();
    for (const trade of trades) {
        const total = totals.get(trade.strategy) ?? { count: 0, sum: 0 };
        total.count += 1;
        total.sum += trade.resultR + trade.costR;
        totals.set(trade.strategy, total);
    }
    return new Map(
        [...totals].map(([name, { count, sum }]) => [name, sum / count]),
    );
}

function rangeOf(
    trades: readonly ReplayTrade[],
    clock: SessionClock,
): HistoryRange {
    const first = trades.at(0);
    const last = trades.at(-1);
    if (first === undefined || last === undefined) {
        throw new TradeFileError(
            'No trade is left after the strategy and date filters',
        );
    }
    return {
        firstDay: clock.sessionOf(first.entryTime),
        lastDay: clock.sessionOf(last.entryTime),
    };
}

function splitStreams(
    trades: readonly ReplayTrade[],
    spread: TradeSpread,
    streams: number,
): readonly (readonly ReplayTrade[])[] {
    const slots = Array.from({ length: streams }, (_, slot) => slot);
    switch (spread) {
        case TradeSpread.Copy: {
            return slots.map(() => trades);
        }
        case TradeSpread.Strategies: {
            const names = strategiesOf(trades);
            if (streams > names.length) {
                throw new TradeFileError(
                    `Cannot spread ${names.length} strategies over ${streams} streams: every stream needs at least one`,
                );
            }
            return slots.map((slot) =>
                trades.filter(
                    (trade) => names.indexOf(trade.strategy) % streams === slot,
                ),
            );
        }
        case TradeSpread.Turns: {
            return slots.map((slot) =>
                trades.filter((_, index) => index % streams === slot),
            );
        }
    }
}

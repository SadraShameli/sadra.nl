import { type InstrumentSymbol } from '~/lib/prop-calculator/core/Instruments';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import {
    NEW_YORK_FUTURES_RESET,
    type SessionReset,
    sessionResetKey,
} from '~/lib/prop-calculator/core/SessionReset';

import { cutEdge, EdgeShape } from './EdgeCut';
import { ReplayCalendars } from './ReplayCalendar';
import { ReplayCursor } from './ReplayCursor';
import { type ReplayDiary } from './ReplayDiary';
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
    readonly diary?: ReplayDiary;
    readonly giveUpBelowRoom?: number;
    readonly plan: Plan;
    readonly seed: number;
    readonly startDay?: number;
    readonly stream?: number;
    readonly tally?: ReplayTally;
    readonly trial: number;
}

export interface TradeReplayInit {
    readonly blockDays?: number;
    readonly calendars?: ReplayCalendars;
    readonly commissionPerContract?: number;
    readonly costBasis?: TradeCostBasis;
    readonly edgeShape?: EdgeShape;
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

export class TradeReplay {
    private readonly calendars: ReplayCalendars;

    private readonly clocks = new Map<string, SessionClock>();

    private readonly mostEntries = new Map<SessionTrade[][], number>();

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
        this.calendars = init.calendars ?? new ReplayCalendars();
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
        if (this.trades.length === 0) {
            throw new TradeFileError(
                'No trade is left after the strategy and date filters',
            );
        }
        this.range = range ?? historyRangeOf(init.trades, clock);
        this.historyDays = historyDaysOf(this.range);
        this.streamTrades = splitStreams(
            this.trades,
            this.spread,
            this.streams,
        );
    }

    private clockFor(reset: SessionReset): SessionClock {
        const key = sessionResetKey(reset);
        const known = this.clocks.get(key);
        if (known !== undefined) return known;
        const clock = new SessionClock(reset);
        this.clocks.set(key, clock);
        return clock;
    }

    private mostEntriesOf(plan: Plan, stream: number): number {
        const sessions = this.sessionsFor(plan, stream);
        const known = this.mostEntries.get(sessions);
        if (known !== undefined) return known;
        const most = Math.max(0, ...sessions.map(({ length }) => length));
        this.mostEntries.set(sessions, most);
        return most;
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
            diary = null,
            giveUpBelowRoom = 0,
            plan,
            seed,
            startDay = 0,
            stream = 0,
            tally = new ReplayTally(),
            trial,
        } = options;
        return new ReplayCursor({
            calendar: this.calendars.get({
                blockDays: this.blockDays,
                historyDays: this.historyDays,
                seed,
                trial,
            }),
            commissionPerContract: this.commissionPerContract,
            diary,
            giveUpBelowRoom,
            roundsUpToOneContract: this.init.roundsUpToOneContract ?? false,
            seed,
            sessions: this.sessionsFor(plan, stream % this.streams),
            startDay,
            tally,
            trial,
        });
    }

    mostEntriesInOneDay(plan: Plan): number {
        let most = 1;
        for (let stream = 0; stream < this.streams; stream++) {
            most = Math.max(most, this.mostEntriesOf(plan, stream));
        }
        return most;
    }
}

export function historyRangeOf(
    trades: readonly ReplayTrade[],
    clock: SessionClock,
): HistoryRange {
    const first = trades.at(0);
    const last = trades.at(-1);
    if (first === undefined || last === undefined) {
        throw new TradeFileError('The trade file has no trades');
    }
    return {
        firstDay: clock.sessionOf(first.entryTime),
        lastDay: clock.sessionOf(last.entryTime),
    };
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
        edgeShape = EdgeShape.FewerWins,
        edgeShare = 1,
        extraCostR = 0,
    } = init;
    const isFileCost =
        extraCostR === 0 && costBasis === TradeCostBasis.Measured;
    const priced = isFileCost
        ? trades
        : trades.map((trade) => {
              const costR = costOf(trade, costBasis) + extraCostR;
              const shift = trade.costR - costR;
              return {
                  ...trade,
                  bestOpenR: trade.bestOpenR + shift,
                  costR,
                  resultR: trade.resultR + shift,
                  stopLossR: 1 + costR,
                  worstOpenR: trade.worstOpenR + shift,
              };
          });
    return cutEdge(priced, edgeShape, edgeShare);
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

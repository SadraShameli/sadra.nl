import { SESSION_DAYS_PER_CALENDAR_WEEK } from '~/lib/prop-calculator/core/constants';
import {
    INSTRUMENTS,
    InstrumentSymbol,
} from '~/lib/prop-calculator/core/Instruments';
import {
    isoDateOfDay,
    weekdaysInRange,
} from '~/lib/prop-calculator/core/lib/isoDate';
import { points } from '~/lib/prop-calculator/core/lib/units';
import { type PositionSizingConfig } from '~/lib/prop-calculator/core/PositionSizing';

import { type TradeTurn } from './EdgeCut';
import { type SessionClock } from './SessionClock';
import { type ReplayTrade, TradeFileError } from './TradeFile';

export interface HistoryRange {
    readonly firstDay: number;
    readonly lastDay: number;
}

export interface SessionTrade {
    readonly bestOpenR: number;
    readonly costR: number;
    readonly entryTime: number;
    readonly exitTime: number;
    readonly positionSizing: null | PositionSizingConfig;
    readonly resultR: number;
    readonly sessionsHeld: number;
    readonly stopLossR: number;
    readonly strategy: string;
    readonly turn: TradeTurn | undefined;
    readonly worstOpenR: number;
}

export interface SessionTradesOptions {
    readonly clock: SessionClock;
    readonly fallbackInstrument: InstrumentSymbol;
    readonly holdsOvernight: boolean;
    readonly isSizedInContracts: boolean;
    readonly planLabel: string;
    readonly range: HistoryRange;
    readonly trades: readonly ReplayTrade[];
}

const INSTRUMENT_BY_NAME = new Map<string, InstrumentSymbol>(
    Object.values(InstrumentSymbol).map((symbol) => [symbol, symbol]),
);

export function historyDaysOf(range: HistoryRange): number {
    return weekdaysInRange(range.firstDay, range.lastDay + 1);
}

export function sessionTradesOf(
    options: SessionTradesOptions,
): SessionTrade[][] {
    const { clock, range, trades } = options;
    const sessions = Array.from(
        { length: historyDaysOf(range) },
        (): SessionTrade[] => [],
    );
    const heldOver = new Map<string, number>();
    for (const trade of trades) {
        const entrySession = clock.sessionOf(trade.entryTime);
        const exitSession = clock.sessionOf(trade.exitTime);
        const sessionsHeld = weekdaysInRange(entrySession, exitSession);
        if (sessionsHeld > 0 && !options.holdsOvernight) {
            heldOver.set(
                trade.strategy,
                (heldOver.get(trade.strategy) ?? 0) + 1,
            );
            continue;
        }
        const index = Math.min(
            weekdaysInRange(range.firstDay, entrySession),
            sessions.length - 1,
        );
        sessions[index]?.push({
            bestOpenR: trade.bestOpenR,
            costR: trade.costR,
            entryTime: timeInSession(trade.entryTime, entrySession),
            exitTime: timeInSession(trade.exitTime, exitSession),
            positionSizing: options.isSizedInContracts
                ? positionSizingOf(trade, options)
                : null,
            resultR: trade.resultR,
            sessionsHeld,
            stopLossR: trade.stopLossR,
            strategy: trade.strategy,
            turn: trade.turn,
            worstOpenR: trade.worstOpenR,
        });
    }
    if (heldOver.size > 0) {
        const parts = [...heldOver].map(
            ([strategy, count]) => `${strategy} (${count})`,
        );
        throw new TradeFileError(
            `${options.planLabel} must be flat at the end of every session, but the trade file holds trades over it: ${parts.join(', ')}. Leave those strategies out with --strategies, or give them a daily exit first`,
        );
    }
    return sessions;
}

const MS_PER_DAY = 86_400_000;

function positionSizingOf(
    trade: ReplayTrade,
    options: SessionTradesOptions,
): PositionSizingConfig {
    const symbol =
        trade.instrument === null
            ? options.fallbackInstrument
            : INSTRUMENT_BY_NAME.get(trade.instrument);
    if (symbol === undefined) {
        throw new TradeFileError(
            `${options.planLabel} is sized in whole contracts, but ${trade.strategy} trades ${trade.instrument ?? ''} (${isoDateOfDay(Math.floor(trade.entryTime / MS_PER_DAY))}), which has no contract here. Modeled contracts: ${Object.keys(INSTRUMENTS).join(', ')}`,
        );
    }
    return {
        instrument: INSTRUMENTS[symbol],
        stopPoints: points(trade.stopPoints),
    };
}

function timeInSession(time: number, session: number): number {
    return time - session * MS_PER_DAY;
}

export const DEFAULT_BLOCK_DAYS = SESSION_DAYS_PER_CALENDAR_WEEK * 4;

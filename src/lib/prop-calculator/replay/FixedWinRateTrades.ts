import { isWeekendDay } from '~/lib/prop-calculator/core/lib/isoDate';
import { mulberry32 } from '~/lib/prop-calculator/rng';

import {
    type ReplayTrade,
    TRADE_FILE_REQUIRED_COLUMNS,
    TradeFileError,
} from './TradeFile';

export interface FixedWinRateTradesOptions {
    readonly days: number;
    readonly firstDay: number;
    readonly rrRatio: number;
    readonly seed: number;
    readonly stopPoints: number;
    readonly tradesPerDay: number;
    readonly winrate: number;
}

const MS_PER_DAY = 86_400_000;
const MS_PER_MINUTE = 60_000;
const FIRST_ENTRY_MINUTE = 14 * 60;
const MINUTES_BETWEEN_ENTRIES = 10;
const MINUTES_HELD = 5;
const MAX_TRADES_PER_DAY = 36;

export function fixedWinRateTrades(
    options: FixedWinRateTradesOptions,
): ReplayTrade[] {
    const { days, firstDay, rrRatio, seed, stopPoints, tradesPerDay, winrate } =
        options;
    if (tradesPerDay > MAX_TRADES_PER_DAY) {
        throw new TradeFileError(
            `A generated file holds at most ${MAX_TRADES_PER_DAY} trades a day, got ${tradesPerDay}`,
        );
    }
    const count = days * tradesPerDay;
    const outcomes = shuffledOutcomes(count, Math.round(count * winrate), seed);
    const trades: ReplayTrade[] = [];
    let day = firstDay;
    for (let session = 0; session < days; session++) {
        while (isWeekendDay(day)) day += 1;
        for (let slot = 0; slot < tradesPerDay; slot++) {
            const isWon = outcomes[session * tradesPerDay + slot] === true;
            const resultR = isWon ? rrRatio : -1;
            const entryTime =
                day * MS_PER_DAY +
                (FIRST_ENTRY_MINUTE + slot * MINUTES_BETWEEN_ENTRIES) *
                    MS_PER_MINUTE;
            trades.push({
                bestOpenR: Math.max(0, resultR),
                costAltR: null,
                costR: 0,
                entryTime,
                exitTime: entryTime + MINUTES_HELD * MS_PER_MINUTE,
                instrument: null,
                resultR,
                stopLossR: 1,
                stopPoints,
                strategy: 'fixed_win_rate',
                worstOpenR: Math.min(0, resultR),
            });
        }
        day += 1;
    }
    return trades;
}

export function tradeFileText(trades: readonly ReplayTrade[]): string {
    const rows = trades.map((trade) =>
        [
            trade.strategy,
            new Date(trade.entryTime).toISOString(),
            new Date(trade.exitTime).toISOString(),
            trade.resultR,
            trade.worstOpenR,
            trade.bestOpenR,
            trade.stopPoints,
            trade.costR,
        ].join(','),
    );
    return `${[TRADE_FILE_REQUIRED_COLUMNS.join(','), ...rows].join('\n')}\n`;
}

function shuffledOutcomes(
    count: number,
    wins: number,
    seed: number,
): boolean[] {
    const rng = mulberry32(seed);
    const outcomes = Array.from({ length: count }, (_, index) => index < wins);
    for (let index = count - 1; index > 0; index--) {
        const other = Math.floor(rng() * (index + 1));
        const isSwapped = outcomes[index] === true;
        outcomes[index] = outcomes[other] === true;
        outcomes[other] = isSwapped;
    }
    return outcomes;
}

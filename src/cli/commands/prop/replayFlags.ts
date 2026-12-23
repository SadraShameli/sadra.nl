import type { ArgsDef } from 'citty';

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { z } from 'zod';

import {
    readFraction,
    readNonNegativeNumber,
    readPositiveInteger,
    type TradingInputs,
} from '~/cli/commands/prop/shared';
import { formatPercent } from '~/lib/format';
import {
    dayNumberOf,
    InstrumentSymbol,
    isoDateOfDay,
} from '~/lib/prop-calculator';
import {
    DEFAULT_BLOCK_DAYS,
    parseTradeFile,
    type ReplayTrade,
    strategiesOf,
    TRADE_FILE_OPTIONAL_COLUMNS,
    TRADE_FILE_REQUIRED_COLUMNS,
    TradeCostBasis,
    TradeReplay,
    TradeSpread,
} from '~/lib/prop-calculator/replay';

export interface ReplayArguments {
    'block-days': string;
    commission: string;
    'edge-share': string;
    'extra-cost-r': string;
    instrument: InstrumentSymbol;
    strategies?: string;
    'trade-cost': string;
    trades?: string;
    'trades-from'?: string;
    'trades-to'?: string;
}

export interface ReplayRun {
    readonly isLadderCapExplicit: boolean;
    readonly isStopExplicit: boolean;
    readonly replay: TradeReplay;
    readonly source: TradeFileSource;
}

export interface TradeStreams {
    readonly spread: TradeSpread;
    readonly streams: number;
}

interface TradeFileSource {
    readonly path: string;
    readonly sha256: string;
}

class ReplayFlagConflict extends Error {}

const ONE_STREAM: TradeStreams = { spread: TradeSpread.Copy, streams: 1 };

const FLAGS_REPLACED_BY_THE_FILE = [
    'bankroll',
    'edge-anchor-rr',
    'edge-model',
    'funded-rr',
    'funded-tpd',
    'idle-day-probability',
    'live-transfer-hazard',
    'loss-threshold',
    'path-granularity',
    'percent',
    'rr',
    'rr-candidates',
    'splits',
    'stop-points',
    'total-risk',
    'winrate',
] as const;

export const replayArguments = {
    'block-days': {
        default: String(DEFAULT_BLOCK_DAYS),
        description:
            'With --trades: length in trading days of the blocks of real history a run is put together from; days inside a block keep their order, so losing streaks survive',
        type: 'string',
    },
    'edge-share': {
        default: '1',
        description:
            "With --trades: share [0,1] of each strategy's mean result before cost that is kept; the rest is taken off every trade, costs stay whole (0.5 is half the edge, 0 is none)",
        type: 'string',
    },
    'extra-cost-r': {
        default: '0',
        description:
            'With --trades: extra cost in R taken off every trade on top of the cost in the file (slippage stress)',
        type: 'string',
    },
    strategies: {
        description:
            'With --trades: only these strategies of the file, comma separated (default: all)',
        type: 'string',
    },
    'trade-cost': {
        default: TradeCostBasis.Measured,
        description: `With --trades: ${TradeCostBasis.Measured} keeps cost_r, ${TradeCostBasis.Alternative} replaces it by cost_alt_r`,
        options: Object.values(TradeCostBasis),
        type: 'enum',
    },
    trades: {
        description: `Trade file (CSV) to replay instead of drawing from a win rate. Columns: ${TRADE_FILE_REQUIRED_COLUMNS.join(', ')}; optional: ${TRADE_FILE_OPTIONAL_COLUMNS.join(', ')}. Times carry an offset, 1R is the stop distance, and the R columns are after cost_r. --commission is then money per contract and round trip, taken on top. All trades of a day are taken unless --tpd or --stop is given`,
        type: 'string',
    },
    'trades-from': {
        description:
            'With --trades: first session date to use (YYYY-MM-DD); days without a trade from here on are idle days (default: the first trade)',
        type: 'string',
    },
    'trades-to': {
        description:
            'With --trades: last session date to use (YYYY-MM-DD; default: the last trade)',
        type: 'string',
    },
} satisfies ArgsDef;

export function readReplayRun(
    arguments_: ReplayArguments,
    rawArguments: readonly string[],
    streams: TradeStreams = ONE_STREAM,
): null | ReplayRun {
    const path = arguments_.trades;
    if (path === undefined || path === '') {
        const orphan = Object.keys(replayArguments).find((name) =>
            isFlagExplicit(rawArguments, name),
        );
        if (orphan === undefined) return null;
        throw new ReplayFlagConflict(`--${orphan} needs --trades`);
    }
    const replaced = FLAGS_REPLACED_BY_THE_FILE.filter((name) =>
        isFlagExplicit(rawArguments, name),
    );
    if (replaced.length > 0) {
        throw new ReplayFlagConflict(
            `${replaced.map((name) => `--${name}`).join(', ')} cannot be combined with --trades: the trades, their days, stops and overlaps come from the file. For a budget over shared days use prop bankroll project or prop bankroll farm with --trades`,
        );
    }
    const text = readFileSync(path, 'utf8');
    const trades = parseTradeFile(text, path);
    return {
        isLadderCapExplicit: isFlagExplicit(rawArguments, 'tpd'),
        isStopExplicit: isFlagExplicit(rawArguments, 'stop'),
        replay: new TradeReplay({
            blockDays: readPositiveInteger(
                arguments_['block-days'],
                'block-days',
            ),
            commissionPerContract: readNonNegativeNumber(
                arguments_.commission,
                'commission',
            ),
            costBasis: z.enum(TradeCostBasis).parse(arguments_['trade-cost']),
            edgeShare: readFraction(arguments_['edge-share'], 'edge-share'),
            extraCostR: readNonNegativeNumber(
                arguments_['extra-cost-r'],
                'extra-cost-r',
            ),
            fallbackInstrument: arguments_.instrument,
            range: readRange(arguments_, trades),
            strategies: arguments_.strategies
                ?.split(',')
                .map((name) => name.trim()),
            trades,
            ...streams,
        }),
        source: {
            path,
            sha256: createHash('sha256').update(text).digest('hex'),
        },
    };
}

export function replayHeaderLines(run: ReplayRun): readonly string[] {
    const { replay } = run;
    const count = replay.trades.length;
    const wins = replay.trades.filter((trade) => trade.resultR > 0).length;
    const meanR =
        replay.trades.reduce((sum, trade) => sum + trade.resultR, 0) / count;
    const { firstDay, lastDay } = replay.range;
    return [
        `  replay of ${count} trades by ${replay.strategies.length} strateg${replay.strategies.length === 1 ? 'y' : 'ies'}, ${isoDateOfDay(firstDay)} to ${isoDateOfDay(lastDay)} (${replay.historyDays} trading days), ${formatPercent(wins / count)} winners, mean ${meanR.toFixed(3)}R after cost`,
        `  days drawn in blocks of ${replay.blockDays}; a standard error below is the error of the drawing, not of the ${(replay.historyDays / replay.blockDays).toFixed(0)} blocks of history behind it`,
        '  open losses of overlapping trades are counted at their worst together, because the file has no order inside a trade: this errs towards losing the account',
    ];
}

export function replayTallyLine(replay: TradeReplay): string {
    const { belowOneContract, noRoom, placed } = replay.tally;
    const seen = belowOneContract + noRoom + placed;
    const share = (count: number): string =>
        formatPercent(seen === 0 ? 0 : count / seen);
    return `  signals taken ${share(placed)}, skipped because one contract is more than the risk ${share(belowOneContract)}, skipped for want of room ${share(noRoom)}`;
}

export function withReplay(
    inputs: TradingInputs,
    run: null | ReplayRun,
): TradingInputs {
    return run === null ? inputs : inputs.replaying(run);
}

function isFlagExplicit(
    rawArguments: readonly string[],
    name: string,
): boolean {
    const camel = name.replaceAll(/-([a-z])/g, (_, letter: string) =>
        letter.toUpperCase(),
    );
    return rawArguments.some((argument) =>
        [name, camel].some(
            (spelling) =>
                argument === `--${spelling}` ||
                argument.startsWith(`--${spelling}=`),
        ),
    );
}

function readRange(
    arguments_: ReplayArguments,
    trades: readonly ReplayTrade[],
): undefined | { firstDay: number; lastDay: number } {
    const from = arguments_['trades-from'];
    const to = arguments_['trades-to'];
    if (from === undefined && to === undefined) return undefined;
    const whole = new TradeReplay({
        fallbackInstrument: InstrumentSymbol.NQ,
        strategies: strategiesOf(trades),
        trades,
    }).range;
    const firstDay = from === undefined ? whole.firstDay : dayNumberOf(from);
    const lastDay = to === undefined ? whole.lastDay : dayNumberOf(to);
    if (firstDay >= lastDay) {
        throw new ReplayFlagConflict(
            '--trades-from must be before --trades-to',
        );
    }
    return { firstDay, lastDay };
}

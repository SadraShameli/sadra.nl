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
import { formatCurrency, formatPercent } from '~/lib/format';
import {
    dayNumberOf,
    InstrumentSymbol,
    isoDateOfDay,
} from '~/lib/prop-calculator';
import {
    DEFAULT_BLOCK_DAYS,
    type EdgeReport,
    edgeReportsOf,
    EdgeShape,
    parseTradeFile,
    type ReplayTally,
    type ReplayTrade,
    type SignalShares,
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
    'edge-shape': string;
    'edge-share': string;
    'extra-cost-r': string;
    instrument: InstrumentSymbol;
    'round-up-to-one-contract': boolean;
    strategies?: string;
    'trade-cost': string;
    trades?: string;
    'trades-from'?: string;
    'trades-to'?: string;
}

export interface ReplayRun {
    readonly edgeShare: number;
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

const NET_LABELS = [
    'EV per attempt (',
    'gross payout',
    'monthly net',
    'net',
    'payout / funded acct',
];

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
    'edge-shape': {
        default: EdgeShape.FewerWins,
        description: `With --edge-share below 1, how the edge is cut; costs stay whole. ${EdgeShape.FewerWins} (default) turns winners into full stops, drawn anew in each trial and bound to the trade, so every account meets the same changed trade. ${EdgeShape.SmallerWins} shrinks every win by the same share. ${EdgeShape.EveryTrade} takes the same amount off every trade, so a stop loses more than its stop; for comparison only`,
        options: Object.values(EdgeShape),
        type: 'enum',
    },
    'edge-share': {
        default: '1',
        description:
            "With --trades: share [0,1] of each strategy's mean result before cost that is kept, over the dates replayed (0.5 is half the edge, 0 is none); --edge-shape says how. A strategy whose mean is not above zero is left as it is",
        type: 'string',
    },
    'extra-cost-r': {
        default: '0',
        description:
            'With --trades: extra cost in R taken off every trade on top of the cost in the file (slippage stress)',
        type: 'string',
    },
    'round-up-to-one-contract': {
        default: false,
        description:
            'With --trades: place one contract where less than one fits the risk or the room, and print the risk that was really taken. Off: such a trade is not placed',
        type: 'boolean',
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

export function onSignalsTaken<Row extends readonly [string, string]>(
    rows: readonly Row[],
    tally: ReplayTally | undefined,
): readonly (readonly [string, string] | Row)[] {
    if (tally === undefined) return rows;
    return rows.map((row) => {
        const [label, value] = row;
        return NET_LABELS.some((net) => label.startsWith(net))
            ? [label, `${value} on ${takenText(tally)}`]
            : row;
    });
}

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
        edgeShare: readFraction(arguments_['edge-share'], 'edge-share'),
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
            edgeShape: z.enum(EdgeShape).parse(arguments_['edge-shape']),
            edgeShare: readFraction(arguments_['edge-share'], 'edge-share'),
            extraCostR: readNonNegativeNumber(
                arguments_['extra-cost-r'],
                'extra-cost-r',
            ),
            fallbackInstrument: arguments_.instrument,
            range: readRange(arguments_, trades),
            roundsUpToOneContract: arguments_['round-up-to-one-contract'],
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
    const reports = edgeReportsOf(replay.trades);
    const meanOver = (valueOf: (report: EdgeReport) => number): number =>
        reports.reduce(
            (sum, report) => sum + valueOf(report) * report.trades,
            0,
        ) / count;
    const { firstDay, lastDay } = replay.range;
    return [
        `  replay of ${count} trades by ${replay.strategies.length} strateg${replay.strategies.length === 1 ? 'y' : 'ies'}, ${isoDateOfDay(firstDay)} to ${isoDateOfDay(lastDay)} (${replay.historyDays} trading days), ${formatPercent(meanOver(({ winRate }) => winRate))} winners, mean ${meanOver(({ meanR }) => meanR).toFixed(3)}R after cost`,
        ...(reports.some(({ winsTurned }) => winsTurned > 0) ||
        run.edgeShare < 1
            ? reports.map((report) => edgeLine(report))
            : []),
        `  days drawn in blocks of ${replay.blockDays}; a standard error below is the error of the drawing, not of the ${(replay.historyDays / replay.blockDays).toFixed(0)} blocks of history behind it`,
        '  open losses of overlapping trades are counted at their worst together, because the file has no order inside a trade: this errs towards losing the account',
    ];
}

export function replayTallyLines(tally: ReplayTally): readonly string[] {
    const rounded = tally.meanRoundedUpRisk;
    return [
        `  signals not placed stay out of every figure: ${sharesText(tally.shares())}`,
        ...(tally.strategies.length > 1
            ? tally.strategies.map(
                  (strategy) =>
                      `    ${strategy}: ${sharesText(tally.shares(strategy))}`,
              )
            : []),
        ...(rounded === null
            ? []
            : [
                  `  --round-up-to-one-contract took ${formatCurrency(rounded.taken)} of risk on average where ${formatCurrency(rounded.asked)} was asked`,
              ]),
    ];
}

export function takenText(tally: ReplayTally): string {
    return `${formatPercent(tally.shares().taken)} of signals`;
}

export function withReplay(
    inputs: TradingInputs,
    run: null | ReplayRun,
): TradingInputs {
    return run === null ? inputs : inputs.replaying(run);
}

export const replayAccountsArgument = {
    accounts: {
        default: '1',
        description:
            'With --trades: number of accounts that trade side by side on the same dates; prints what they make and lose together',
        type: 'string',
    },
} satisfies ArgsDef;

export const replayStreamArguments = {
    spread: {
        default: TradeSpread.Copy,
        description: `With --trades: what the accounts trade on the same dates. ${TradeSpread.Copy} gives every account the whole stream, ${TradeSpread.Strategies} deals the strategies over --streams, ${TradeSpread.Turns} deals the trades over --streams in turn`,
        options: Object.values(TradeSpread),
        type: 'enum',
    },
    streams: {
        default: '1',
        description:
            'With --trades: number of different streams the accounts hold (needs --spread strategies or turns above 1)',
        type: 'string',
    },
} satisfies ArgsDef;

export function edgeLine(report: EdgeReport): string {
    const { isLeftAsItWas, meanGrossR, strategy, winsTurned } = report;
    return `    ${strategy}: ${formatPercent(report.winRate)} winners, mean winner ${report.meanWinnerR.toFixed(2)}R, mean loser ${report.meanLoserR.toFixed(2)}R, mean ${meanGrossR.toFixed(3)}R before cost${winsTurned > 0 ? `, ${formatPercent(winsTurned)} of the wins turned into stops` : ''}${isLeftAsItWas ? ' (not above zero, left as it is)' : ''}`;
}

export function isFlagExplicit(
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

export function readTradeStreams(
    arguments_: { spread: string; streams: string },
    rawArguments: readonly string[],
): TradeStreams {
    const spread = z.enum(TradeSpread).parse(arguments_.spread);
    const streams = readPositiveInteger(arguments_.streams, 'streams');
    if (spread === TradeSpread.Copy && streams > 1) {
        throw new ReplayFlagConflict(
            '--streams above 1 needs --spread strategies or turns: a copied stream is one stream',
        );
    }
    if (!isFlagExplicit(rawArguments, 'trades')) {
        const orphan = Object.keys(replayStreamArguments).find((name) =>
            isFlagExplicit(rawArguments, name),
        );
        if (orphan !== undefined) {
            throw new ReplayFlagConflict(`--${orphan} needs --trades`);
        }
    }
    return { spread, streams };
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

function sharesText(shares: SignalShares): string {
    const parts = [
        `taken ${formatPercent(shares.taken)}`,
        `one contract risks more than asked ${formatPercent(shares.belowOneContract)}`,
        `no room ${formatPercent(shares.noRoom)}`,
        `day over ${formatPercent(shares.dayOver)}`,
    ];
    return shares.roundedUp > 0
        ? [...parts, `rounded up ${formatPercent(shares.roundedUp)}`].join(', ')
        : parts.join(', ');
}

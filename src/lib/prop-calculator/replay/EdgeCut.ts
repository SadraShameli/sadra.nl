import { deriveSubSeed, mulberry32 } from '~/lib/prop-calculator/rng';

import { type ReplayTrade } from './TradeFile';

export enum EdgeShape {
    EveryTrade = 'every-trade',
    FewerWins = 'fewer-wins',
    SmallerWins = 'smaller-wins',
}

export interface EdgeReport {
    readonly isLeftAsItWas: boolean;
    readonly meanGrossR: number;
    readonly meanLoserR: number;
    readonly meanR: number;
    readonly meanWinnerR: number;
    readonly strategy: string;
    readonly trades: number;
    readonly winRate: number;
    readonly winsTurned: number;
}

export interface TradeTurn {
    readonly chance: number;
    readonly key: number;
}

interface StrategyEdge {
    readonly count: number;
    readonly grossSum: number;
    readonly winnersGrossSum: number;
    readonly winnersToStopSum: number;
}

const FNV_OFFSET = 2_166_136_261;
const FNV_PRIME = 16_777_619;
const TURN_SEED_OFFSET = 274_177;

export function cutEdge(
    trades: readonly ReplayTrade[],
    shape: EdgeShape,
    share: number,
): readonly ReplayTrade[] {
    if (share === 1) return trades;
    const edges = edgeByStrategy(trades);
    return trades.map((trade) => {
        const edge = edges.get(trade.strategy);
        if (edge === undefined || edge.grossSum <= 0) return trade;
        const removed = (1 - share) * edge.grossSum;
        switch (shape) {
            case EdgeShape.EveryTrade: {
                return shifted(trade, removed / edge.count);
            }
            case EdgeShape.FewerWins: {
                return grossOf(trade) > 0
                    ? {
                          ...trade,
                          turn: {
                              chance: removed / edge.winnersToStopSum,
                              key: tradeKeyOf(trade),
                          },
                      }
                    : trade;
            }
            case EdgeShape.SmallerWins: {
                return grossOf(trade) > 0
                    ? shrunk(trade, 1 - removed / edge.winnersGrossSum)
                    : trade;
            }
        }
    });
}

export function edgeReportsOf(trades: readonly ReplayTrade[]): EdgeReport[] {
    return edgeByStrategy(trades)
        .keys()
        .toArray()
        .toSorted((a, b) => a.localeCompare(b))
        .map((strategy) =>
            edgeReportOf(
                strategy,
                trades.filter((trade) => trade.strategy === strategy),
            ),
        );
}

export function isTurned(
    turn: TradeTurn,
    seed: number,
    trial: number,
): boolean {
    const draw = mulberry32(
        deriveSubSeed(seed + TURN_SEED_OFFSET, trial, 0) ^ turn.key,
    )();
    return draw < turn.chance;
}

export function turnedToStop<
    Trade extends Pick<
        ReplayTrade,
        'bestOpenR' | 'costR' | 'resultR' | 'worstOpenR'
    >,
>(trade: Trade): Trade {
    const resultR = -1 - trade.costR;
    return {
        ...trade,
        bestOpenR: 0,
        resultR,
        worstOpenR: Math.min(trade.worstOpenR, resultR),
    };
}

function edgeByStrategy(
    trades: readonly ReplayTrade[],
): ReadonlyMap<string, StrategyEdge> {
    const edges = new Map<string, StrategyEdge>();
    for (const trade of trades) {
        const known = edges.get(trade.strategy) ?? {
            count: 0,
            grossSum: 0,
            winnersGrossSum: 0,
            winnersToStopSum: 0,
        };
        const grossR = grossOf(trade);
        edges.set(trade.strategy, {
            count: known.count + 1,
            grossSum: known.grossSum + grossR,
            winnersGrossSum: known.winnersGrossSum + Math.max(0, grossR),
            winnersToStopSum:
                known.winnersToStopSum + (grossR > 0 ? grossR + 1 : 0),
        });
    }
    return edges;
}

function edgeReportOf(
    strategy: string,
    trades: readonly ReplayTrade[],
): EdgeReport {
    let winners = 0;
    let winnersSum = 0;
    let losersSum = 0;
    let costSum = 0;
    let turned = 0;
    let wins = 0;
    for (const trade of trades) {
        const chance = trade.turn?.chance ?? 0;
        const stopR = turnedToStop(trade).resultR;
        costSum += trade.costR;
        if (grossOf(trade) > 0) wins += 1;
        turned += chance;
        if (trade.resultR > 0) {
            winners += 1 - chance;
            winnersSum += (1 - chance) * trade.resultR;
            losersSum += chance * stopR;
        } else {
            losersSum += (1 - chance) * trade.resultR + chance * stopR;
        }
    }
    const count = trades.length;
    const losers = count - winners;
    const meanR = (winnersSum + losersSum) / count;
    return {
        isLeftAsItWas: trades.reduce((sum, t) => sum + grossOf(t), 0) <= 0,
        meanGrossR: meanR + costSum / count,
        meanLoserR: losers === 0 ? 0 : losersSum / losers,
        meanR,
        meanWinnerR: winners === 0 ? 0 : winnersSum / winners,
        strategy,
        trades: count,
        winRate: winners / count,
        winsTurned: wins === 0 ? 0 : turned / wins,
    };
}

function grossOf(trade: ReplayTrade): number {
    return trade.resultR + trade.costR;
}

function shifted(trade: ReplayTrade, amountR: number): ReplayTrade {
    return {
        ...trade,
        bestOpenR: trade.bestOpenR - amountR,
        resultR: trade.resultR - amountR,
        stopLossR: trade.stopLossR + amountR,
        worstOpenR: trade.worstOpenR - amountR,
    };
}

function shrunk(trade: ReplayTrade, keptShare: number): ReplayTrade {
    const resultR = grossOf(trade) * keptShare - trade.costR;
    return {
        ...trade,
        bestOpenR: Math.max(
            resultR,
            (trade.bestOpenR + trade.costR) * keptShare - trade.costR,
        ),
        resultR,
        worstOpenR: Math.min(trade.worstOpenR, resultR),
    };
}

function tradeKeyOf(trade: ReplayTrade): number {
    let hash = FNV_OFFSET;
    const name = `${trade.strategy}|${trade.entryTime}`;
    for (const character of name) {
        hash = Math.imul(hash ^ (character.codePointAt(0) ?? 0), FNV_PRIME);
    }
    return hash;
}

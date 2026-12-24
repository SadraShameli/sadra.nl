import { type UsdCents, usdCents } from '~/lib/prop-accounts/core';
import { meanStandardError } from '~/lib/prop-calculator/stats';

import { type MonthlyStatement } from './MonthlyStatement';
import {
    roundCents,
    type SampledEstimate,
    sampledRate,
} from './PortfolioLedger';
import { type RealizedNetPerSlot } from './RealizedNetPerSlot';

export interface Repeatability {
    readonly overall: null | PortfolioRepeatabilityStats;
    readonly perSlot: null | RepeatabilityStats;
}

export interface RepeatabilityStats {
    readonly best: UsdCents;
    readonly count: number;
    readonly mean: UsdCents;
    readonly sharePositive: SampledEstimate;
    readonly standardDeviation: UsdCents;
    readonly worst: UsdCents;
}

interface PortfolioRepeatabilityStats extends RepeatabilityStats {
    readonly shareAtOrAboveTarget: null | SampledEstimate;
}

export function repeatability(
    statement: MonthlyStatement,
    slots: RealizedNetPerSlot,
    target: null | number,
): Repeatability {
    const completeMonths = statement.months.filter((month) => !month.isPartial);
    const partialMonths = new Set(
        statement.months
            .filter((month) => month.isPartial)
            .map((month) => month.month),
    );
    const overall = statsOf(completeMonths.map((month) => month.net));
    return {
        overall:
            overall === null
                ? null
                : {
                      ...overall,
                      shareAtOrAboveTarget:
                          target === null
                              ? null
                              : sampledRate(
                                    completeMonths.filter(
                                        (month) => month.payouts >= target,
                                    ).length,
                                    completeMonths.length,
                                ),
                  },
        perSlot: statsOf(
            slots.months
                .filter((month) => !partialMonths.has(month.month))
                .map((month) => month.netPerSlot),
        ),
    };
}

function statsOf(nets: readonly number[]): null | RepeatabilityStats {
    const count = nets.length;
    const sharePositive = sampledRate(
        nets.filter((net) => net > 0).length,
        count,
    );
    if (sharePositive === null) return null;
    const sum = nets.reduce((total, net) => total + net, 0);
    const squaredSum = nets.reduce((total, net) => total + net * net, 0);
    return {
        best: usdCents(Math.max(...nets)),
        count,
        mean: roundCents(sum / count),
        sharePositive,
        standardDeviation: roundCents(
            meanStandardError(sum, squaredSum, count) * Math.sqrt(count),
        ),
        worst: usdCents(Math.min(...nets)),
    };
}

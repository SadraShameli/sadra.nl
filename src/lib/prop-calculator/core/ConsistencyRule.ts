import { type EngineText } from '~/lib/prop-calculator/EngineText';

import {
    ceilToWholeCents,
    dollars,
    type Dollars,
    type Fraction0to1,
    ONE_CENT,
} from './lib/units';

export enum ConsistencyBasis {
    Cycle = 'cycle',
    Perpetual = 'perpetual',
}

export enum ConsistencyBoundary {
    Exclusive = 'exclusive',
    Inclusive = 'inclusive',
}

export enum ConsistencyNonPositiveProfit {
    Passes = 'passes',
    Violates = 'violates',
}

export enum ConsistencyScope {
    Both = 'both',
    Eval = 'eval',
    Funded = 'funded',
    None = 'none',
}

export enum ConsistencyViolationEffect {
    DoubleTarget = 'double-target',
    Fail = 'fail',
}

export class ConsistencyRule {
    constructor(
        readonly scope: ConsistencyScope,
        readonly maxBestDayShare: Fraction0to1,
        readonly basis: ConsistencyBasis = ConsistencyBasis.Cycle,
        readonly violationEffect: ConsistencyViolationEffect = ConsistencyViolationEffect.Fail,
        readonly boundary: ConsistencyBoundary = ConsistencyBoundary.Exclusive,
        readonly nonPositiveProfit: ConsistencyNonPositiveProfit = ConsistencyNonPositiveProfit.Passes,
    ) {}

    appliesToEval(): boolean {
        return (
            this.scope === ConsistencyScope.Eval ||
            this.scope === ConsistencyScope.Both
        );
    }

    appliesToFunded(): boolean {
        return (
            this.scope === ConsistencyScope.Funded ||
            this.scope === ConsistencyScope.Both
        );
    }

    isPerpetual(): boolean {
        return this.basis === ConsistencyBasis.Perpetual;
    }

    shareLabel({ format, t }: EngineText): string {
        const qualifiers = [
            ...(this.boundary === ConsistencyBoundary.Inclusive
                ? [t('core.consistency.inclusive')]
                : []),
            ...(this.nonPositiveProfit === ConsistencyNonPositiveProfit.Violates
                ? [t('core.consistency.failsOnNetLoss')]
                : []),
            ...(this.violationEffect === ConsistencyViolationEffect.DoubleTarget
                ? [t('core.consistency.doublesTarget')]
                : []),
        ];
        const share = `${format.exact(Math.round(this.maxBestDayShare * 10_000) / 100)}%`;
        return qualifiers.length === 0
            ? share
            : t('core.consistency.qualified', {
                  qualifiers: qualifiers.join(', '),
                  share,
              });
    }

    maxDayProfitBeforeViolation(priorCycleProfit: number): Dollars {
        if (this.maxBestDayShare >= 1) {
            return dollars(Infinity);
        }
        if (priorCycleProfit <= 0) {
            return dollars(0);
        }
        const share = this.maxBestDayShare;
        const breakEven = (share * priorCycleProfit) / (1 - share);
        switch (this.boundary) {
            case ConsistencyBoundary.Exclusive: {
                return dollars(breakEven);
            }
            case ConsistencyBoundary.Inclusive: {
                return dollars(Math.max(0, breakEven - ONE_CENT));
            }
        }
    }

    minTotalProfitFor(bestDayProfit: number): Dollars {
        if (bestDayProfit <= 0) return dollars(0);
        const lowest = ceilToWholeCents(bestDayProfit / this.maxBestDayShare);
        return dollars(
            this.isViolated(bestDayProfit, lowest)
                ? ceilToWholeCents(lowest + ONE_CENT)
                : lowest,
        );
    }

    isViolated(bestDayProfit: number, totalProfit: number): boolean {
        if (totalProfit <= 0) {
            return (
                this.nonPositiveProfit === ConsistencyNonPositiveProfit.Violates
            );
        }
        if (bestDayProfit <= 0) return false;
        const bestDayShare = bestDayProfit / totalProfit;
        switch (this.boundary) {
            case ConsistencyBoundary.Exclusive: {
                return bestDayShare > this.maxBestDayShare;
            }
            case ConsistencyBoundary.Inclusive: {
                return bestDayShare >= this.maxBestDayShare;
            }
        }
    }
}

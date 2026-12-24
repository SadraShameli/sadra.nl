import { TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator/core';
import {
    type FromStateSimInputs,
    type SimInputs,
    simulate,
    simulateFromState,
} from '~/lib/prop-calculator/simulator';
import {
    noiseVerdict,
    NoiseVerdict,
    pairedDifferenceStandardError,
    ratioInfluences,
} from '~/lib/prop-calculator/stats';

export interface PairedPayoutRun {
    readonly bust: PairedFigure;
    readonly cash: PairedFigure;
}

export interface PayoutRunComparison {
    readonly bust: PairedGap;
    readonly cash: PairedGap;
}

interface PairedFigure {
    readonly influences: readonly (readonly number[])[];
    readonly value: number;
}

interface PairedGap {
    readonly gap: number;
    readonly standardError: null | number;
}

export function comparePayoutRuns(
    a: PairedPayoutRun,
    b: PairedPayoutRun,
): PayoutRunComparison {
    return {
        bust: gapBetween(a.bust, b.bust),
        cash: gapBetween(a.cash, b.cash),
    };
}

export function isClearlyAboveZero({ gap, standardError }: PairedGap): boolean {
    return (
        gap > 0 &&
        noiseVerdict(
            { standardError: null, value: gap },
            { standardError: null, value: 0 },
            { differenceStandardError: standardError, sharedSeed: true },
        ) !== NoiseVerdict.WithinNoise
    );
}

export function pairedPayoutRunOf(
    inputs: FromStateSimInputs | SimInputs,
): PairedPayoutRun {
    if ('start' in inputs) {
        const out = simulateFromState({ ...inputs, isPairedByTrial: true });
        return {
            bust: {
                influences: [out.fundedBustValues],
                value: out.fundedBustProbability,
            },
            cash: {
                influences: [
                    out.fromStateCashValues,
                    scaled(
                        ratioInfluences({
                            denominators: out.freshSlotDayValues,
                            numerators: out.freshCreditInclusiveNetValues,
                        }),
                        out.fromStateMeanRemainingDays,
                    ),
                ],
                value: out.fromStateExpectedCash,
            },
        };
    }
    const out = simulate({ ...inputs, isPairedByTrial: true });
    return {
        bust: {
            influences: [out.fundedBustValues],
            value: out.fundedBustProbability,
        },
        cash: {
            influences: [
                scaled(
                    ratioInfluences({
                        denominators: out.slotDayValues,
                        numerators: out.creditInclusiveNetValues,
                    }),
                    TRADING_DAYS_PER_MONTH,
                ),
            ],
            value: out.expectedMonthlyNet,
        },
    };
}

function gapBetween(a: PairedFigure, b: PairedFigure): PairedGap {
    const errors = a.influences.map((influence, index) =>
        pairedDifferenceStandardError(influence, b.influences[index] ?? []),
    );
    return {
        gap: a.value - b.value,
        standardError: errors.includes(null)
            ? null
            : Math.hypot(...errors.map((error) => error ?? 0)),
    };
}

function scaled(values: readonly number[], factor: number): readonly number[] {
    return values.map((value) => value * factor);
}

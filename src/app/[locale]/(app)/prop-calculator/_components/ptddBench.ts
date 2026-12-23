import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type Plan } from '~/lib/prop-calculator';

import { type ToolsText } from './ToolsText';

export enum PtddBench {
    Demanding = 'demanding',
    Easy = 'easy',
    Hard = 'hard',
    Typical = 'typical',
}

interface PtddBenchBand {
    readonly bench: PtddBench;
    readonly floor: number;
}

const HARD_FLOOR = 2;
const DEMANDING_FLOOR = 1.5;
const TYPICAL_FLOOR = 1;

const PTDD_BENCH_BANDS: readonly PtddBenchBand[] = [
    { bench: PtddBench.Hard, floor: HARD_FLOOR },
    { bench: PtddBench.Demanding, floor: DEMANDING_FLOOR },
    { bench: PtddBench.Typical, floor: TYPICAL_FLOOR },
];

export function formatPtdd(format: LocaleFormat, ratio: number): string {
    return `${format.fixed(ratio, 2)}×`;
}

export function planPtdd(plan: Plan): number {
    return plan.profitTarget / plan.drawdown.amount;
}

export function ptddBench(ratio: number): PtddBench {
    return (
        PTDD_BENCH_BANDS.find(({ floor }) => ratio > floor)?.bench ??
        PtddBench.Easy
    );
}

export function ptddBenchScale({ format, t }: ToolsText): string {
    return t('ptddScale', {
        demanding: t(`ptddBench.${PtddBench.Demanding}`),
        demandingFloor: formatPtdd(format, DEMANDING_FLOOR),
        easy: t(`ptddBench.${PtddBench.Easy}`),
        hard: t(`ptddBench.${PtddBench.Hard}`),
        hardFloor: formatPtdd(format, HARD_FLOOR),
        typical: t(`ptddBench.${PtddBench.Typical}`),
        typicalFloor: formatPtdd(format, TYPICAL_FLOOR),
    });
}

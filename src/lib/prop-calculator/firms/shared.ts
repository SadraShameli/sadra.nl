import {
    ContractLimitKind,
    type ContractLimits,
    contracts,
} from '~/lib/prop-calculator/core';

const MICROS_PER_MINI = 10;

export function flatContractLimits(
    evalMinis: number,
    fundedMinis: number = evalMinis,
): ContractLimits {
    return {
        evalMicros: contracts(evalMinis * MICROS_PER_MINI),
        evalMinis: contracts(evalMinis),
        fundedMicros: {
            kind: ContractLimitKind.Flat,
            maxContracts: contracts(fundedMinis * MICROS_PER_MINI),
        },
        fundedMinis: {
            kind: ContractLimitKind.Flat,
            maxContracts: contracts(fundedMinis),
        },
    };
}

export function lockThresholdAt(offset: number): (start: number) => number {
    return (start) => start + offset;
}

export function planLabel(accountSize: number, suffix: string): string {
    return `$${(accountSize / 1000).toFixed(0)}K · ${suffix}`;
}

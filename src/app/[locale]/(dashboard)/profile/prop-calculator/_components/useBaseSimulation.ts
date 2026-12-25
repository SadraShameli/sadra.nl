'use client';

import { useEffect, useState } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { type SimInputs, type SimOutputs } from '~/lib/prop-calculator';
import { simInputsSizingIssue } from '~/lib/prop-calculator/simulator';

import { type ComputationCache } from './computationCache';
import { ComputationId } from './ComputationId';
import { runSimulation } from './runSimulation';
import { simInputsCacheKey } from './simInputsCacheKey';
import { describeSimulationFailure } from './simulationFailure';
import { useDebouncedValue } from './useDebouncedSimulation';

export interface BaseSimulation {
    isPending: boolean;
    result: null | SimOutputs;
}

export interface BaseSimulationGate {
    hasConsumer: boolean;
    mounted: boolean;
}

export interface BaseSimulationRun extends BaseSimulation {
    error: null | string;
}

interface ComputedBaseSimulation {
    error: null | string;
    inputs: SimInputs;
    result: null | SimOutputs;
}

export function baseSimulationKey(inputs: SimInputs): string {
    return simInputsCacheKey(inputs);
}

export function shouldRunBaseSimulation({
    hasConsumer,
    mounted,
}: BaseSimulationGate): boolean {
    return mounted && hasConsumer;
}

export function useBaseSimulation(
    simInputs: SimInputs,
    gate: BaseSimulationGate,
    cache: ComputationCache,
    debounceMs: number,
): BaseSimulationRun {
    const debouncedInputs = useDebouncedValue(simInputs, debounceMs);
    const isEnabled = shouldRunBaseSimulation(gate);
    const [computed, setComputed] = useState<ComputedBaseSimulation | null>(
        null,
    );

    useEffect(() => {
        if (!isEnabled || debouncedInputs !== simInputs) return;
        const controller = new AbortController();
        void runBaseSimulation(
            debouncedInputs,
            cache,
            controller.signal,
            setComputed,
        );
        return () => controller.abort();
    }, [cache, debouncedInputs, isEnabled, simInputs]);

    return {
        error: computed?.error ?? null,
        isPending: computed?.inputs !== simInputs,
        result: computed?.result ?? null,
    };
}

async function runBaseSimulation(
    inputs: SimInputs,
    cache: ComputationCache,
    signal: AbortSignal,
    finish: (value: ComputedBaseSimulation) => void,
): Promise<void> {
    const refusal = simInputsSizingIssue(inputs);
    if (refusal !== null) {
        finish({ error: refusal, inputs, result: null });
        return;
    }
    const key = baseSimulationKey(inputs);
    const cached = cache.get(ComputationId.BaseSimulation, key);
    if (cached !== undefined) {
        finish({ error: null, inputs, result: cached });
        return;
    }
    try {
        const result = await runSimulation(signal, 'base', packInputs(inputs));
        if (signal.aborted) return;
        cache.set(ComputationId.BaseSimulation, key, result);
        finish({ error: null, inputs, result });
    } catch (error) {
        if (signal.aborted) return;
        finish({
            error: describeSimulationFailure(error),
            inputs,
            result: null,
        });
    }
}

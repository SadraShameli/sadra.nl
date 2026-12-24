import { createContext, useContext, useEffect, useRef, useState } from 'react';

import { ComputationCache, initialFor } from './computationCache';
import { useIsComputationHeld } from './ComputationHold';
import { type ComputationId, type ComputationResultMap } from './ComputationId';
import { describeSimulationFailure } from './simulationFailure';

export interface DebouncedComputation<T> {
    error: null | string;
    pending: boolean;
    result: T;
}

export const ComputationCacheContext = createContext<ComputationCache | null>(
    null,
);

export function useDebouncedComputation<Id extends ComputationId>(
    id: Id,
    key: string,
    delay: number,
    compute: (
        signal: AbortSignal,
    ) => ComputationResultMap[Id] | Promise<ComputationResultMap[Id]>,
    initial: ComputationResultMap[Id],
    refusal: null | string = null,
): DebouncedComputation<ComputationResultMap[Id]> {
    const isHeld = useIsComputationHeld();
    const sharedCache = useContext(ComputationCacheContext);
    const [localCache] = useState(() => new ComputationCache());
    const cache = sharedCache ?? localCache;
    const debouncedKey = useDebouncedValue(key, delay);
    const computeReference = useRef(compute);
    computeReference.current = compute;
    const initialReference = useRef(initial);
    initialReference.current = initial;
    const [initialState] = useState(() => initialFor(id, key, cache));
    const [result, setResult] = useState<ComputationResultMap[Id]>(
        initialState.shouldCompute ? initial : initialState.result,
    );
    const [pending, setPending] = useState(initialState.pending);
    const [error, setError] = useState<null | string>(null);
    const resultKeyReference = useRef<null | string>(
        initialState.shouldCompute ? null : key,
    );

    useEffect(() => {
        if (refusal !== null) {
            resultKeyReference.current = null;
            setPending(false);
            setError(null);
            setResult(initialReference.current);
            return;
        }
        if (resultKeyReference.current === key) {
            setPending(false);
            return;
        }
        setPending(true);
        setError(null);
        if (isHeld || debouncedKey !== key) return;
        const controller = new AbortController();
        const { signal } = controller;
        const calculate = async () => {
            try {
                const cached = cache.get(id, key);
                const isCacheMiss = cached === undefined;
                const next = isCacheMiss
                    ? await computeReference.current(signal)
                    : cached;
                if (signal.aborted) return;
                if (isCacheMiss) cache.set(id, key, next);
                resultKeyReference.current = key;
                setResult(next);
            } catch (error_) {
                if (signal.aborted) return;
                resultKeyReference.current = null;
                setResult(initialReference.current);
                setError(describeSimulationFailure(error_));
            }
            setPending(false);
        };
        const handle = setTimeout(() => {
            void calculate();
        }, 0);
        return () => {
            controller.abort();
            clearTimeout(handle);
        };
    }, [cache, debouncedKey, id, isHeld, key, refusal]);

    return refusal === null
        ? { error, pending, result }
        : { error: refusal, pending: false, result: initial };
}

export function useDebouncedValue<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const t = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(t);
    }, [value, delay]);
    return debounced;
}

import type {
    JobInput,
    JobName,
    JobResult,
} from '~/app/(app)/prop-calculator/_workers/simulationJobs';
import type { SimOutputs } from '~/lib/prop-calculator';

export function outputAt(
    outputs: readonly SimOutputs[],
    index: number,
): SimOutputs {
    const output = outputs[index];
    if (!output)
        throw new Error('The simulation batch returned incomplete results.');
    return output;
}

export function runSimulation<K extends JobName>(
    signal: AbortSignal,
    job: K,
    input: JobInput<K>,
): JobResult<K> | Promise<JobResult<K>>;
export function runSimulation<K extends JobName, T>(
    signal: AbortSignal,
    job: K,
    input: JobInput<K>,
    transform: (value: JobResult<K>) => T,
): Promise<T> | T;
export async function runSimulation<K extends JobName, T>(
    signal: AbortSignal,
    job: K,
    input: JobInput<K>,
    transform?: (value: JobResult<K>) => T,
) {
    signal.throwIfAborted();
    const worker = new Worker(
        new URL('../_workers/simulationWorker.ts', import.meta.url),
        { type: 'module' },
    );
    let cancel: () => void = () => worker.terminate();
    try {
        const value = await new Promise<JobResult<K>>((resolve, reject) => {
            cancel = () =>
                reject(new DOMException('Simulation cancelled', 'AbortError'));
            signal.addEventListener('abort', cancel, { once: true });
            worker.addEventListener(
                'message',
                (event: MessageEvent<JobResult<K>>) => resolve(event.data),
            );
            worker.addEventListener('error', (event) =>
                reject(new Error(event.message || 'Simulation worker failed.')),
            );
            worker.addEventListener('messageerror', () =>
                reject(new Error('Invalid simulation response.')),
            );
            worker.postMessage({ input, job });
        });
        return transform ? transform(value) : value;
    } finally {
        signal.removeEventListener('abort', cancel);
        worker.terminate();
    }
}

import type {
    JobInput,
    JobName,
    JobReply,
    JobResult,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationJobs';
import type { SimOutputs } from '~/lib/prop-calculator';

import { errorText } from '~/lib/i18n/ErrorText';

import { isWorkerImportFailure } from './workerImportFailure';

export function outputAt(
    outputs: readonly SimOutputs[],
    index: number,
): SimOutputs {
    const output = outputs[index];
    if (!output)
        throw new Error(errorText('propTools.simulation.incompleteBatch'));
    return output;
}

export function runSimulation<K extends JobName>(
    signal: AbortSignal,
    job: K,
    input: JobInput<K>,
): Promise<JobResult<K>>;
export function runSimulation<K extends JobName, T>(
    signal: AbortSignal,
    job: K,
    input: JobInput<K>,
    transform: (value: JobResult<K>) => T,
): Promise<T>;
export async function runSimulation<K extends JobName, T>(
    signal: AbortSignal,
    job: K,
    input: JobInput<K>,
    transform?: (value: JobResult<K>) => T,
) {
    const value = await queue.run(signal, job, input);
    signal.throwIfAborted();
    return transform ? transform(value) : value;
}

const retryImport = new Error('Worker import interrupted');
const IDLE_TIMEOUT_MS = 30_000;

class SimulationQueue {
    private readonly waiting = new Set<() => void>();
    private busy = false;
    private idleWorker: undefined | Worker;
    private idleTimer: ReturnType<typeof setTimeout> | undefined;
    private nextId = 0;

    private wait(signal: AbortSignal): Promise<void> {
        return new Promise((resolve, reject) => {
            const resume = () => {
                this.waiting.delete(resume);
                signal.removeEventListener('abort', cancel);
                resolve();
            };
            const cancel = () => {
                this.waiting.delete(resume);
                reject(new DOMException('Simulation cancelled', 'AbortError'));
            };
            this.waiting.add(resume);
            signal.addEventListener('abort', cancel, { once: true });
        });
    }

    private async request<K extends JobName>(
        signal: AbortSignal,
        job: K,
        input: JobInput<K>,
        canRetry: boolean,
    ): Promise<JobResult<K>> {
        signal.throwIfAborted();
        clearTimeout(this.idleTimer);
        const worker =
            this.idleWorker ??
            new Worker(
                new URL('../_workers/simulationWorker.ts', import.meta.url),
                { type: 'module' },
            );
        this.idleWorker = undefined;
        const id = ++this.nextId;
        const listeners = new AbortController();
        const options = { signal: listeners.signal };
        try {
            const result = await new Promise<JobResult<K>>(
                (resolve, reject) => {
                    const cancel = () =>
                        reject(
                            new DOMException(
                                'Simulation cancelled',
                                'AbortError',
                            ),
                        );
                    const receive = ({
                        data,
                    }: MessageEvent<JobReply<JobResult<K>>>) => {
                        if (data.id !== id) return;
                        if (data.ok) resolve(data.value);
                        else reject(new Error(data.message));
                    };
                    const fail = (event: ErrorEvent) => {
                        event.preventDefault();
                        reject(
                            canRetry && isWorkerImportFailure(event.message)
                                ? retryImport
                                : new Error(
                                      event.message ||
                                          errorText(
                                              'propTools.simulation.workerFailed',
                                          ),
                                  ),
                        );
                    };
                    const invalid = () =>
                        reject(
                            new Error(
                                errorText(
                                    'propTools.simulation.invalidResponse',
                                ),
                            ),
                        );
                    signal.addEventListener('abort', cancel, options);
                    worker.addEventListener('message', receive, options);
                    worker.addEventListener('error', fail, options);
                    worker.addEventListener('messageerror', invalid, options);
                    worker.postMessage({ id, input, job });
                },
            );
            this.idleWorker = worker;
            this.idleTimer = setTimeout(() => {
                worker.terminate();
                this.idleWorker = undefined;
            }, IDLE_TIMEOUT_MS);
            return result;
        } catch (error) {
            worker.terminate();
            throw error;
        } finally {
            listeners.abort();
        }
    }

    async run<K extends JobName>(
        signal: AbortSignal,
        job: K,
        input: JobInput<K>,
    ): Promise<JobResult<K>> {
        signal.throwIfAborted();
        if (this.busy) await this.wait(signal);
        this.busy = true;
        try {
            try {
                return await this.request(signal, job, input, true);
            } catch (error) {
                if (error !== retryImport) throw error;
                return await this.request(signal, job, input, false);
            }
        } finally {
            const [next] = this.waiting;
            if (next) next();
            else this.busy = false;
        }
    }
}

const queue = new SimulationQueue();

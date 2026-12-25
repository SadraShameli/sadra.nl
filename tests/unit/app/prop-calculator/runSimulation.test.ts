import { afterEach, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorSimInputs';
import { runSimulation } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/runSimulation';
import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import {
    type JobRequest,
    simulationJobs,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationJobs';
import { errorText } from '~/lib/i18n/ErrorText';

const instances: TestWorker[] = [];

class TestWorker extends EventTarget {
    readonly terminate = vi.fn();
    readonly postMessage = vi.fn(cloneRequest);

    constructor() {
        super();
        instances.push(this);
    }
}

function cloneRequest(request: JobRequest) {
    return structuredClone(request);
}

function start() {
    vi.useFakeTimers();
    vi.stubGlobal('Worker', TestWorker);
    const controller = new AbortController();
    const input = packInputs(
        buildSimInputs({ ...defaultCalculatorState(), trials: 8 }),
    );
    const result = runSimulation(controller.signal, 'base', input);
    const worker = instances.pop();
    if (!worker) throw new Error('Expected a worker');
    expect(worker.postMessage).toHaveBeenCalledWith({
        id: worker.postMessage.mock.calls[0]?.[0].id,
        input,
        job: 'base',
    });
    return { controller, input, result, worker };
}

afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

it('returns the worker result and releases the worker', async () => {
    const { input, result, worker } = start();
    const data = simulationJobs.base(input);
    worker.dispatchEvent(
        new MessageEvent('message', {
            data: {
                id: worker.postMessage.mock.calls[0]?.[0].id,
                ok: true,
                value: structuredClone(data),
            },
        }),
    );
    await expect(result).resolves.toStrictEqual(data);
    expect(worker.terminate).not.toHaveBeenCalled();
    vi.runOnlyPendingTimers();
    expect(worker.terminate).toHaveBeenCalledOnce();
});

it('terminates an obsolete simulation even when it never replies', async () => {
    const { controller, result, worker } = start();
    controller.abort();
    await expect(result).rejects.toMatchObject({ name: 'AbortError' });
    expect(worker.terminate).toHaveBeenCalledOnce();
});

it('reports failed transfers rather than retrying expensive work on the page', async () => {
    const { result, worker } = start();
    worker.dispatchEvent(new Event('messageerror'));
    await expect(result).rejects.toThrow(
        errorText('propTools.simulation.invalidResponse'),
    );
    expect(worker.terminate).toHaveBeenCalledOnce();
});

function failImport(worker: TestWorker) {
    const event = Object.assign(new Event('error', { cancelable: true }), {
        message:
            "Uncaught NetworkError: Failed to execute 'importScripts' on 'WorkerGlobalScope': The script failed to load.",
    });
    worker.dispatchEvent(event);
    return event;
}

it('starts a fresh worker once if a script fails to download', async () => {
    const { input, result, worker } = start();
    const completion = expect(result).rejects.toThrow('failed to load');
    const first = failImport(worker);
    await Promise.resolve();
    await Promise.resolve();
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(first.defaultPrevented).toBe(true);
    const next = instances.pop();
    if (!next) throw new Error('Missing retry worker');
    expect(next.postMessage).toHaveBeenCalledWith({
        id: next.postMessage.mock.calls[0]?.[0].id,
        input,
        job: 'base',
    });
    failImport(next);
    await completion;
    expect(next.terminate).toHaveBeenCalledOnce();
    expect(instances).toHaveLength(0);
});

it('preserves the original worker refusal without a browser error prefix', async () => {
    const { result, worker } = start();
    const message = 'Invalid SimInputs: invalid trade size';
    worker.dispatchEvent(
        new MessageEvent('message', {
            data: {
                id: worker.postMessage.mock.calls[0]?.[0].id,
                message,
                ok: false,
            },
        }),
    );
    await expect(result).rejects.toThrow(
        /^Invalid SimInputs: invalid trade size$/u,
    );
});

it('reuses the worker and ignores an earlier reply during a later job', async () => {
    const { controller, input, result, worker } = start();
    const data = simulationJobs.base(input);
    const first = {
        id: worker.postMessage.mock.calls[0]?.[0].id,
        ok: true,
        value: data,
    };
    worker.dispatchEvent(new MessageEvent('message', { data: first }));
    await result;
    const second = runSimulation(controller.signal, 'base', input);
    expect(worker.postMessage).toHaveBeenCalledTimes(2);
    worker.dispatchEvent(new MessageEvent('message', { data: first }));
    const message = 'second job failed';
    worker.dispatchEvent(
        new MessageEvent('message', {
            data: {
                id: worker.postMessage.mock.calls[1]?.[0].id,
                message,
                ok: false,
            },
        }),
    );
    await expect(second).rejects.toThrow(message);
});

it('cancels a queued job without terminating the running calculation', async () => {
    const { input, result, worker } = start();
    const queued = new AbortController();
    const pending = runSimulation(queued.signal, 'base', input);
    queued.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    expect(worker.postMessage).toHaveBeenCalledOnce();
    expect(worker.terminate).not.toHaveBeenCalled();
    const value = simulationJobs.base(input);
    worker.dispatchEvent(
        new MessageEvent('message', {
            data: {
                id: worker.postMessage.mock.calls[0]?.[0].id,
                ok: true,
                value,
            },
        }),
    );
    await expect(result).resolves.toStrictEqual(value);
});

it.each([
    'NetworkError when attempting to fetch resource.',
    'Load failed',
    '',
    'Failed to load module script: worker.js',
])('recovers once from a worker load failure %s', async (message) => {
    const { input, result, worker } = start();
    const completion = expect(result).resolves.toStrictEqual(
        simulationJobs.base(input),
    );
    worker.dispatchEvent(
        Object.assign(new Event('error', { cancelable: true }), { message }),
    );
    await Promise.resolve();
    await Promise.resolve();
    const next = instances.pop();
    if (!next) throw new Error('Expected the worker to retry');
    next.dispatchEvent(
        new MessageEvent('message', {
            data: {
                id: next.postMessage.mock.calls[0]?.[0].id,
                ok: true,
                value: simulationJobs.base(input),
            },
        }),
    );
    await completion;
});

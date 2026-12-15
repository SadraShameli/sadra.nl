import { afterEach, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/(app)/prop-calculator/_components/calculatorReducer';
import { buildSimInputs } from '~/app/(app)/prop-calculator/_components/calculatorSimInputs';
import { runSimulation } from '~/app/(app)/prop-calculator/_components/runSimulation';
import { packInputs } from '~/app/(app)/prop-calculator/_workers/simulationInputs';
import {
    type JobRequest,
    simulationJobs,
} from '~/app/(app)/prop-calculator/_workers/simulationJobs';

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
    vi.stubGlobal('Worker', TestWorker);
    const controller = new AbortController();
    const input = packInputs(
        buildSimInputs({ ...defaultCalculatorState(), trials: 8 }),
    );
    const result = runSimulation(controller.signal, 'base', input);
    const worker = instances.pop();
    if (!worker) throw new Error('Expected a worker');
    expect(worker.postMessage).toHaveBeenCalledWith({ input, job: 'base' });
    return { controller, input, result, worker };
}

afterEach(() => {
    vi.unstubAllGlobals();
});

it('returns the worker result and releases the worker', async () => {
    const { input, result, worker } = start();
    const data = simulationJobs.base(input);
    worker.dispatchEvent(
        new MessageEvent('message', { data: structuredClone(data) }),
    );
    await expect(result).resolves.toEqual(data);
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
    await expect(result).rejects.toThrow('Invalid simulation response');
    expect(worker.terminate).toHaveBeenCalledOnce();
});

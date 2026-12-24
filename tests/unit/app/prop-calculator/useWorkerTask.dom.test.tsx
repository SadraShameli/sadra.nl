import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { useWorkerTask } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useWorkerTask';

class TestWorker extends EventTarget {
    postMessage = vi.fn();
    terminate = vi.fn();
}

it('retries a failed worker chunk once, with the original request', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.stubGlobal('Worker', TestWorker);
    const workers: TestWorker[] = [];
    const root = createRoot(document.createElement('div'));
    const current: { run?: (request: string) => void } = {};
    function Probe() {
        const task = useWorkerTask<string, never, string>(() => {
            const worker = new Worker('worker.js');
            if (worker instanceof TestWorker) workers.push(worker);
            return worker;
        });
        current.run = task.run;
        return task.state.phase;
    }
    const fail = () =>
        act(() => {
            workers.at(-1)?.dispatchEvent(
                new ErrorEvent('error', {
                    cancelable: true,
                    message:
                        "Uncaught NetworkError: Failed to execute 'importScripts' on 'WorkerGlobalScope': The script failed to load.",
                }),
            );
        });
    try {
        act(() => root.render(<Probe />));
        act(() => current.run?.('ledger'));
        fail();
        expect(workers).toHaveLength(2);
        expect(workers[0]?.terminate).toHaveBeenCalledOnce();
        expect(workers[1]?.postMessage.mock.calls).toEqual(
            workers[0]?.postMessage.mock.calls,
        );
        fail();
        expect(workers).toHaveLength(2);
        expect(workers[1]?.terminate).toHaveBeenCalledOnce();
    } finally {
        act(() => root.unmount());
        vi.unstubAllGlobals();
    }
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    openRemoteStage,
    RemoteStageError,
} from '~/lib/site/stage/RemoteStage';
import { StageReport } from '~/lib/site/stage/stageMessages';
import {
    StageMotion,
    type StageOptions,
    StageQuality,
} from '~/lib/site/stage/StageOptions';
import { StageKind } from '~/lib/site/stage/StageRecipe';
import { ColorMode } from '~/lib/theme';

const workers: FakeWorker[] = [];

class FakeWorker extends EventTarget {
    postMessage = vi.fn();
    terminate = vi.fn();

    constructor() {
        super();
        workers.push(this);
    }

    crash(): void {
        this.dispatchEvent(new ErrorEvent('error', { message: 'it broke' }));
    }

    ready(): void {
        this.dispatchEvent(
            new MessageEvent('message', {
                data: { report: StageReport.Ready },
            }),
        );
    }
}

function open(signal = new AbortController().signal) {
    const canvas = document.createElement('canvas');
    canvas.transferControlToOffscreen = vi.fn();
    const onLost = vi.fn();
    const options: StageOptions<HTMLCanvasElement> = {
        canvas,
        motion: StageMotion.Full,
        onLost,
        quality: StageQuality.Compact,
        tokens: {
            camel: '#aaa',
            ground: '#000',
            groundAlternate: '#111',
            ink: '#fff',
            inkMuted: '#ccc',
            metalEdge: '#888',
            metalHigh: '#999',
            mode: ColorMode.Dark,
        },
    };
    const opening = openRemoteStage(
        { fonts: [], kind: StageKind.Headphone },
        options,
        signal,
    );
    const worker = workers.at(-1);
    if (worker === undefined) throw new Error('No worker was started');
    return { onLost, opening, worker };
}

describe('openRemoteStage', () => {
    beforeEach(() => {
        workers.length = 0;
        vi.stubGlobal('Worker', FakeWorker);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('reports a stage as lost when its worker breaks after opening', async () => {
        const { onLost, opening, worker } = open();
        worker.ready();
        await opening;
        expect(onLost).not.toHaveBeenCalled();
        worker.crash();
        expect(onLost).toHaveBeenCalledOnce();
        expect(worker.terminate).toHaveBeenCalled();
    });

    it('rejects when the worker breaks before opening', async () => {
        const { onLost, opening, worker } = open();
        worker.crash();
        await expect(opening).rejects.toThrow(RemoteStageError);
        expect(onLost).not.toHaveBeenCalled();
    });

    it('stops the worker when nobody waits for it any more', async () => {
        const waiting = new AbortController();
        const { opening, worker } = open(waiting.signal);
        waiting.abort();
        await expect(opening).rejects.toThrow(RemoteStageError);
        expect(worker.terminate).toHaveBeenCalledOnce();
    });

    it('keeps an open stage when the waiting time runs out later', async () => {
        const waiting = new AbortController();
        const { opening, worker } = open(waiting.signal);
        worker.ready();
        await opening;
        waiting.abort();
        expect(worker.terminate).not.toHaveBeenCalled();
    });
});

import { readStageFonts } from './stageFonts';
import {
    type OpenOrder,
    type PlayOrder,
    type StageMessage,
    StageOrder,
    StageReport,
} from './stageMessages';
import { type Stage, type StageOptions, type StageSize } from './StageOptions';
import { type StageRecipe } from './StageRecipe';
import { type StageTokens } from './stageTokens';

export class RemoteStage implements Stage {
    constructor(private readonly worker: Worker) {}

    private send(order: PlayOrder): void {
        this.worker.postMessage(order);
    }

    dispose(): void {
        this.worker.terminate();
    }

    resize(size: StageSize): void {
        this.send({ order: StageOrder.Resize, size });
    }

    rest(): void {
        this.send({ order: StageOrder.Rest });
    }

    setPointer(x: number, y: number): void {
        this.send({ order: StageOrder.Point, x, y });
    }

    setProgress(progress: number): void {
        this.send({ order: StageOrder.Progress, progress });
    }

    setTokens(tokens: StageTokens): void {
        this.send({ order: StageOrder.Recolor, tokens });
    }

    start(): void {
        this.send({ order: StageOrder.Start });
    }

    stop(): void {
        this.send({ order: StageOrder.Stop });
    }
}

export class RemoteStageError extends Error {
    constructor(reason: string) {
        super(`The background 3D stage could not start: ${reason}`);
        this.name = 'RemoteStageError';
    }
}

export function canDrawInBackground(): boolean {
    return (
        typeof Worker !== 'undefined' &&
        typeof OffscreenCanvas !== 'undefined' &&
        'transferControlToOffscreen' in HTMLCanvasElement.prototype &&
        new OffscreenCanvas(1, 1).getContext('webgl2') !== null
    );
}

export function openRemoteStage(
    recipe: StageRecipe,
    { canvas, onLost, ...look }: StageOptions<HTMLCanvasElement>,
): Promise<RemoteStage> {
    const worker = new Worker(new URL('stageWorker.ts', import.meta.url), {
        type: 'module',
    });
    return new Promise((resolve, reject) => {
        const fail = (reason: string) => {
            worker.terminate();
            reject(new RemoteStageError(reason));
        };
        worker.addEventListener(
            'message',
            ({ data }: MessageEvent<StageMessage>) => {
                if (data.report === StageReport.Failed) fail(data.reason);
                else if (data.report === StageReport.Lost) onLost();
                else resolve(new RemoteStage(worker));
            },
        );
        worker.addEventListener('error', ({ message }) => fail(message));
        const offscreen = canvas.transferControlToOffscreen();
        const order: OpenOrder = {
            canvas: offscreen,
            faces: readStageFonts(recipe.fonts),
            look,
            order: StageOrder.Open,
            recipe,
        };
        worker.postMessage(order, [offscreen]);
    });
}

import { createStageScene } from './createStageScene';
import { DoublePulse } from './DoublePulse';
import { addStageFonts } from './stageFonts';
import {
    type OpenOrder,
    type PlayOrder,
    type StageCommand,
    type StageMessage,
    StageOrder,
    StageReport,
} from './stageMessages';
import { type Stage } from './StageOptions';

export interface StageHostScope {
    readonly fonts: Pick<FontFaceSet, 'add' | 'load'>;
    postMessage: (message: StageMessage) => void;
}

export class StageHost {
    private pulse: DoublePulse | null = null;
    private stage: null | Stage = null;

    constructor(private readonly scope: StageHostScope) {}

    private async open({ canvas, faces, isDoubled, look, recipe }: OpenOrder) {
        const { fonts } = this.scope;
        if (isDoubled) this.pulse = new DoublePulse();
        try {
            addStageFonts(fonts, faces);
            await Promise.all(recipe.fonts.map((font) => fonts.load(font)));
            this.stage = await createStageScene(recipe, {
                ...look,
                canvas,
                onLost: () =>
                    this.scope.postMessage({ report: StageReport.Lost }),
                ...(this.pulse !== null && { pulse: this.pulse }),
            });
            this.scope.postMessage({ report: StageReport.Ready });
        } catch (error) {
            this.scope.postMessage({
                reason: error instanceof Error ? error.message : String(error),
                report: StageReport.Failed,
            });
        }
    }

    obey(message: StageCommand): void {
        if (message.order === StageOrder.Beat)
            this.pulse?.beat(message.time - performance.timeOrigin);
        else if (message.order === StageOrder.Open) void this.open(message);
        else if (this.stage !== null) play(this.stage, message);
    }
}

function play(stage: Stage, message: PlayOrder): void {
    switch (message.order) {
        case StageOrder.Point: {
            stage.setPointer(message.x, message.y);
            break;
        }
        case StageOrder.Progress: {
            stage.setProgress(message.progress);
            break;
        }
        case StageOrder.Recolor: {
            stage.setTokens(message.tokens);
            break;
        }
        case StageOrder.Resize: {
            stage.resize(message.size);
            break;
        }
        case StageOrder.Rest: {
            stage.rest();
            break;
        }
        case StageOrder.Start: {
            stage.start();
            break;
        }
        case StageOrder.Stop: {
            stage.stop();
            break;
        }
    }
}

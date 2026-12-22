import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { createStageScene } from '~/lib/site/stage/createStageScene';
import { DoublePulse } from '~/lib/site/stage/DoublePulse';
import { StageHost } from '~/lib/site/stage/StageHost';
import {
    type OpenOrder,
    StageOrder,
    StageReport,
} from '~/lib/site/stage/stageMessages';
import {
    type Stage,
    StageMotion,
    StageQuality,
} from '~/lib/site/stage/StageOptions';
import { StageKind } from '~/lib/site/stage/StageRecipe';
import { ColorMode } from '~/lib/theme';

vi.mock('~/lib/site/stage/createStageScene', () => ({
    createStageScene: vi.fn(),
}));

vi.stubGlobal('OffscreenCanvas', vi.fn());

const TOKENS = {
    camel: '#aaa',
    ground: '#000',
    groundAlternate: '#111',
    ink: '#fff',
    inkMuted: '#ccc',
    metalEdge: '#888',
    metalHigh: '#999',
    mode: ColorMode.Dark,
};

const OPEN: OpenOrder = {
    canvas: new OffscreenCanvas(1, 1),
    faces: [],
    isDoubled: false,
    look: {
        motion: StageMotion.Full,
        quality: StageQuality.Compact,
        tokens: TOKENS,
    },
    order: StageOrder.Open,
    recipe: { fonts: ['500 12px mono'], kind: StageKind.Headphone },
};

function createHost() {
    const fonts = { add: vi.fn(), load: vi.fn().mockResolvedValue([]) };
    const postMessage = vi.fn();
    return { fonts, host: new StageHost({ fonts, postMessage }), postMessage };
}

function createStage(): Stage {
    return {
        dispose: vi.fn(),
        resize: vi.fn(),
        rest: vi.fn(),
        setPointer: vi.fn(),
        setProgress: vi.fn(),
        setTokens: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
    };
}

describe('StageHost', () => {
    beforeEach(() => {
        vi.mocked(createStageScene).mockReset();
    });

    afterAll(() => {
        vi.unstubAllGlobals();
    });

    it('loads the fonts, prepares the scene and then follows orders', async () => {
        const stage = createStage();
        vi.mocked(createStageScene).mockResolvedValue(stage);
        const { fonts, host, postMessage } = createHost();
        host.obey(OPEN);
        await vi.waitFor(() =>
            expect(postMessage).toHaveBeenCalledWith({
                report: StageReport.Ready,
            }),
        );
        expect(fonts.load).toHaveBeenCalledWith('500 12px mono');
        const size = { height: 2, overhang: 0, pixelRatio: 3, width: 1 };
        host.obey({ order: StageOrder.Resize, size });
        host.obey({ order: StageOrder.Progress, progress: 0.4 });
        host.obey({ order: StageOrder.Start });
        expect(stage.resize).toHaveBeenCalledWith(size);
        expect(stage.setProgress).toHaveBeenCalledWith(0.4);
        expect(stage.start).toHaveBeenCalledOnce();
    });

    it('reports why a scene could not start', async () => {
        vi.mocked(createStageScene).mockRejectedValue(new Error('no WebGL'));
        const { host, postMessage } = createHost();
        host.obey(OPEN);
        await vi.waitFor(() =>
            expect(postMessage).toHaveBeenCalledWith({
                reason: 'no WebGL',
                report: StageReport.Failed,
            }),
        );
    });

    it('hands the scene a doubled pulse only when asked to', async () => {
        vi.mocked(createStageScene).mockResolvedValue(createStage());
        createHost().host.obey(OPEN);
        createHost().host.obey({ ...OPEN, isDoubled: true });
        await vi.waitFor(() =>
            expect(createStageScene).toHaveBeenCalledTimes(2),
        );
        const [plain, doubled] = vi
            .mocked(createStageScene)
            .mock.calls.map(([, options]) => options.pulse);
        expect(plain).toBeUndefined();
        expect(doubled).toBeInstanceOf(DoublePulse);
    });
});

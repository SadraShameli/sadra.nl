import { describe, expect, it, vi } from 'vitest';

import {
    StageMotion,
    type StageOptions,
    StageQuality,
} from '~/lib/site/stage/StageOptions';
import { StageScene } from '~/lib/site/stage/StageScene';
import { ColorMode } from '~/lib/theme';

const renderer = vi.hoisted(() => ({
    compileAsync: vi.fn(),
    dispose: vi.fn(),
    forceContextLoss: vi.fn(),
}));

vi.mock('three', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    PMREMGenerator: class {
        dispose = vi.fn();
        fromScene = () => ({ dispose: vi.fn(), texture: null });
    },
    WebGLRenderer: class {
        compileAsync = renderer.compileAsync;
        debug = {};
        dispose = renderer.dispose;
        forceContextLoss = renderer.forceContextLoss;
        setClearColor = vi.fn();
        shadowMap = {};
    },
}));

class PlainScene extends StageScene {
    protected applyPalette = vi.fn();
    protected layout = vi.fn();
    protected update = vi.fn();
}

function createScene(): PlainScene {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getContext').mockReturnValue(
        {} as GPUCanvasContext & WebGL2RenderingContext,
    );
    const options: StageOptions = {
        canvas,
        motion: StageMotion.Full,
        onLost: vi.fn(),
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
    return new PlainScene(options, 30);
}

describe('StageScene', () => {
    it('gives its graphics context back when it cannot be prepared', async () => {
        renderer.compileAsync.mockRejectedValue(new Error('no shaders'));
        await expect(createScene().prepare()).rejects.toThrow('no shaders');
        expect(renderer.dispose).toHaveBeenCalledOnce();
        expect(renderer.forceContextLoss).toHaveBeenCalledOnce();
    });
});

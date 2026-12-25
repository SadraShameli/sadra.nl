import { CanvasTexture, DoubleSide, RepeatWrapping } from 'three';

import {
    context2d,
    squareCanvas,
    type StageTexture,
} from '~/lib/site/stage/StageCanvas';
import { metal } from '~/lib/site/stage/StageMaterials';

const TEXTURE_SIZE = 64;

export class HeadphoneMaterials {
    private readonly pores = createPores();
    readonly copper = metal('#868686', 1, 0.3);
    readonly dark = metal('#1a1a1a', 0.75, 0.38);
    readonly foam = metal('#363636', 0, 0.92);
    readonly membrane = metal('#4d4d4d', 0.1, 0.6);
    readonly steel = metal('#c2c2c2', 1, 0.24);

    constructor() {
        this.foam.bumpMap = this.pores;
        this.foam.bumpScale = -0.7;
        this.foam.sheen = 0.5;
        this.foam.sheenRoughness = 0.6;
        this.membrane.side = DoubleSide;
        this.steel.side = DoubleSide;
    }

    dispose(): void {
        this.pores.dispose();
    }
}

function createPores(): StageTexture {
    const canvas = squareCanvas(TEXTURE_SIZE);
    const context = context2d(canvas);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
    context.fillStyle = '#303030';
    context.arc(TEXTURE_SIZE / 2, TEXTURE_SIZE / 2, 9, 0, Math.PI * 2);
    context.fill();
    const texture = new CanvasTexture(canvas);
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(64, 14);
    texture.anisotropy = 8;
    return texture;
}

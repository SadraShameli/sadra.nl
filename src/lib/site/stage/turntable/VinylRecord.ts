import {
    CanvasTexture,
    CircleGeometry,
    Mesh,
    MeshPhysicalMaterial,
    SRGBColorSpace,
} from 'three';

import { LABEL_RADIUS, RECORD_RADIUS } from '~/lib/site/record/recordGroove';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import {
    context2d,
    squareCanvas,
    type StageContext,
    type StageTexture,
} from '~/lib/site/stage/StageCanvas';
import { lathe } from '~/lib/site/stage/StageGeometry';

import { type TurntableMaterials } from './TurntableMaterials';

const LABEL_SIZE = 1024;
const HALF = LABEL_SIZE / 2;
const PAPER = '#c8ab80';
const ENGRAVING = '#3b2a1b';
const PETALS = 16;
const PETAL = { length: 440, width: 200 } as const;
const RIM = 474;
const HUB = 130;
const SPINDLE = 34;

export const RECORD_THICKNESS = 0.05;

export class VinylRecord {
    private readonly labelTexture: StageTexture;
    readonly group = new MovingPart();

    constructor(materials: TurntableMaterials) {
        const top = RECORD_THICKNESS;
        const disc = new Mesh(
            lathe([
                [RECORD_RADIUS - 0.05, top],
                [LABEL_RADIUS + 0.03, top],
                [LABEL_RADIUS - 0.02, top - 0.006],
            ]),
            materials.vinyl,
        );
        const edge = new Mesh(
            lathe([
                [0.03, 0],
                [RECORD_RADIUS - 0.03, 0],
                [RECORD_RADIUS, 0.014],
                [RECORD_RADIUS, top - 0.014],
                [RECORD_RADIUS - 0.012, top + 0.006],
                [RECORD_RADIUS - 0.05, top],
            ]),
            materials.dark,
        );
        this.labelTexture = engraveLabel();
        const paper = new Mesh(
            new CircleGeometry(LABEL_RADIUS, 96),
            new MeshPhysicalMaterial({
                map: this.labelTexture,
                roughness: 0.78,
            }),
        );
        paper.position.z = top + 0.001;
        this.group.add(disc, edge, paper);
        for (const mesh of [disc, edge, paper]) mesh.receiveShadow = true;
        edge.castShadow = true;
        disc.castShadow = true;
    }

    dispose(): void {
        this.labelTexture.dispose();
    }
}

function drawCircle(context: StageContext, radius: number): void {
    context.beginPath();
    context.arc(HALF, HALF, radius, 0, Math.PI * 2);
}

function engraveLabel(): StageTexture {
    const canvas = squareCanvas(LABEL_SIZE);
    const context = context2d(canvas);
    context.fillStyle = PAPER;
    context.fillRect(0, 0, LABEL_SIZE, LABEL_SIZE);
    context.strokeStyle = ENGRAVING;
    context.lineWidth = 9;
    for (let petal = 0; petal < PETALS; petal++) {
        context.beginPath();
        context.ellipse(
            HALF,
            HALF,
            PETAL.length,
            PETAL.width,
            (petal / PETALS) * Math.PI,
            0,
            Math.PI * 2,
        );
        context.stroke();
    }
    context.lineWidth = 12;
    drawCircle(context, RIM);
    context.stroke();
    drawCircle(context, HUB);
    context.fill();
    context.stroke();
    context.fillStyle = '#171310';
    drawCircle(context, SPINDLE);
    context.fill();
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 16;
    return texture;
}

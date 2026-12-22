import {
    CanvasTexture,
    CircleGeometry,
    Group,
    Mesh,
    MeshPhysicalMaterial,
    SRGBColorSpace,
} from 'three';

import { LABEL_RADIUS, RECORD_RADIUS } from '~/lib/site/record/recordGroove';
import { context2d, squareCanvas } from '~/lib/site/stage/StageCanvas';
import { lathe } from '~/lib/site/stage/StageGeometry';

import { type TurntableMaterials } from './TurntableMaterials';

const LABEL_SIZE = 1024;
const HALF = LABEL_SIZE / 2;

export const RECORD_THICKNESS = 0.05;

export interface RecordLabel {
    readonly artist: string;
    readonly font: string;
    readonly title: string;
}

export class VinylRecord {
    private readonly labelTexture: CanvasTexture;
    readonly group = new Group();

    constructor(materials: TurntableMaterials, label: RecordLabel) {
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
        this.labelTexture = createLabel(label);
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

function createLabel({ artist, font, title }: RecordLabel): CanvasTexture {
    const canvas = squareCanvas(LABEL_SIZE);
    const context = context2d(canvas);
    context.fillStyle = '#c8ab80';
    context.fillRect(0, 0, LABEL_SIZE, LABEL_SIZE);
    context.strokeStyle = '#3b2a1b';
    for (const [radius, width] of [
        [484, 5],
        [466, 2],
        [92, 3],
    ] as const) {
        context.lineWidth = width;
        context.beginPath();
        context.arc(HALF, HALF, radius, 0, Math.PI * 2);
        context.stroke();
    }
    context.fillStyle = '#2a1d12';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = `500 210px ${font}`;
    context.fillText(title, HALF, 258);
    context.font = `italic 500 92px ${font}`;
    context.fillText(artist, HALF, 720);
    context.fillRect(HALF - 60, 806, 120, 3);
    context.fillStyle = '#171310';
    context.beginPath();
    context.arc(HALF, HALF, 34, 0, Math.PI * 2);
    context.fill();
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 16;
    return texture;
}

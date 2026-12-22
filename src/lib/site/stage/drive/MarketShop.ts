import {
    CanvasTexture,
    CylinderGeometry,
    Group,
    Mesh,
    MeshPhysicalMaterial,
    PlaneGeometry,
    SphereGeometry,
    SRGBColorSpace,
} from 'three';

import { MovingPart } from '~/lib/site/stage/MovingPart';
import {
    context2d,
    createCanvas,
    type StageTexture,
} from '~/lib/site/stage/StageCanvas';
import { metal } from '~/lib/site/stage/StageMaterials';

import { type DriveMaterials } from './DriveMaterials';
import { block, copies, solid } from './solids';

const SIGN_WIDTH = 1024;
const SIGN_HEIGHT = 200;
const STRIPES = 15;
const STRIPE = 0.232;
const AWNING_DEPTH = 0.95;
const CRATES = [
    { color: '#c2914f', x: -1.3 },
    { color: '#e2cfa9', x: -0.62 },
    { color: '#7a4c2a', x: 0.06 },
] as const;

export class MarketShop {
    private readonly sign: StageTexture;
    readonly group = new MovingPart();

    constructor(
        private readonly materials: DriveMaterials,
        name: string,
        font: string,
    ) {
        this.sign = createSign(name, font);
        this.addWalls();
        this.addWindows();
        this.addAwning();
        this.addSign();
        this.addCrates();
    }

    private addAwning(): void {
        const { copper, white } = this.materials;
        const awning = new Group();
        const scallop = new CylinderGeometry(
            STRIPE / 2,
            STRIPE / 2,
            0.035,
            32,
        ).rotateX(Math.PI / 2);
        for (let stripe = 0; stripe < STRIPES; stripe++) {
            const x = (stripe - (STRIPES - 1) / 2) * STRIPE;
            const material = stripe % 2 === 0 ? copper : white;
            const edge = solid(scallop, material);
            edge.position.set(x, -0.01, AWNING_DEPTH / 2);
            awning.add(
                block(
                    [STRIPE, 0.035, AWNING_DEPTH],
                    [x, 0, 0],
                    material,
                    0.005,
                ),
                edge,
            );
        }
        awning.rotation.x = 0.44;
        awning.position.set(0, 1.78, 1.24);
        this.group.add(awning);
    }

    private addCrates(): void {
        for (const { color, x } of CRATES) {
            this.group.add(
                block([0.6, 0.26, 0.44], [x, 0.2, 1.34], this.materials.door),
                copies(
                    new SphereGeometry(0.075, 20, 14),
                    metal(color, 0, 0.5),
                    Array.from({ length: 15 }, (_, index) => {
                        const column = index % 5;
                        const row = Math.floor(index / 5);
                        return [
                            x - 0.22 + column * 0.11,
                            0.36 + ((column + row) % 2) * 0.025,
                            1.21 + row * 0.13,
                        ] as const;
                    }),
                ),
            );
        }
    }

    private addSign(): void {
        const face = new Mesh(
            new PlaneGeometry(2.62, 0.51),
            new MeshPhysicalMaterial({
                emissive: '#ffffff',
                emissiveIntensity: 0.4,
                emissiveMap: this.sign,
                map: this.sign,
                roughness: 0.7,
            }),
        );
        face.position.set(0, 2.78, 0.665);
        this.group.add(
            block([2.76, 0.62, 0.1], [0, 2.78, 0.6], this.materials.roof),
            face,
        );
    }

    private addWalls(): void {
        const { cream, door, roof } = this.materials;
        this.group.add(
            block([3.4, 2.3, 1.7], [0, 1.15, 0], cream, 0.04),
            block([3.64, 0.16, 1.94], [0, 2.38, 0], roof),
            block([3.46, 0.14, 1.76], [0, 0.07, 0], roof, 0.02),
            block([0.74, 1.62, 0.08], [1.18, 0.88, 0.86], door, 0.02),
        );
    }

    private addWindows(): void {
        const { brass, glow, roof } = this.materials;
        this.group.add(
            block([1.98, 1.06, 0.04], [-0.55, 1.06, 0.86], glow, 0.01),
            block([0.44, 0.78, 0.04], [1.18, 1.18, 0.9], glow, 0.01),
            block([2.14, 0.09, 0.16], [-0.55, 0.49, 0.9], roof, 0.01),
            block([2.14, 0.07, 0.1], [-0.55, 1.62, 0.88], roof, 0.01),
            block([0.03, 0.2, 0.05], [0.88, 0.86, 0.92], brass, 0.01),
        );
        for (const x of [-1.57, -0.89, -0.21, 0.47])
            this.group.add(
                block([0.06, 1.1, 0.09], [x, 1.06, 0.89], roof, 0.01),
            );
    }

    dispose(): void {
        this.sign.dispose();
    }
}

function createSign(name: string, font: string): StageTexture {
    const canvas = createCanvas(SIGN_WIDTH, SIGN_HEIGHT);
    const context = context2d(canvas);
    context.fillStyle = '#2a1910';
    context.fillRect(0, 0, SIGN_WIDTH, SIGN_HEIGHT);
    context.fillStyle = '#f0e4cd';
    context.font = `500 104px ${font}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(
        name,
        SIGN_WIDTH / 2,
        SIGN_HEIGHT / 2 + 6,
        SIGN_WIDTH - 90,
    );
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
}

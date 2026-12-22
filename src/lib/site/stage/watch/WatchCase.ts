import { type BufferGeometry, CylinderGeometry, Mesh, Shape } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { ExplodedLayer } from '~/lib/site/stage/ExplodedLayer';
import { extrude, lathe } from '~/lib/site/stage/StageGeometry';

import { type WatchMaterials } from './WatchMaterials';

const LUG_OFFSET = 0.56;
const LUG_WIDTH = 0.19;
const LUG_SIDES = [-1, 1] as const;
const CROWN_FLUTES = 28;

export class WatchCase {
    readonly back = new ExplodedLayer(-0.29, -2.75);
    readonly body = new ExplodedLayer(0, 0);
    readonly crystal = new ExplodedLayer(0.2, 2.5);

    constructor(materials: WatchMaterials) {
        this.addBody(materials);
        this.addCrystal(materials);
        this.addBack(materials);
    }

    private addBack(materials: WatchMaterials): void {
        const ring = new Mesh(
            lathe([
                [0.93, 0.03],
                [0.93, -0.03],
                [0.97, -0.05],
                [1.1, -0.02],
                [1.12, 0.03],
                [0.93, 0.03],
            ]),
            materials.polished,
        );
        const glass = new Mesh(
            lathe([
                [0.93, 0],
                [0.0001, -0.015],
            ]),
            materials.crystal,
        );
        glass.renderOrder = 2;
        this.back.group.add(ring, glass);
    }

    private addBody(materials: WatchMaterials): void {
        const middle = new Mesh(
            lathe([
                [1.02, 0.15],
                [1.13, 0.15],
                [1.16, 0.12],
                [1.175, 0.04],
                [1.175, -0.1],
                [1.15, -0.2],
                [1.12, -0.24],
                [1, -0.24],
                [1, 0.05],
                [1.02, 0.15],
            ]),
            materials.brushed,
        );
        const bezel = new Mesh(
            lathe([
                [1.155, 0.148],
                [1.15, 0.185],
                [1.12, 0.225],
                [1.07, 0.24],
                [1.035, 0.225],
                [1.005, 0.13],
                [1, 0.04],
            ]),
            materials.polished,
        );
        const lugs = new Mesh(createLugs(), materials.brushed);
        const crown = createCrown(materials);
        for (const mesh of [middle, bezel, lugs]) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
        }
        this.body.group.add(middle, bezel, lugs, crown);
    }

    private addCrystal(materials: WatchMaterials): void {
        const dome = new Mesh(
            lathe([
                [1.02, -0.02],
                [1.02, 0.02],
                [0.98, 0.045],
                [0.7, 0.06],
                [0.35, 0.067],
                [0.0001, 0.07],
            ]),
            materials.crystal,
        );
        dome.renderOrder = 3;
        this.crystal.group.add(dome);
    }

    get layers(): readonly ExplodedLayer[] {
        return [this.back, this.body, this.crystal];
    }
}

function createCrown(materials: WatchMaterials): Mesh {
    const parts: BufferGeometry[] = [];
    const barrel = new CylinderGeometry(0.105, 0.105, 0.13, 48);
    barrel.rotateZ(Math.PI / 2);
    parts.push(barrel);
    for (let index = 0; index < CROWN_FLUTES; index++) {
        const angle = (index / CROWN_FLUTES) * Math.PI * 2;
        const flute = new CylinderGeometry(0.011, 0.011, 0.12, 8);
        flute.rotateZ(Math.PI / 2);
        flute.translate(0, Math.cos(angle) * 0.106, Math.sin(angle) * 0.106);
        parts.push(flute);
    }
    const stem = new CylinderGeometry(0.05, 0.05, 0.12, 24);
    stem.rotateZ(Math.PI / 2);
    stem.translate(-0.1, 0, 0);
    parts.push(stem);
    const crown = new Mesh(mergeGeometries(parts), materials.polished);
    crown.position.set(1.28, 0, -0.04);
    crown.castShadow = true;
    return crown;
}

function createLugs(): BufferGeometry {
    const profile = new Shape();
    profile.moveTo(0.82, 0.1);
    profile.bezierCurveTo(1.05, 0.11, 1.28, 0.04, 1.44, -0.2);
    profile.quadraticCurveTo(1.45, -0.25, 1.4, -0.25);
    profile.bezierCurveTo(1.28, -0.2, 1.12, -0.19, 0.82, -0.19);
    profile.closePath();
    return mergeGeometries(
        LUG_SIDES.flatMap((vertical) =>
            LUG_SIDES.map((horizontal) => {
                const lug = extrude(profile, {
                    bevel: 0.03,
                    bevelSegments: 5,
                    depth: LUG_WIDTH,
                });
                lug.rotateX(Math.PI / 2);
                lug.rotateZ((vertical * Math.PI) / 2);
                lug.translate(horizontal * LUG_OFFSET, 0, 0);
                return lug;
            }),
        ),
    );
}

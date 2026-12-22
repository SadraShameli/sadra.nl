import { BoxGeometry, CylinderGeometry } from 'three';

import { MovingPart } from '~/lib/site/stage/MovingPart';
import { lathe } from '~/lib/site/stage/StageGeometry';

import { type DriveMaterials } from './DriveMaterials';
import { copies } from './solids';

export type GroundSpot = readonly [number, number];

export class ConeCourse {
    readonly group = new MovingPart();

    constructor(materials: DriveMaterials, spots: readonly GroundSpot[]) {
        const at = (height: number) =>
            spots.map(([x, z]) => [x, height, z] as const);
        const cone = lathe([
            [0.27, 0.05],
            [0.24, 0.07],
            [0.055, 0.78],
            [0.035, 0.8],
            [0, 0.8],
        ]).rotateX(-Math.PI / 2);
        this.group.add(
            copies(cone, materials.signal, at(0)),
            copies(
                new CylinderGeometry(0.119, 0.167, 0.19, 48, 1, true),
                materials.white,
                at(0.45),
            ),
            copies(
                new BoxGeometry(0.66, 0.05, 0.66),
                materials.rubber,
                at(0.025),
            ),
        );
    }
}

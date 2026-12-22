import {
    BufferGeometry,
    Color,
    Float32BufferAttribute,
    Group,
    LineBasicMaterial,
    LineSegments,
    Mesh,
    PlaneGeometry,
    ShadowMaterial,
} from 'three';

import { ColorMode } from '~/lib/theme';

import { type StagePalette } from './StagePalette';

const REACH = 11;
const ROUND_SHARE = 0.62;
const PITCH = 1.1;
const MARK_SIZE = 0.055;
const GROUND_SIZE = 16;

export class StageFloor {
    private readonly marks = new LineBasicMaterial({ transparent: true });
    private readonly shadow = new ShadowMaterial();
    readonly group = new Group();

    constructor() {
        const ground = new Mesh(
            new PlaneGeometry(GROUND_SIZE, GROUND_SIZE),
            this.shadow,
        );
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.group.add(new LineSegments(markGeometry(), this.marks), ground);
    }

    applyPalette(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.marks.color.copy(isNight ? palette.inkMuted : palette.metalEdge);
        this.marks.opacity = isNight ? 0.55 : 0.9;
        this.shadow.color.copy(isNight ? new Color(0x00_00_00) : palette.ink);
        this.shadow.opacity = isNight ? 0.6 : 0.28;
    }

    dispose(): void {
        this.marks.dispose();
    }
}

function markGeometry(): BufferGeometry {
    const positions: number[] = [];
    for (let x = -REACH; x <= REACH; x++) {
        for (let z = -REACH; z <= REACH; z++) {
            if (Math.hypot(x, z) > REACH * ROUND_SHARE) continue;
            const left = x * PITCH;
            const near = z * PITCH;
            positions.push(
                left - MARK_SIZE,
                0,
                near,
                left + MARK_SIZE,
                0,
                near,
                left,
                0,
                near - MARK_SIZE,
                left,
                0,
                near + MARK_SIZE,
            );
        }
    }
    return new BufferGeometry().setAttribute(
        'position',
        new Float32BufferAttribute(positions, 3),
    );
}

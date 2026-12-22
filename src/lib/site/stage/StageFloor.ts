import { Color, Mesh, PlaneGeometry, ShadowMaterial } from 'three';

import { ColorMode } from '~/lib/theme';

import { MovingPart } from './MovingPart';
import { type StagePalette } from './StagePalette';

const GROUND_SIZE = 16;

export class StageFloor {
    private readonly shadow = new ShadowMaterial();
    readonly group = new MovingPart();

    constructor() {
        const ground = new Mesh(
            new PlaneGeometry(GROUND_SIZE, GROUND_SIZE),
            this.shadow,
        );
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.group.add(ground);
    }

    applyPalette(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.shadow.color.copy(isNight ? new Color(0x00_00_00) : palette.ink);
        this.shadow.opacity = isNight ? 0.6 : 0.28;
    }

    dispose(): void {
        this.shadow.dispose();
    }
}

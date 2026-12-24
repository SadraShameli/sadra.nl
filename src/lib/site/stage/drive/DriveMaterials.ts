import {
    Color,
    DoubleSide,
    MeshBasicMaterial,
    MeshPhysicalMaterial,
} from 'three';

import { PlainFinish } from '~/lib/site/stage/PlainFinish';
import { type StagePalette } from '~/lib/site/stage/StagePalette';
import { ColorMode } from '~/lib/theme';

export class DriveMaterials {
    readonly board = new PlainFinish('#393939', 0.15, 0.5);
    readonly brass = new PlainFinish('#a1a1a1', 1, 0.3);
    readonly copper = new PlainFinish('#5b5b5b', 0, 0.75);
    readonly cream = new PlainFinish('#d7d7d7', 0, 0.85);
    readonly door = new PlainFinish('#3f3f3f', 0, 0.55);
    readonly foam = new PlainFinish('#171717', 0, 0.92);
    readonly glass = new PlainFinish('#101010', 0.3, 0.12);
    readonly glow = new MeshBasicMaterial({ color: '#cdcdcd' });
    readonly lidar = new MeshPhysicalMaterial({
        clearcoat: 0.6,
        clearcoatRoughness: 0.35,
        color: '#939393',
        metalness: 0.85,
        roughness: 0.4,
    });
    readonly plastic = new PlainFinish('#121212', 0.1, 0.38);
    readonly ribbon = new MeshPhysicalMaterial({
        color: '#dddddd',
        roughness: 0.6,
        side: DoubleSide,
    });
    readonly rim = new PlainFinish('#ababab', 1, 0.24);
    readonly roof = new PlainFinish('#292929', 0, 0.7);
    readonly rubber = new PlainFinish('#141414', 0, 0.88);
    readonly signal = new PlainFinish('#757575', 0, 0.55);
    readonly steel = new PlainFinish('#c2c2c2', 1, 0.28);
    readonly white = new PlainFinish('#e9e9e9', 0, 0.7);

    apply(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.glow.color.copy(
            new Color('#cdcdcd').multiplyScalar(isNight ? 1.15 : 1),
        );
    }
}

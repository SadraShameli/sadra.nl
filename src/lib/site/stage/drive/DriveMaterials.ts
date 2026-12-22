import {
    Color,
    DoubleSide,
    MeshBasicMaterial,
    MeshPhysicalMaterial,
} from 'three';

import { metal } from '~/lib/site/stage/StageMaterials';
import { type StagePalette } from '~/lib/site/stage/StagePalette';
import { ColorMode } from '~/lib/theme';

export class DriveMaterials {
    readonly board = metal('#4a3524', 0.15, 0.5);
    readonly brass = metal('#c39a5c', 1, 0.3);
    readonly copper = metal('#7a5233', 0, 0.75);
    readonly cream = metal('#e4d6bd', 0, 0.85);
    readonly door = metal('#5a3621', 0, 0.55);
    readonly foam = metal('#17171a', 0, 0.92);
    readonly glass = metal('#0b1118', 0.3, 0.12);
    readonly glow = new MeshBasicMaterial({ color: '#ffc27d' });
    readonly lidar = new MeshPhysicalMaterial({
        clearcoat: 0.6,
        clearcoatRoughness: 0.35,
        color: '#b88b54',
        metalness: 0.85,
        roughness: 0.4,
    });
    readonly plastic = metal('#121214', 0.1, 0.38);
    readonly ribbon = new MeshPhysicalMaterial({
        color: '#e9dcc3',
        roughness: 0.6,
        side: DoubleSide,
    });
    readonly rim = metal('#cfa468', 1, 0.24);
    readonly roof = metal('#3a2417', 0, 0.7);
    readonly rubber = metal('#141416', 0, 0.88);
    readonly signal = metal('#9c6a3c', 0, 0.55);
    readonly steel = metal('#c4c2bf', 1, 0.28);
    readonly white = metal('#efe9dd', 0, 0.7);

    apply(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.glow.color.copy(
            new Color('#ffc27d').multiplyScalar(isNight ? 1.15 : 1),
        );
    }
}

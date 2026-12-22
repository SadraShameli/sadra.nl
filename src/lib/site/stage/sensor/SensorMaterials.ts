import { PlainFinish } from '~/lib/site/stage/PlainFinish';

export class SensorMaterials {
    private readonly made = new Map<string, PlainFinish>();
    readonly steel = this.metal('#cfc6b6', 1, 0.24);

    metal(color: string, metalness: number, roughness: number): PlainFinish {
        const key = [color, metalness, roughness].join('|');
        const material =
            this.made.get(key) ?? new PlainFinish(color, metalness, roughness);
        this.made.set(key, material);
        return material;
    }
}

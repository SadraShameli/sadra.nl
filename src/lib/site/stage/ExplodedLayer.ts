import { Group } from 'three';

export class ExplodedLayer {
    readonly group = new Group();

    constructor(
        private readonly restDepth: number,
        private readonly explodedDepth: number,
    ) {
        this.group.position.z = restDepth;
    }

    spread(share: number): void {
        this.group.position.z =
            this.restDepth + (this.explodedDepth - this.restDepth) * share;
    }
}

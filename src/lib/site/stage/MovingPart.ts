import { Group, type Object3D } from 'three';

export class MovingPart extends Group {
    constructor(...parts: readonly Object3D[]) {
        super();
        if (parts.length > 0) this.add(...parts);
    }
}

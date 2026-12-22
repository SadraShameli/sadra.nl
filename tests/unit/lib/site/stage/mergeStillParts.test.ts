import {
    BoxGeometry,
    Group,
    Mesh,
    MeshBasicMaterial,
    type Object3D,
    Vector3,
} from 'three';
import { describe, expect, it } from 'vitest';

import { mergeStillParts } from '~/lib/site/stage/mergeStillParts';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import {
    BakedFinishes,
    FINISH_ATTRIBUTE,
    PlainFinish,
} from '~/lib/site/stage/PlainFinish';

function box(material: Mesh['material'], x = 0): Mesh {
    const mesh = new Mesh(new BoxGeometry(1, 1, 1), material);
    mesh.position.x = x;
    return mesh;
}

function meshesIn(root: Object3D): Mesh[] {
    const meshes: Mesh[] = [];
    root.traverse((part) => {
        if (part instanceof Mesh) meshes.push(part as Mesh);
    });
    return meshes;
}

function sizeOf(mesh: Mesh | undefined): number[] {
    mesh?.geometry.computeBoundingBox();
    return (
        mesh?.geometry.boundingBox?.getSize(new Vector3()).toArray() ?? []
    ).map((side) => Math.round(side * 1000) / 1000);
}

describe('mergeStillParts', () => {
    it('draws still parts of one material as a single mesh in the same place', () => {
        const material = new MeshBasicMaterial();
        const group = new Group();
        group.position.x = 2;
        group.scale.setScalar(2);
        group.add(box(material, 1));
        const root = new Group();
        root.add(box(material), group);
        mergeStillParts(root);
        const meshes = meshesIn(root);
        expect(meshes).toHaveLength(1);
        expect(sizeOf(meshes[0])).toEqual([5.5, 2, 2]);
    });

    it('keeps a moving part free to move', () => {
        const material = new MeshBasicMaterial();
        const wheel = new MovingPart(box(material), box(material, 3));
        wheel.position.x = 9;
        const root = new Group();
        root.add(box(material), box(material, 1), wheel);
        mergeStillParts(root);
        expect(meshesIn(wheel)).toHaveLength(1);
        expect(sizeOf(meshesIn(wheel)[0])).toEqual([4, 1, 1]);
        expect(meshesIn(root)).toHaveLength(2);
    });

    it('bakes plain finishes of different colours into one mesh', () => {
        const root = new Group();
        root.add(
            box(new PlainFinish('#ff0000', 1, 0.25)),
            box(new PlainFinish('#0000ff', 0, 0.5), 2),
        );
        mergeStillParts(root);
        const [mesh, ...others] = meshesIn(root);
        expect(others).toHaveLength(0);
        expect(mesh?.material).toBeInstanceOf(BakedFinishes);
        const colors = mesh?.geometry.getAttribute('color').array;
        const finishes = mesh?.geometry.getAttribute(FINISH_ATTRIBUTE).array;
        expect(Array.from(colors ?? []).slice(0, 3)).toEqual([1, 0, 0]);
        expect(Array.from(colors ?? []).slice(-3)).toEqual([0, 0, 1]);
        expect(Array.from(finishes ?? []).slice(0, 2)).toEqual([1, 0.25]);
        expect(Array.from(finishes ?? []).slice(-2)).toEqual([0, 0.5]);
    });

    it('leaves see-through parts and different shadow settings apart', () => {
        const solid = new MeshBasicMaterial();
        const glass = new MeshBasicMaterial({ transparent: true });
        const casting = box(solid);
        casting.castShadow = true;
        const root = new Group();
        root.add(box(glass), box(glass), casting, box(solid));
        mergeStillParts(root);
        expect(meshesIn(root)).toHaveLength(4);
    });

    it('splits a mesh with several materials by its groups', () => {
        const top = new MeshBasicMaterial();
        const side = new MeshBasicMaterial();
        const root = new Group();
        root.add(box([side, side, top, top, side, side]));
        mergeStillParts(root);
        const counts = meshesIn(root).map(
            ({ geometry }) => geometry.index?.count,
        );
        expect(counts.toSorted((a = 0, b = 0) => a - b)).toEqual([12, 24]);
    });
});

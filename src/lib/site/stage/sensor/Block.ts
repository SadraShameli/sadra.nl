import { Mesh, type MeshPhysicalMaterial } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function block(
    width: number,
    height: number,
    depth: number,
    position: readonly [number, number, number],
    material: MeshPhysicalMaterial,
): Mesh {
    const mesh = new Mesh(
        new RoundedBoxGeometry(
            width,
            height,
            depth,
            2,
            Math.min(0.012, depth / 3),
        ),
        material,
    );
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

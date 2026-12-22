import {
    type BufferGeometry,
    InstancedMesh,
    type Material,
    Matrix4,
    Mesh,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

type Triple = readonly [number, number, number];

export function block(
    size: Triple,
    position: Triple,
    material: Material,
    radius = 0.03,
): Mesh {
    const limit = Math.min(...size) / 2.02;
    const mesh = solid(
        new RoundedBoxGeometry(...size, 3, Math.min(radius, limit)),
        material,
    );
    mesh.position.set(...position);
    return mesh;
}

export function copies(
    geometry: BufferGeometry,
    material: Material,
    positions: readonly Triple[],
): InstancedMesh {
    const mesh = new InstancedMesh(geometry, material, positions.length);
    const place = new Matrix4();
    for (const [index, position] of positions.entries())
        mesh.setMatrixAt(index, place.makeTranslation(...position));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    return mesh;
}

export function solid(geometry: BufferGeometry, material: Material): Mesh {
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

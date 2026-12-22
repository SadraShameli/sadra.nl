import {
    BufferAttribute,
    BufferGeometry,
    InstancedMesh,
    type Material,
    Matrix3,
    Matrix4,
    Mesh,
    type Object3D,
    Vector3,
} from 'three';

import { MovingPart } from './MovingPart';
import { BakedFinishes, FINISH_ATTRIBUTE, PlainFinish } from './PlainFinish';

interface Batch {
    readonly castShadow: boolean;
    readonly material: Material;
    readonly pieces: Piece[];
    readonly receiveShadow: boolean;
    readonly renderOrder: number;
}

type Batches = Map<string, Batch>;

interface Piece {
    readonly count: number;
    readonly finish: null | PlainFinish;
    readonly geometry: BufferGeometry;
    readonly matrix: Matrix4;
    readonly mesh: Mesh;
    readonly start: number;
}

export function mergeStillParts(
    root: Object3D,
    bakedFinishes = new BakedFinishes(),
): void {
    const batches: Batches = new Map();
    gather(root, new Matrix4(), batches, bakedFinishes);
    const worthwhile = Array.from(batches.values()).filter(isWorthwhile);
    const pieces = worthwhile.flatMap((batch) => batch.pieces);
    const meshes = worthwhile.map(createMesh);
    for (const { mesh } of pieces) mesh.removeFromParent();
    if (meshes.length > 0) root.add(...meshes);
}

function addPieces(
    mesh: Mesh,
    matrix: Matrix4,
    batches: Batches,
    bakedFinishes: BakedFinishes,
): void {
    const { geometry, material } = mesh;
    const length = drawnLength(geometry);
    const ranges = Array.isArray(material)
        ? geometry.groups.map(({ count, materialIndex = 0, start }) => ({
              count: Math.min(count, length - start),
              own: material[materialIndex],
              start,
          }))
        : [{ count: length, own: material, start: 0 }];
    for (const { count, own, start } of ranges) {
        if (own === undefined) continue;
        const finish = own instanceof PlainFinish ? own : null;
        const drawn = finish === null ? own : bakedFinishes;
        const key = [
            drawn.id,
            mesh.castShadow,
            mesh.receiveShadow,
            mesh.renderOrder,
        ].join('|');
        const batch = batches.get(key) ?? {
            castShadow: mesh.castShadow,
            material: drawn,
            pieces: [],
            receiveShadow: mesh.receiveShadow,
            renderOrder: mesh.renderOrder,
        };
        batch.pieces.push({ count, finish, geometry, matrix, mesh, start });
        batches.set(key, batch);
    }
}

function createMesh(batch: Batch): Mesh {
    const mesh = new Mesh(mergePieces(batch.pieces), batch.material);
    mesh.castShadow = batch.castShadow;
    mesh.receiveShadow = batch.receiveShadow;
    mesh.renderOrder = batch.renderOrder;
    return mesh;
}

function drawnLength(geometry: BufferGeometry): number {
    return geometry.index?.count ?? geometry.getAttribute('position').count;
}

function gather(
    parent: Object3D,
    parentMatrix: Matrix4,
    batches: Batches,
    bakedFinishes: BakedFinishes,
): void {
    for (const child of parent.children) {
        if (child instanceof MovingPart) {
            mergeStillParts(child, bakedFinishes);
            continue;
        }
        child.updateMatrix();
        const matrix = parentMatrix.clone().multiply(child.matrix);
        if (isMergeable(child))
            addPieces(child, matrix, batches, bakedFinishes);
        gather(child, matrix, batches, bakedFinishes);
    }
}

function isMergeable(object: Object3D): object is Mesh {
    if (!(object instanceof Mesh) || object instanceof InstancedMesh)
        return false;
    const { material } = object as Mesh;
    const materials = Array.isArray(material) ? material : [material];
    return materials.every(
        ({ colorWrite, transparent }) => colorWrite && !transparent,
    );
}

function isWorthwhile({ pieces }: Batch): boolean {
    return (
        pieces.length > 1 ||
        pieces.some(({ mesh }) => Array.isArray(mesh.material))
    );
}

function mergePieces(pieces: readonly Piece[]): BufferGeometry {
    const vertexCount = pieces.reduce(
        (sum, { count, geometry }) =>
            sum +
            (geometry.index === null
                ? count
                : geometry.getAttribute('position').count),
        0,
    );
    const positions = new Float32Array(vertexCount * 3);
    const normals = new Float32Array(vertexCount * 3);
    const uvs = new Float32Array(vertexCount * 2);
    const hasFinishes = pieces.some(({ finish }) => finish !== null);
    const colors = new Float32Array(hasFinishes ? vertexCount * 3 : 0);
    const finishes = new Float32Array(hasFinishes ? vertexCount * 2 : 0);
    const indices = new Uint32Array(
        pieces.reduce((sum, { count }) => sum + count, 0),
    );
    const vector = new Vector3();
    const normalMatrix = new Matrix3();
    let base = 0;
    let written = 0;
    for (const { count, finish, geometry, matrix, start } of pieces) {
        const { index } = geometry;
        const position = geometry.getAttribute('position');
        const normal = geometry.getAttribute('normal');
        const uv = geometry.hasAttribute('uv')
            ? geometry.getAttribute('uv')
            : null;
        const first = index === null ? start : 0;
        const vertices = index === null ? count : position.count;
        normalMatrix.getNormalMatrix(matrix);
        for (let vertex = 0; vertex < vertices; vertex++) {
            const source = first + vertex;
            const target = base + vertex;
            vector
                .fromBufferAttribute(position, source)
                .applyMatrix4(matrix)
                .toArray(positions, target * 3);
            vector
                .fromBufferAttribute(normal, source)
                .applyNormalMatrix(normalMatrix)
                .toArray(normals, target * 3);
            if (finish !== null) {
                finish.color.toArray(colors, target * 3);
                finishes[target * 2] = finish.metalness;
                finishes[target * 2 + 1] = finish.roughness;
            }
            if (uv === null) continue;
            uvs[target * 2] = uv.getX(source);
            uvs[target * 2 + 1] = uv.getY(source);
        }
        for (let offset = 0; offset < count; offset++)
            indices[written + offset] =
                base + (index === null ? offset : index.getX(start + offset));
        base += vertices;
        written += count;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new BufferAttribute(normals, 3));
    geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
    if (hasFinishes) {
        geometry.setAttribute('color', new BufferAttribute(colors, 3));
        geometry.setAttribute(
            FINISH_ATTRIBUTE,
            new BufferAttribute(finishes, 2),
        );
    }
    geometry.setIndex(new BufferAttribute(indices, 1));
    return geometry;
}

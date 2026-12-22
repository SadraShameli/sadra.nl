import {
    type BufferGeometry,
    ExtrudeGeometry,
    LatheGeometry,
    Path,
    Shape,
    Vector2,
} from 'three';

import { type OutlinePoint } from './GearTrain';

const CURVE_SEGMENTS = 24;

export interface ExtrudeOptions {
    readonly bevel: number;
    readonly bevelSegments?: number;
    readonly depth: number;
}

export function circlePath(x: number, y: number, radius: number): Path {
    const path = new Path();
    path.absarc(x, y, radius, 0, Math.PI * 2, true);
    return path;
}

export function extrude(
    shape: Shape,
    { bevel, bevelSegments = 2, depth }: ExtrudeOptions,
): BufferGeometry {
    const geometry = new ExtrudeGeometry(shape, {
        bevelEnabled: bevel > 0,
        bevelOffset: -bevel,
        bevelSegments,
        bevelSize: bevel,
        bevelThickness: bevel,
        curveSegments: CURVE_SEGMENTS,
        depth: Math.max(0.0001, depth - bevel * 2),
    });
    geometry.translate(0, 0, bevel - depth / 2);
    return geometry;
}

export function lathe(
    profile: readonly OutlinePoint[],
    segments = 160,
): BufferGeometry {
    const geometry = new LatheGeometry(
        profile.map(([radius, height]) => new Vector2(radius, height)),
        segments,
    );
    geometry.rotateX(Math.PI / 2);
    return geometry;
}

export function polygonShape(points: readonly OutlinePoint[]): Shape {
    return new Shape(points.map(([x, y]) => new Vector2(x, y)));
}

export function ringSectorPath(
    inner: number,
    outer: number,
    start: number,
    end: number,
): Path {
    const path = new Path();
    path.absarc(0, 0, outer, start, end, false);
    path.absarc(0, 0, inner, end, start, true);
    path.closePath();
    return path;
}

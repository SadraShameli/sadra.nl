import {
    type BufferGeometry,
    Group,
    Mesh,
    MeshPhysicalMaterial,
    Shape,
} from 'three';

import { type OutlinePoint } from '~/lib/site/stage/GearTrain';
import { circlePath, extrude, lathe } from '~/lib/site/stage/StageGeometry';

import { block } from './Block';
import { type SensorMaterials } from './SensorMaterials';

const THREAD_RADIUS = 0.088;
const THREAD_BASE = 0.045;
const THREAD_TOP = 0.14;
const THREAD_TURNS = 5;
const CAP_RADIUS = 0.074;
const CAP_TOP = 0.285;
const NUT_RADIUS = 0.148;
const NUT_DEPTH = 0.026;
const SEGMENTS = 48;

export const PANEL_HOLE_RADIUS = THREAD_RADIUS + 0.006;

export function createPanelButton(
    color: string,
    materials: SensorMaterials,
): Group {
    const button = new Group();
    const housing = materials.metal('#0c0c0c', 0.1, 0.4);
    const cap = new MeshPhysicalMaterial({
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        color,
        metalness: 0,
        roughness: 0.28,
    });
    const parts = [
        new Mesh(lathe(housingProfile(), SEGMENTS), housing),
        new Mesh(lathe(threadProfile(), SEGMENTS), materials.steel),
        new Mesh(lathe(capProfile(), SEGMENTS), cap),
        ...[-0.04, 0.04].map((x) =>
            block(0.012, 0.035, 0.09, [x, 0, -0.175], materials.steel),
        ),
    ];
    for (const part of parts) part.castShadow = true;
    button.add(...parts);
    return button;
}

export function panelNutGeometry(x: number, y: number): BufferGeometry {
    const outline = new Shape();
    for (let side = 0; side < 6; side++) {
        const angle = (side / 6) * Math.PI * 2 + 0.3;
        const corner = [
            Math.cos(angle) * NUT_RADIUS,
            Math.sin(angle) * NUT_RADIUS,
        ] as const;
        if (side === 0) outline.moveTo(...corner);
        else outline.lineTo(...corner);
    }
    outline.closePath();
    outline.holes.push(circlePath(0, 0, PANEL_HOLE_RADIUS));
    return extrude(outline, { bevel: 0.006, depth: NUT_DEPTH }).translate(
        x,
        y,
        NUT_DEPTH / 2,
    );
}

function capProfile(): OutlinePoint[] {
    const edge = 0.024;
    const shoulder = CAP_TOP - 0.012 - edge;
    const rounding = Array.from({ length: 7 }, (_, step): OutlinePoint => {
        const angle = (step / 6) * (Math.PI / 2);
        return [
            CAP_RADIUS - edge + Math.cos(angle) * edge,
            shoulder + Math.sin(angle) * edge,
        ];
    });
    return [
        [0.05, THREAD_TOP - 0.02],
        [0.05, THREAD_TOP + 0.018],
        [CAP_RADIUS, THREAD_TOP + 0.022],
        ...rounding,
        [CAP_RADIUS * 0.4, CAP_TOP - 0.004],
        [0, CAP_TOP],
    ];
}

function housingProfile(): OutlinePoint[] {
    return [
        [0, -0.14],
        [0.092, -0.14],
        [0.1, -0.132],
        [0.1, THREAD_BASE - 0.013],
        [0.092, THREAD_BASE - 0.005],
        [0, THREAD_BASE - 0.005],
    ];
}

function threadProfile(): OutlinePoint[] {
    const pitch = (THREAD_TOP - THREAD_BASE) / THREAD_TURNS;
    const ridges = Array.from({ length: THREAD_TURNS }, (_, turn) => [
        [THREAD_RADIUS - 0.007, THREAD_BASE + turn * pitch] as const,
        [THREAD_RADIUS, THREAD_BASE + (turn + 0.5) * pitch] as const,
    ]).flat();
    return [
        ...ridges,
        [THREAD_RADIUS - 0.007, THREAD_TOP],
        [0.056, THREAD_TOP],
        [0.056, THREAD_TOP - 0.03],
    ];
}

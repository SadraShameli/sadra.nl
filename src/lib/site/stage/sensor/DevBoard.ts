import { type BufferGeometry, CylinderGeometry, Group, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { type StageContext } from '~/lib/site/stage/StageCanvas';

import { block } from './Block';
import { type SensorMaterials } from './SensorMaterials';
import {
    GOLD,
    type Silkscreen,
    SILKSCREEN_WHITE,
    type SilkscreenArea,
} from './Silkscreen';

const LENGTH = 0.98;
const WIDTH = 0.54;
const THICKNESS = 0.036;
const TOP = THICKNESS / 2;
const PIN_PITCH = 0.0605;
const PIN_ROW_Y = 0.238;
const LEFT_PINS = [
    'EN',
    'VP',
    'VN',
    'D34',
    'D35',
    'D32',
    'D33',
    'D25',
    'D26',
    'D27',
    'D14',
    'D12',
    'D13',
    'GND',
    'VIN',
] as const;
const RIGHT_PINS = [
    'D23',
    'D22',
    'TX0',
    'RX0',
    'D21',
    'D19',
    'D18',
    'D5',
    'TX2',
    'RX2',
    'D4',
    'D2',
    'D15',
    'GND',
    '3V3',
] as const;
const MODULE = { depth: 0.024, length: 0.46, width: 0.335, x: 0.262 } as const;
const ANTENNA_LENGTH = 0.115;
const SHIELD = { depth: 0.058, length: 0.318, width: 0.3 } as const;
const SHIELD_X = MODULE.x - MODULE.length / 2 + 0.014 + SHIELD.length / 2;
const MODULE_TOP = TOP + MODULE.depth;

export function createDevBoard(
    silkscreen: Silkscreen,
    materials: SensorMaterials,
): Group {
    const board = new Group();
    board.add(
        ...createBase(silkscreen, materials),
        ...createModule(silkscreen, materials),
        ...createConnectors(materials),
        ...createHeaders(materials),
    );
    return board;
}

function createBase(
    silkscreen: Silkscreen,
    materials: SensorMaterials,
): Mesh[] {
    const mask = materials.metal('#0e0e0e', 0.1, 0.36);
    const chip = materials.metal('#080808', 0.1, 0.42);
    const ceramic = materials.metal('#8e8e8e', 0.1, 0.5);
    return [
        block(LENGTH, WIDTH, THICKNESS, [0, 0, 0], mask),
        block(0.096, 0.096, 0.022, [-0.13, -0.02, TOP + 0.011], chip),
        block(0.06, 0.085, 0.034, [-0.27, 0.075, TOP + 0.017], chip),
        block(0.02, 0.05, 0.018, [-0.232, 0.075, TOP + 0.009], materials.steel),
        block(0.03, 0.016, 0.014, [-0.05, 0.12, TOP + 0.007], ceramic),
        block(0.03, 0.016, 0.014, [-0.05, 0.075, TOP + 0.007], ceramic),
        block(0.045, 0.028, 0.026, [-0.16, 0.11, TOP + 0.013], ceramic),
        block(0.016, 0.03, 0.014, [-0.27, -0.06, TOP + 0.007], ceramic),
        block(
            0.026,
            0.015,
            0.014,
            [-0.27, -0.12, TOP + 0.007],
            materials.metal('#cdcdcd', 0, 0.3),
        ),
        silkscreen.face({
            height: WIDTH,
            paint: ({ context }) => paintPinNames(context, silkscreen),
            position: [0, 0, TOP + 0.001],
            width: LENGTH,
        }),
    ];
}

function createConnectors(materials: SensorMaterials): Mesh[] {
    const dark = materials.metal('#050505', 0.2, 0.6);
    const usbZ = TOP + 0.032;
    const switches = [-1, 1].flatMap((side) => {
        const y = side * 0.148;
        const plunger = new Mesh(
            new CylinderGeometry(0.017, 0.017, 0.016, 20).rotateX(Math.PI / 2),
            dark,
        );
        plunger.position.set(-0.415, y, TOP + 0.034);
        return [
            block(
                0.066,
                0.05,
                0.028,
                [-0.415, y, TOP + 0.014],
                materials.steel,
            ),
            plunger,
        ];
    });
    return [
        block(0.13, 0.165, 0.062, [-0.455, 0, usbZ], materials.steel),
        block(0.006, 0.13, 0.034, [-0.5195, 0, usbZ], dark),
        ...switches,
    ];
}

function createHeaders(materials: SensorMaterials): Mesh[] {
    const plastic = materials.metal('#090909', 0.05, 0.5);
    const contacts: BufferGeometry[] = [];
    for (let index = 0; index < LEFT_PINS.length; index++) {
        for (const y of [-PIN_ROW_Y, PIN_ROW_Y]) {
            contacts.push(
                new CylinderGeometry(0.004, 0.017, 0.03, 10)
                    .rotateX(Math.PI / 2)
                    .translate(pinX(index), y, TOP + 0.015),
                new CylinderGeometry(0.009, 0.009, 0.13, 4)
                    .rotateX(Math.PI / 2)
                    .translate(pinX(index), y, -0.07),
            );
        }
    }
    const pins = new Mesh(
        mergeGeometries(contacts),
        materials.metal(GOLD, 1, 0.26),
    );
    return [
        pins,
        ...[-PIN_ROW_Y, PIN_ROW_Y].map((y) =>
            block(
                PIN_PITCH * LEFT_PINS.length,
                0.05,
                0.034,
                [0, y, -TOP - 0.017],
                plastic,
            ),
        ),
    ];
}

function createModule(
    silkscreen: Silkscreen,
    materials: SensorMaterials,
): Mesh[] {
    const { depth, length, width, x } = MODULE;
    return [
        block(
            length,
            width,
            depth,
            [x, 0, TOP + depth / 2],
            materials.metal('#0a0a0a', 0.1, 0.4),
        ),
        block(
            SHIELD.length,
            SHIELD.width,
            SHIELD.depth,
            [SHIELD_X, 0, MODULE_TOP + SHIELD.depth / 2],
            materials.steel,
        ),
        silkscreen.face({
            height: width * 0.94,
            paint: paintAntenna,
            position: [
                x + length / 2 - ANTENNA_LENGTH / 2,
                0,
                MODULE_TOP + 0.001,
            ],
            width: ANTENNA_LENGTH,
        }),
        silkscreen.face({
            height: SHIELD.width,
            paint: ({ context }) => paintShield(context, silkscreen),
            position: [SHIELD_X, 0, MODULE_TOP + SHIELD.depth + 0.001],
            width: SHIELD.length,
        }),
    ];
}

function paintAntenna({ context, height, width }: SilkscreenArea): void {
    const trace = new Path2D();
    const near = width * 0.2;
    const far = width * 0.8;
    const turns = 6;
    const pitch = (height * 0.84) / turns;
    context.translate(-width / 2, -height / 2);
    trace.moveTo(0, height * 0.08);
    trace.lineTo(near, height * 0.08);
    for (let turn = 0; turn < turns; turn++) {
        const y = height * 0.08 + turn * pitch;
        trace.lineTo(far, y);
        trace.lineTo(far, y + pitch / 2);
        trace.lineTo(near, y + pitch / 2);
        trace.lineTo(near, y + pitch);
    }
    context.strokeStyle = GOLD;
    context.lineWidth = 0.01;
    context.stroke(trace);
}

function paintPinNames(context: StageContext, silkscreen: Silkscreen): void {
    for (const [side, names] of [
        [-1, LEFT_PINS],
        [1, RIGHT_PINS],
    ] as const) {
        for (const [index, name] of names.entries()) {
            const x = -pinX(index);
            context.fillStyle = GOLD;
            context.fillRect(
                x - 0.0175,
                side * PIN_ROW_Y - 0.0175,
                0.035,
                0.035,
            );
            context.fillStyle = SILKSCREEN_WHITE;
            silkscreen.write(context, name, {
                align: side < 0 ? 'left' : 'right',
                size: 0.021,
                x,
                y: side * (PIN_ROW_Y - 0.025),
            });
        }
    }
}

function paintShield(context: StageContext, silkscreen: Silkscreen): void {
    context.fillStyle = '#393939';
    for (const [text, size, x] of [
        ['ESP32', 0.07, 0.085],
        ['WROOM-32', 0.036, 0.018],
        ['Wi-Fi + BT', 0.022, -0.04],
        ['2.4 GHz', 0.022, -0.075],
    ] as const)
        silkscreen.write(context, text, {
            align: 'left',
            size,
            x,
            y: -0.125,
        });
}

function pinX(index: number): number {
    return ((LEFT_PINS.length - 1) / 2 - index) * PIN_PITCH;
}

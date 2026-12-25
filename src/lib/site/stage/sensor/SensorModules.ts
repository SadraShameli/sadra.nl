import { CylinderGeometry, Group, Mesh } from 'three';

import { type StageContext } from '~/lib/site/stage/StageCanvas';

import { block } from './Block';
import { type SensorMaterials } from './SensorMaterials';
import {
    GOLD,
    type Silkscreen,
    SILKSCREEN_WHITE,
    type SilkscreenArea,
} from './Silkscreen';

const THICKNESS = 0.04;
const TOP = THICKNESS / 2;
const FACE_Z = TOP + 0.001;
const PAD_RADIUS = 0.026;
const MICROPHONE_RADIUS = 0.25;
const MICROPHONE_PADS = [
    ['L/R', 'WS', 'SCK'],
    ['SD', 'VDD', 'GND'],
] as const;
const CLIMATE = { length: 0.4, width: 0.52 } as const;
const CLIMATE_PADS = ['VCC', 'GND', 'SCL', 'SDA', 'SDO', 'CS'] as const;

export function createClimateSensor(
    silkscreen: Silkscreen,
    materials: SensorMaterials,
): Group {
    const sensor = new Group();
    const { length, width } = CLIMATE;
    const chip = materials.metal('#0a0a0a', 0.1, 0.4);
    const ceramic = materials.metal('#8e8e8e', 0.1, 0.5);
    sensor.add(
        block(
            length,
            width,
            THICKNESS,
            [0, 0, 0],
            materials.metal('#393939', 0.1, 0.36),
        ),
        block(0.12, 0.12, 0.036, [0.06, 0, TOP + 0.018], materials.steel),
        block(0.05, 0.08, 0.026, [0.06, 0.16, TOP + 0.013], chip),
        ...[-0.13, -0.17].map((y) =>
            block(0.04, 0.022, 0.016, [0.06, y, TOP + 0.008], ceramic),
        ),
        silkscreen.face({
            height: width,
            paint: ({ context }) => {
                context.fillStyle = SILKSCREEN_WHITE;
                silkscreen.write(context, 'BME680', {
                    align: 'center',
                    size: 0.058,
                    x: 0.158,
                    y: 0,
                });
                for (const [index, name] of CLIMATE_PADS.entries()) {
                    const y = (index - (CLIMATE_PADS.length - 1) / 2) * 0.082;
                    paintPad(context, -length / 2 + 0.045, y);
                    context.fillStyle = SILKSCREEN_WHITE;
                    silkscreen.write(context, name, {
                        align: 'center',
                        size: 0.032,
                        x: -length / 2 + 0.096,
                        y,
                    });
                }
            },
            position: [0, 0, FACE_Z],
            width: length,
        }),
        silkscreen.face({
            height: 0.1,
            paint: paintSensorPort,
            position: [0.06, 0, TOP + 0.037],
            width: 0.1,
        }),
    );
    return sensor;
}

export function createMicrophone(
    silkscreen: Silkscreen,
    materials: SensorMaterials,
): Group {
    const microphone = new Group();
    const board = new Mesh(
        new CylinderGeometry(
            MICROPHONE_RADIUS,
            MICROPHONE_RADIUS,
            THICKNESS,
            64,
        ).rotateX(Math.PI / 2),
        materials.metal('#202020', 0.1, 0.36),
    );
    board.castShadow = true;
    board.receiveShadow = true;
    const ceramic = materials.metal('#8e8e8e', 0.1, 0.5);
    microphone.add(
        board,
        block(0.13, 0.17, 0.042, [0, 0, TOP + 0.021], materials.steel),
        block(0.022, 0.04, 0.016, [0.105, 0.05, TOP + 0.008], ceramic),
        block(0.022, 0.04, 0.016, [-0.105, -0.05, TOP + 0.008], ceramic),
        silkscreen.face({
            height: MICROPHONE_RADIUS * 2,
            paint: ({ context }) => {
                for (const [row, names] of MICROPHONE_PADS.entries()) {
                    const side = row === 0 ? -1 : 1;
                    for (const [index, name] of names.entries()) {
                        const x = (index - 1) * 0.1;
                        paintPad(
                            context,
                            x,
                            side * (index === 1 ? 0.208 : 0.18),
                        );
                        context.fillStyle = SILKSCREEN_WHITE;
                        silkscreen.write(context, name, {
                            align: side < 0 ? 'left' : 'right',
                            size: 0.03,
                            x,
                            y: side * (index === 1 ? 0.168 : 0.14),
                        });
                    }
                }
                context.fillStyle = SILKSCREEN_WHITE;
                silkscreen.write(context, 'INMP441', {
                    align: 'center',
                    size: 0.044,
                    x: 0.196,
                    y: 0,
                });
            },
            position: [0, 0, FACE_Z],
            width: MICROPHONE_RADIUS * 2,
        }),
    );
    return microphone;
}

function paintPad(context: StageContext, x: number, y: number): void {
    context.fillStyle = GOLD;
    context.beginPath();
    context.arc(x, y, PAD_RADIUS, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#090909';
    context.beginPath();
    context.arc(x, y, PAD_RADIUS * 0.5, 0, Math.PI * 2);
    context.fill();
}

function paintSensorPort({ context }: SilkscreenArea): void {
    context.fillStyle = '#090909';
    context.beginPath();
    context.arc(0.024, -0.024, 0.011, 0, Math.PI * 2);
    context.fill();
}

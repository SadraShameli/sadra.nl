import {
    BoxGeometry,
    Group,
    Mesh,
    MeshBasicMaterial,
    MeshPhysicalMaterial,
    PlaneGeometry,
    Shape,
} from 'three';

import { circlePath, extrude } from '~/lib/site/stage/StageGeometry';

import { block } from './Block';
import { type SensorDisplay } from './SensorDisplay';
import { type SensorMaterials } from './SensorMaterials';
import { GOLD, type Silkscreen, SILKSCREEN_WHITE } from './Silkscreen';

const HALF_SIZE = 0.38;
const HOLE_OFFSET = 0.32;
const THICKNESS = 0.03;
const TOP = THICKNESS / 2;
const GLASS = { depth: 0.03, height: 0.5, width: 0.73 } as const;
const PIN_NAMES = ['GND', 'VCC', 'SCL', 'SDA'] as const;
const PIN_PITCH = 0.068;
const PIN_Y = 0.335;

export const OLED_VIEW = { height: 0.29, width: 0.58, y: 0.065 } as const;

export function createOledModule(
    display: SensorDisplay,
    silkscreen: Silkscreen,
    materials: SensorMaterials,
): Group {
    const oled = new Group();
    const outline = new Shape();
    outline.moveTo(-HALF_SIZE, -HALF_SIZE);
    outline.lineTo(HALF_SIZE, -HALF_SIZE);
    outline.lineTo(HALF_SIZE, HALF_SIZE);
    outline.lineTo(-HALF_SIZE, HALF_SIZE);
    outline.closePath();
    for (const x of [-HOLE_OFFSET, HOLE_OFFSET])
        for (const y of [-HOLE_OFFSET, HOLE_OFFSET])
            outline.holes.push(circlePath(x, y, 0.036));
    const board = new Mesh(
        extrude(outline, { bevel: 0.004, depth: THICKNESS }),
        materials.metal('#17120e', 0.1, 0.36),
    );
    board.castShadow = true;
    board.receiveShadow = true;
    const glass = new Mesh(
        new BoxGeometry(GLASS.width, GLASS.height, GLASS.depth),
        new MeshPhysicalMaterial({
            color: '#060504',
            roughness: 0.3,
            specularIntensity: 0.15,
        }),
    );
    glass.position.set(0, 0, TOP + GLASS.depth / 2);
    glass.castShadow = true;
    const screen = new Mesh(
        new PlaneGeometry(OLED_VIEW.width, OLED_VIEW.height),
        new MeshBasicMaterial({ map: display.texture }),
    );
    screen.position.set(0, OLED_VIEW.y, TOP + GLASS.depth + 0.002);
    const gold = materials.metal(GOLD, 1, 0.26);
    const pins = PIN_NAMES.map((_, index) =>
        block(0.018, 0.018, 0.2, [pinX(index), PIN_Y, -0.075], gold),
    );
    oled.add(
        board,
        glass,
        screen,
        block(
            0.3,
            0.05,
            0.012,
            [0, -GLASS.height / 2 - 0.02, TOP + 0.006],
            materials.metal('#6b3d14', 0.2, 0.35),
        ),
        block(
            PIN_PITCH * PIN_NAMES.length,
            0.06,
            0.06,
            [0, PIN_Y, -TOP - 0.03],
            materials.metal('#09090a', 0.05, 0.5),
        ),
        ...pins,
        silkscreen.face({
            height: 0.12,
            paint: ({ context }) => {
                for (const [index, name] of PIN_NAMES.entries()) {
                    context.fillStyle = GOLD;
                    context.beginPath();
                    context.arc(pinX(index), -0.02, 0.024, 0, Math.PI * 2);
                    context.fill();
                    context.fillStyle = SILKSCREEN_WHITE;
                    context.save();
                    context.translate(pinX(index), 0.03);
                    context.rotate(-Math.PI / 2);
                    silkscreen.write(context, name, {
                        align: 'center',
                        size: 0.026,
                        x: 0,
                        y: 0,
                    });
                    context.restore();
                }
            },
            position: [0, PIN_Y - 0.02, TOP + 0.001],
            width: 0.36,
        }),
    );
    return oled;
}

function pinX(index: number): number {
    return (index - (PIN_NAMES.length - 1) / 2) * PIN_PITCH;
}

import {
    type BufferGeometry,
    CanvasTexture,
    Color,
    CylinderGeometry,
    Group,
    Mesh,
    MeshBasicMaterial,
    MeshPhysicalMaterial,
    PlaneGeometry,
    RepeatWrapping,
    Shape,
    SphereGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { context2d, squareCanvas } from '~/lib/site/stage/StageCanvas';
import { circlePath, extrude } from '~/lib/site/stage/StageGeometry';

import { type SensorDisplay } from './SensorDisplay';

const HALF_WIDTH = 1.05;
const HALF_DEPTH = 0.78;
const BODY_HEIGHT = 1.12;
const CORNERS = [
    [-0.92, -0.65],
    [0.92, -0.65],
    [0.92, 0.65],
    [-0.92, 0.65],
] as const;
const SCREEN_SCREWS = [
    [-0.77, -0.34],
    [-0.13, -0.34],
    [-0.13, 0.3],
    [-0.77, 0.3],
] as const;
const SCREEN_CENTER = [-0.45, -0.02] as const;
const BUTTONS = [
    { color: '#9c2f22', y: 0.27 },
    { color: '#2f4a7a', y: -0.27 },
] as const;
const BUTTON_X = 0.32;
const LIGHTS = ['#ff5a3c', '#ffc23d', '#58c06a'] as const;
const LIGHT_X = 0.72;
const LIGHT_PITCH = 0.2;
const PIN_ROWS = 15;

interface UnitLayer {
    readonly group: Group;
    readonly lift: number;
    readonly rest: number;
}

export class SensorUnit {
    private readonly body = metal('#0b0a09', 0.1, 0.55);
    private readonly copper = metal('#b98a55', 1, 0.3);
    private readonly layers: readonly UnitLayer[];
    private readonly lights: readonly MeshPhysicalMaterial[];
    private readonly steel = metal('#cfc6b6', 1, 0.24);
    private readonly weave = createCarbonWeave();
    readonly group = new Group();

    constructor(display: SensorDisplay) {
        this.lights = LIGHTS.map(
            (color) =>
                new MeshPhysicalMaterial({
                    clearcoat: 1,
                    color: new Color(color).multiplyScalar(0.35),
                    emissive: new Color(color),
                    emissiveIntensity: 0,
                    roughness: 0.25,
                }),
        );
        this.group.add(this.createEnclosure());
        this.layers = [
            this.layer(this.createBoard(), 0.22, 0.95),
            this.layer(this.createControls(display), 0.51, 1.62),
            this.layer(this.createLid(), BODY_HEIGHT / 2 + 0.03, 2.15),
            this.layer(this.createScrews(), BODY_HEIGHT / 2 + 0.06, 2.85),
        ];
    }

    private createBoard(): Group {
        const board = new Group();
        const laminate = metal('#12201d', 0.2, 0.5);
        const chip = metal('#0c0b0a', 0.2, 0.45);
        board.add(
            block(1.5, 0.92, 0.05, [0, 0, 0], laminate),
            block(0.98, 0.52, 0.045, [-0.12, 0, 0.13], laminate),
            block(0.42, 0.36, 0.075, [0.1, 0, 0.19], this.steel),
            block(0.16, 0.18, 0.075, [-0.58, 0, 0.18], this.steel),
            block(0.14, 0.14, 0.035, [-0.3, 0.06, 0.17], chip),
            block(0.08, 0.05, 0.03, [-0.32, -0.13, 0.165], chip),
            block(0.2, 0.18, 0.09, [0.56, 0.22, 0.07], this.steel),
            block(0.26, 0.24, 0.13, [0.54, -0.2, 0.09], this.body),
        );
        const pins: BufferGeometry[] = [];
        for (let index = 0; index < PIN_ROWS; index++) {
            for (const side of [-0.235, 0.235]) {
                const pin = new CylinderGeometry(0.011, 0.011, 0.24, 6);
                pin.rotateX(Math.PI / 2);
                pin.translate(-0.56 + index * 0.063, side, 0.1);
                pins.push(pin);
            }
        }
        board.add(new Mesh(mergeGeometries(pins), this.copper));
        return board;
    }

    private createControls(display: SensorDisplay): Group {
        const controls = new Group();
        const [x, y] = SCREEN_CENTER;
        const screen = new Mesh(
            new PlaneGeometry(0.56, 0.315),
            new MeshBasicMaterial({ map: display.texture }),
        );
        screen.position.set(x, y, 0.046);
        controls.add(
            block(0.7, 0.72, 0.03, [x, y, 0], metal('#1b2530', 0.2, 0.5)),
            block(0.62, 0.44, 0.035, [x, y, 0.025], metal('#050505', 0.3, 0.1)),
            screen,
        );
        for (const { color, y: buttonY } of BUTTONS) {
            const base = new Mesh(
                new CylinderGeometry(0.15, 0.15, 0.05, 40),
                this.body,
            );
            const cap = new Mesh(
                new CylinderGeometry(0.105, 0.115, 0.13, 40),
                metal(color, 0.05, 0.35),
            );
            for (const mesh of [base, cap]) {
                mesh.rotation.x = Math.PI / 2;
                mesh.castShadow = true;
            }
            base.position.set(BUTTON_X, buttonY, 0);
            cap.position.set(BUTTON_X, buttonY, 0.085);
            controls.add(base, cap);
        }
        for (const [index, material] of this.lights.entries()) {
            const lens = new Mesh(new SphereGeometry(0.052, 24, 16), material);
            lens.scale.z = 1.35;
            lens.position.set(LIGHT_X, (1 - index) * LIGHT_PITCH, 0.08);
            controls.add(lens);
        }
        return controls;
    }

    private createEnclosure(): Group {
        const enclosure = new Group();
        const walls = roundedRectangle(HALF_WIDTH, HALF_DEPTH, 0.07);
        walls.holes.push(
            roundedRectangle(HALF_WIDTH - 0.075, HALF_DEPTH - 0.075, 0.04),
        );
        const shell = new Mesh(
            extrude(walls, { bevel: 0.012, depth: BODY_HEIGHT }),
            this.body,
        );
        const floor = block(
            HALF_WIDTH * 1.95,
            HALF_DEPTH * 1.95,
            0.05,
            [0, 0, -BODY_HEIGHT / 2 + 0.03],
            this.body,
        );
        const vent = new MeshBasicMaterial({ color: 0x03_03_02 });
        const vents = Array.from({ length: 7 }, (_, index) => {
            const slot = new Mesh(
                new RoundedBoxGeometry(0.05, 0.02, 0.34, 2, 0.01),
                vent,
            );
            slot.position.set(-0.42 + index * 0.14, -HALF_DEPTH, -0.22);
            return slot;
        });
        for (const mesh of [shell, floor]) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
        }
        const posts = CORNERS.map(([x, y]) => {
            const post = new Mesh(
                new CylinderGeometry(0.085, 0.085, BODY_HEIGHT - 0.06, 20),
                this.body,
            );
            post.rotation.x = Math.PI / 2;
            post.position.set(x, y, -0.02);
            return post;
        });
        enclosure.add(shell, floor, ...vents, ...posts);
        return enclosure;
    }

    private createLid(): Group {
        const lid = new Group();
        const outline = roundedRectangle(HALF_WIDTH, HALF_DEPTH, 0.07);
        const [x, y] = SCREEN_CENTER;
        const screenWindow = roundedRectangle(0.3, 0.19, 0.015, x, y);
        outline.holes.push(
            screenWindow,
            ...BUTTONS.map((button) => circlePath(BUTTON_X, button.y, 0.13)),
            ...LIGHTS.map((_, index) =>
                circlePath(LIGHT_X, (1 - index) * LIGHT_PITCH, 0.06),
            ),
        );
        const carbon = new MeshPhysicalMaterial({
            clearcoat: 1,
            clearcoatRoughness: 0.06,
            map: this.weave,
            metalness: 0.35,
            roughness: 0.42,
            roughnessMap: this.weave,
        });
        const plate = new Mesh(
            extrude(outline, { bevel: 0.01, depth: 0.06 }),
            carbon,
        );
        plate.castShadow = true;
        plate.receiveShadow = true;
        lid.add(plate);
        return lid;
    }

    private createScrews(): Group {
        const screws = new Group();
        const heads = [
            ...CORNERS.map(([x, y]) => screwGeometry(x, y, 0.062, 0.4)),
            ...SCREEN_SCREWS.map(([x, y]) => screwGeometry(x, y, 0.036, 0.24)),
        ];
        const mesh = new Mesh(mergeGeometries(heads), this.steel);
        mesh.castShadow = true;
        screws.add(mesh);
        return screws;
    }

    private layer(group: Group, rest: number, lift: number): UnitLayer {
        group.position.z = rest;
        this.group.add(group);
        return { group, lift, rest };
    }

    dispose(): void {
        this.weave.dispose();
    }

    light(active: null | number, elapsedSeconds: number): void {
        for (const [index, material] of this.lights.entries())
            material.emissiveIntensity =
                index === active
                    ? 2.6 + Math.sin(elapsedSeconds * 5) * 0.7
                    : 0.08;
    }

    open(share: number): void {
        for (const { group, lift, rest } of this.layers)
            group.position.z = rest + (lift - rest) * share;
    }
}

function block(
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

function createCarbonWeave(): CanvasTexture {
    const size = 128;
    const canvas = squareCanvas(size);
    const context = context2d(canvas);
    const cell = size / 8;
    for (let row = 0; row < 8; row++) {
        for (let column = 0; column < 8; column++) {
            const isWarp = (row + column) % 4 < 2;
            const gradient = isWarp
                ? context.createLinearGradient(
                      0,
                      row * cell,
                      0,
                      (row + 1) * cell,
                  )
                : context.createLinearGradient(
                      column * cell,
                      0,
                      (column + 1) * cell,
                      0,
                  );
            const peak = isWarp ? '#3d3932' : '#1d1a17';
            gradient.addColorStop(0, '#0c0b09');
            gradient.addColorStop(0.5, peak);
            gradient.addColorStop(1, '#0c0b09');
            context.fillStyle = gradient;
            context.fillRect(column * cell, row * cell, cell, cell);
        }
    }
    const texture = new CanvasTexture(canvas);
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(5, 5);
    texture.anisotropy = 8;
    return texture;
}

function metal(
    color: string,
    metalness: number,
    roughness: number,
): MeshPhysicalMaterial {
    return new MeshPhysicalMaterial({ color, metalness, roughness });
}

function roundedRectangle(
    halfWidth: number,
    halfHeight: number,
    radius: number,
    x = 0,
    y = 0,
): Shape {
    const shape = new Shape();
    const left = x - halfWidth;
    const right = x + halfWidth;
    const top = y + halfHeight;
    const bottom = y - halfHeight;
    shape.moveTo(left + radius, bottom);
    shape.lineTo(right - radius, bottom);
    shape.quadraticCurveTo(right, bottom, right, bottom + radius);
    shape.lineTo(right, top - radius);
    shape.quadraticCurveTo(right, top, right - radius, top);
    shape.lineTo(left + radius, top);
    shape.quadraticCurveTo(left, top, left, top - radius);
    shape.lineTo(left, bottom + radius);
    shape.quadraticCurveTo(left, bottom, left + radius, bottom);
    return shape;
}

function screwGeometry(
    x: number,
    y: number,
    radius: number,
    length: number,
): BufferGeometry {
    const head = new Shape();
    head.absarc(0, 0, radius, 0, Math.PI * 2, false);
    const socket = new Shape();
    for (let side = 0; side < 6; side++) {
        const angle = -(side / 6) * Math.PI * 2;
        const corner = [
            Math.cos(angle) * radius * 0.5,
            Math.sin(angle) * radius * 0.5,
        ] as const;
        if (side === 0) socket.moveTo(...corner);
        else socket.lineTo(...corner);
    }
    socket.closePath();
    head.holes.push(socket);
    const cap = extrude(head, { bevel: 0.006, depth: 0.05 });
    const shaft = new CylinderGeometry(radius * 0.5, radius * 0.5, length, 14)
        .rotateX(Math.PI / 2)
        .translate(0, 0, -length / 2)
        .toNonIndexed();
    cap.clearGroups();
    const screw = mergeGeometries([cap, shaft]);
    screw.translate(x, y, 0);
    return screw;
}

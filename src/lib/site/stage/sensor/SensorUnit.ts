import {
    type BufferGeometry,
    CanvasTexture,
    Color,
    CylinderGeometry,
    Group,
    LatheGeometry,
    Mesh,
    MeshBasicMaterial,
    MeshPhysicalMaterial,
    RepeatWrapping,
    Shape,
    Vector2,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { ExplodedLayer } from '~/lib/site/stage/ExplodedLayer';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import {
    context2d,
    squareCanvas,
    type StageTexture,
} from '~/lib/site/stage/StageCanvas';
import { circlePath, extrude } from '~/lib/site/stage/StageGeometry';
import { metal } from '~/lib/site/stage/StageMaterials';
import { ColorMode } from '~/lib/theme';

import { block } from './Block';
import { createDevBoard } from './DevBoard';
import { createOledModule, OLED_VIEW } from './OledModule';
import {
    createPanelButton,
    PANEL_HOLE_RADIUS,
    panelNutGeometry,
} from './PanelButton';
import { type SensorDisplay } from './SensorDisplay';
import { SensorMaterials } from './SensorMaterials';
import { createClimateSensor, createMicrophone } from './SensorModules';
import { Silkscreen } from './Silkscreen';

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
    { color: '#5d5d5d', y: 0.27 },
    { color: '#d7d7d7', y: -0.27 },
] as const;
const BUTTON_X = 0.32;
const LIGHTS = ['#929292', '#ababab', '#d4d4d4'] as const;
const LIGHT_X = 0.72;
const LIGHT_PITCH = 0.2;
const LENS_RADIUS = 0.052;
const LENS_BASE = 0.02;
const LENS_HEIGHT = 0.18;
const DEV_BOARD_PLACE = [0, 0.27, 0] as const;
const DEV_BOARD_SCALE = 1.4;
const CLIMATE_PLACE = [0.3, -0.42, 0] as const;
const MICROPHONE_PLACE = [-0.28, -0.42, 0] as const;
const LEAD_GAP = 0.022;
const LEAD_LENGTHS = [0.27, 0.2] as const;

const BODY_COLORS: Readonly<Record<ColorMode, string>> = {
    [ColorMode.Dark]: '#505050',
    [ColorMode.Light]: '#0a0a0a',
};
const CARBON_SHADES: Readonly<Record<ColorMode, number>> = {
    [ColorMode.Dark]: 1.9,
    [ColorMode.Light]: 1,
};

export enum SensorUnitBuild {
    Openable = 'openable',
    Sealed = 'sealed',
}

export class SensorUnit {
    private readonly boards: ExplodedLayer | null;
    private readonly materials = new SensorMaterials();
    private readonly body = metal(BODY_COLORS[ColorMode.Light], 0.1, 0.55);
    private readonly layers: readonly ExplodedLayer[];
    private readonly lights: readonly MeshPhysicalMaterial[];
    private readonly silkscreen: Silkscreen;
    private readonly weave = createCarbonWeave();
    private readonly carbon = new MeshPhysicalMaterial({
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        map: this.weave,
        metalness: 0.35,
        roughness: 0.42,
        roughnessMap: this.weave,
    });
    readonly group = new MovingPart();

    constructor(display: SensorDisplay, font: string, build: SensorUnitBuild) {
        this.silkscreen = new Silkscreen(font);
        this.lights = LIGHTS.map(
            (color) =>
                new MeshPhysicalMaterial({
                    clearcoat: 1,
                    color: new Color(color).multiplyScalar(0.6),
                    emissive: new Color(color),
                    emissiveIntensity: 0,
                    opacity: 0.88,
                    roughness: 0.22,
                    transparent: true,
                }),
        );
        this.group.add(this.createEnclosure());
        this.boards =
            build === SensorUnitBuild.Openable
                ? this.layer(this.createBoard(), 0.08, 0.72)
                : null;
        this.layers = [
            ...(this.boards === null ? [] : [this.boards]),
            this.layer(this.createControls(display), 0.51, 1.56),
            this.layer(this.createLid(), BODY_HEIGHT / 2 + 0.03, 2.24),
            this.layer(this.createScrews(), BODY_HEIGHT / 2 + 0.06, 2.85),
        ];
    }

    private createBoard(): Group {
        const boards = new Group();
        const devBoard = createDevBoard(this.silkscreen, this.materials);
        devBoard.position.set(...DEV_BOARD_PLACE);
        devBoard.scale.setScalar(DEV_BOARD_SCALE);
        const climate = createClimateSensor(this.silkscreen, this.materials);
        climate.position.set(...CLIMATE_PLACE);
        const microphone = createMicrophone(this.silkscreen, this.materials);
        microphone.position.set(...MICROPHONE_PLACE);
        boards.add(devBoard, climate, microphone);
        return boards;
    }

    private createControls(display: SensorDisplay): Group {
        const controls = new Group();
        const oled = createOledModule(display, this.silkscreen, this.materials);
        oled.position.set(...SCREEN_CENTER, 0);
        controls.add(oled);
        for (const { color, y: buttonY } of BUTTONS) {
            const button = createPanelButton(color, this.materials);
            button.position.set(BUTTON_X, buttonY, 0);
            controls.add(button);
        }
        for (const [index, material] of this.lights.entries())
            controls.add(this.createLight(material, (1 - index) * LIGHT_PITCH));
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
        const vent = new MeshBasicMaterial({ color: 0x03_03_03 });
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
        const screenWindow = roundedRectangle(
            OLED_VIEW.width / 2 + 0.02,
            OLED_VIEW.height / 2 + 0.02,
            0.012,
            x,
            y + OLED_VIEW.y,
        );
        outline.holes.push(
            screenWindow,
            ...BUTTONS.map((button) =>
                circlePath(BUTTON_X, button.y, PANEL_HOLE_RADIUS),
            ),
            ...LIGHTS.map((_, index) =>
                circlePath(LIGHT_X, (1 - index) * LIGHT_PITCH, 0.06),
            ),
        );
        const plate = new Mesh(
            extrude(outline, { bevel: 0.01, depth: 0.06 }),
            this.carbon,
        );
        plate.castShadow = true;
        plate.receiveShadow = true;
        lid.add(plate);
        return lid;
    }

    private createLight(material: MeshPhysicalMaterial, y: number): Group {
        const light = new Group();
        const lens = new Mesh(lensGeometry(), material);
        lens.castShadow = true;
        const leads = LEAD_LENGTHS.flatMap((length, index) => {
            const x = (index === 0 ? -1 : 1) * LEAD_GAP;
            const post = index === 0 ? 0.05 : 0.07;
            return [
                block(
                    0.013,
                    0.013,
                    length,
                    [x, 0, LENS_BASE - length / 2],
                    this.materials.steel,
                ),
                block(
                    index === 0 ? 0.018 : 0.034,
                    0.02,
                    post,
                    [x * 0.75, 0, LENS_BASE + post / 2],
                    this.materials.steel,
                ),
            ];
        });
        light.add(...leads, lens);
        light.position.set(LIGHT_X, y, 0);
        return light;
    }

    private createScrews(): Group {
        const screws = new Group();
        const heads = [
            ...CORNERS.map(([x, y]) => screwGeometry(x, y, 0.062, 0.4)),
            ...SCREEN_SCREWS.map(([x, y]) => screwGeometry(x, y, 0.036, 0.24)),
        ];
        const nuts = BUTTONS.map(({ y }) => panelNutGeometry(BUTTON_X, y));
        for (const geometry of [heads, nuts]) {
            const mesh = new Mesh(
                mergeGeometries(geometry),
                this.materials.steel,
            );
            mesh.castShadow = true;
            screws.add(mesh);
        }
        return screws;
    }

    private layer(part: Group, rest: number, lift: number): ExplodedLayer {
        const layer = new ExplodedLayer(rest, lift);
        layer.group.add(part);
        this.group.add(layer.group);
        return layer;
    }

    applyMode(mode: ColorMode): void {
        this.body.color.set(BODY_COLORS[mode]);
        this.carbon.color.setScalar(CARBON_SHADES[mode]);
    }

    dispose(): void {
        this.silkscreen.dispose();
        this.weave.dispose();
    }

    light(active: null | number, elapsedSeconds: number): void {
        for (const [index, material] of this.lights.entries())
            material.emissiveIntensity =
                index === active
                    ? 1.15 + Math.sin(elapsedSeconds * 5) * 0.3
                    : 0.08;
    }

    open(share: number): void {
        for (const layer of this.layers) layer.spread(share);
        if (this.boards !== null) this.boards.group.visible = share > 0;
    }
}

function createCarbonWeave(): StageTexture {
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
            const peak = isWarp ? '#393939' : '#1a1a1a';
            gradient.addColorStop(0, '#0b0b0b');
            gradient.addColorStop(0.5, peak);
            gradient.addColorStop(1, '#0b0b0b');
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

function lensGeometry(): BufferGeometry {
    const shoulder = LENS_HEIGHT - LENS_RADIUS;
    const dome = Array.from({ length: 11 }, (_, step) => {
        const angle = (step / 10) * (Math.PI / 2);
        return new Vector2(
            Math.cos(angle) * LENS_RADIUS,
            shoulder + Math.sin(angle) * LENS_RADIUS,
        );
    });
    const rim = LENS_RADIUS * 1.22;
    return new LatheGeometry(
        [
            new Vector2(0, 0),
            new Vector2(rim, 0),
            new Vector2(rim, 0.018),
            new Vector2(LENS_RADIUS, 0.018),
            ...dome,
        ],
        32,
    )
        .rotateX(Math.PI / 2)
        .translate(0, 0, LENS_BASE);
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

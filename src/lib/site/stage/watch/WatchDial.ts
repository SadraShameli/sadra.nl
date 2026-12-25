import {
    type BufferGeometry,
    CanvasTexture,
    CylinderGeometry,
    Mesh,
    MeshBasicMaterial,
    PlaneGeometry,
    Shape,
    SRGBColorSpace,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import {
    CANDLE_BOX_HEIGHT,
    CandleKind,
    DecorativeSeries,
} from '~/lib/site/DecorativeSeries';
import { MarketStatus } from '~/lib/site/NyseBell';
import { ExplodedLayer } from '~/lib/site/stage/ExplodedLayer';
import {
    context2d,
    squareCanvas,
    type StageContext,
} from '~/lib/site/stage/StageCanvas';
import { circlePath, extrude, lathe } from '~/lib/site/stage/StageGeometry';
import { type StagePalette } from '~/lib/site/stage/StagePalette';
import { type WatchContent } from '~/lib/site/stage/StageRecipe';

import { type WatchMaterials } from './WatchMaterials';

const PRINT_SIZE = 1536;
const PRINT_REACH = 1.02;
const HOURS = 12;
const MINUTES = 60;
const INDEX_RADIUS = 0.735;
const INDEX_SWING = 0.1;
const HOUR_ANGLE = (Math.PI * 2) / HOURS;

export interface DialFonts {
    readonly mono: string;
    readonly serif: string;
}

export class WatchDial {
    private readonly canvas = squareCanvas(PRINT_SIZE);
    private readonly print = new CanvasTexture(this.canvas);
    private status = MarketStatus.Closed;
    readonly indices = new ExplodedLayer(0.062, 1.05);
    readonly plate = new ExplodedLayer(0.035, 0.62);

    constructor(
        materials: WatchMaterials,
        private readonly content: WatchContent,
        private palette: StagePalette,
    ) {
        this.print.colorSpace = SRGBColorSpace;
        this.print.anisotropy = 8;
        this.addPlate(materials);
        this.addIndices(materials);
    }

    private addIndices(materials: WatchMaterials): void {
        const { frames, solids, wells } = createCandleIndices();
        const solid = new Mesh(solids, materials.gilt);
        const frame = new Mesh(frames, materials.gilt);
        const well = new Mesh(wells, materials.dark);
        for (const mesh of [solid, frame, well]) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
        }
        this.indices.group.add(solid, frame, well);
    }

    private addPlate(materials: WatchMaterials): void {
        const face = new Mesh(
            lathe([
                [0.0001, -0.012],
                [1, -0.012],
                [1, 0],
                [0.9, 0.004],
                [0.895, 0.001],
                [0.585, 0.001],
                [0.58, -0.004],
                [0.0001, -0.004],
            ]),
            materials.dial,
        );
        face.receiveShadow = true;
        face.castShadow = true;
        const print = new Mesh(
            new PlaneGeometry(PRINT_REACH * 2, PRINT_REACH * 2),
            new MeshBasicMaterial({
                depthWrite: false,
                map: this.print,
                polygonOffset: true,
                polygonOffsetFactor: -2,
                transparent: true,
            }),
        );
        print.position.z = 0.006;
        print.renderOrder = 1;
        this.plate.group.add(face, print);
    }

    private paint(): void {
        const context = context2d(this.canvas);
        const { camel, ink, inkMuted } = this.palette;
        const unit = PRINT_SIZE / 2 / PRINT_REACH;
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, PRINT_SIZE, PRINT_SIZE);
        context.translate(PRINT_SIZE / 2, PRINT_SIZE / 2);
        for (let minute = 0; minute < MINUTES; minute++) {
            const isHour = minute % 5 === 0;
            context.save();
            context.rotate((minute / MINUTES) * Math.PI * 2);
            context.fillStyle = `#${(isHour ? camel : inkMuted).getHexString()}`;
            const width = unit * (isHour ? 0.012 : 0.0045);
            context.fillRect(
                -width / 2,
                -unit * 0.975,
                width,
                unit * (isHour ? 0.05 : 0.034),
            );
            context.restore();
        }
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillStyle = `#${camel.getHexString()}`;
        context.font = `italic 400 ${String(unit * 0.13)}px ${this.content.serif}`;
        context.fillText('New York', 0, -unit * 0.33);
        context.fillStyle = `#${inkMuted.getHexString()}`;
        context.letterSpacing = `${String(unit * 0.018)}px`;
        context.font = `500 ${String(unit * 0.038)}px ${this.content.mono}`;
        context.fillText('AUTOMATIC', unit * 0.009, -unit * 0.22);
        this.paintStatus(context, unit, `#${ink.getHexString()}`);
        this.print.needsUpdate = true;
    }

    private paintStatus(
        context: StageContext,
        unit: number,
        ink: string,
    ): void {
        const width = unit * 0.5;
        const height = unit * 0.105;
        const y = unit * 0.33;
        context.strokeStyle = `#${this.palette.camel.getHexString()}`;
        context.lineWidth = unit * 0.005;
        context.strokeRect(-width / 2, y - height / 2, width, height);
        context.fillStyle = ink;
        context.letterSpacing = `${String(unit * 0.012)}px`;
        context.font = `500 ${String(unit * 0.045)}px ${this.content.mono}`;
        context.fillText(
            `NYSE ${this.content.status[this.status]}`,
            unit * 0.006,
            y,
        );
        context.letterSpacing = '0px';
    }

    get layers(): readonly ExplodedLayer[] {
        return [this.plate, this.indices];
    }

    applyPalette(palette: StagePalette): void {
        this.palette = palette;
        this.paint();
    }

    dispose(): void {
        this.print.dispose();
    }

    showStatus(status: MarketStatus): void {
        if (status === this.status) return;
        this.status = status;
        this.paint();
    }
}

function createCandleIndices(): Readonly<
    Record<'frames' | 'solids' | 'wells', BufferGeometry>
> {
    const candles = new DecorativeSeries(7).candles(HOURS);
    const frames: BufferGeometry[] = [];
    const solids: BufferGeometry[] = [];
    const wells: BufferGeometry[] = [];
    for (const [index, candle] of candles.entries()) {
        const isQuarter = index % 3 === 0;
        const body =
            0.075 +
            (candle.bodyHeight / CANDLE_BOX_HEIGHT) * 1.1 +
            (isQuarter ? 0.05 : 0);
        const width = isQuarter ? 0.078 : 0.058;
        const middle =
            INDEX_RADIUS +
            (0.5 -
                (candle.bodyTop + candle.bodyHeight / 2) / CANDLE_BOX_HEIGHT) *
                INDEX_SWING;
        const place = (geometry: BufferGeometry) => {
            geometry.translate(0, middle, 0);
            geometry.rotateZ(-index * HOUR_ANGLE);
            return geometry.index === null ? geometry : geometry.toNonIndexed();
        };
        const wick = new CylinderGeometry(0.0055, 0.0055, body + 0.11, 8);
        solids.push(place(wick));
        if (isQuarter || candle.kind === CandleKind.Falling) {
            const solid = new RoundedBoxGeometry(width, body, 0.045, 2, 0.008);
            solids.push(place(solid));
            continue;
        }
        const outline = rectangle(width, body);
        outline.holes.push(rectangle(width - 0.022, body - 0.022));
        frames.push(place(extrude(outline, { bevel: 0.004, depth: 0.045 })));
        wells.push(
            place(
                new RoundedBoxGeometry(
                    width - 0.016,
                    body - 0.016,
                    0.022,
                    1,
                    0.002,
                ),
            ),
        );
    }
    const hub = new Shape();
    hub.absarc(0, 0, 0.05, 0, Math.PI * 2, false);
    hub.holes.push(circlePath(0, 0, 0.025));
    solids.push(extrude(hub, { bevel: 0.004, depth: 0.02 }));
    return {
        frames: mergeGeometries(frames),
        solids: mergeGeometries(solids),
        wells: mergeGeometries(wells),
    };
}

function rectangle(width: number, height: number): Shape {
    const shape = new Shape();
    shape.moveTo(-width / 2, -height / 2);
    shape.lineTo(width / 2, -height / 2);
    shape.lineTo(width / 2, height / 2);
    shape.lineTo(-width / 2, height / 2);
    shape.closePath();
    return shape;
}

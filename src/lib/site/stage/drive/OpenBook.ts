import {
    type BufferGeometry,
    CanvasTexture,
    DoubleSide,
    MeshPhysicalMaterial,
    PlaneGeometry,
    Shape,
    SRGBColorSpace,
} from 'three';

import {
    clampUnit,
    easeInOut,
    easeOutExpo,
    mix,
} from '~/lib/site/stage/MotionTrack';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import {
    context2d,
    createCanvas,
    type StageTexture,
} from '~/lib/site/stage/StageCanvas';
import { extrude } from '~/lib/site/stage/StageGeometry';
import { type StagePalette } from '~/lib/site/stage/StagePalette';

import { type DriveMaterials } from './DriveMaterials';
import { IranMap } from './IranMap';
import { block, solid } from './solids';

const PAGE_WIDTH = 2.3;
const PAGE_DEPTH = 3;
const COVER = 0.07;
const COVER_MARGIN = 0.1;
const HALF_THICKNESS = 0.34;
const GUTTER = 0.16;
const BULGE_STEPS = 28;
const LEAVES = 6;
const LEAF_STAGGER = 0.04;
const OPENED = 0.45;
const MAP_STARTS = 0.74;
const MAP_LIES = -Math.PI / 2;
const MAP_STANDS = -0.16;
const MAP_BACK = -0.12;
const PAGE_PIXELS = [720, 940] as const;
const MARGIN = 84;
const LINE_STEP = 44;

export class OpenBook {
    private readonly leaves: readonly MovingPart[];
    private readonly left = new MovingPart();
    private readonly map = new IranMap();
    private readonly page: StageTexture;
    private readonly paper: MeshPhysicalMaterial;
    private readonly spine = new MovingPart();
    private readonly standing = new MovingPart();
    private readonly titlePage: StageTexture;
    readonly group = new MovingPart();

    constructor(
        private readonly materials: DriveMaterials,
        title: string,
        font: string,
    ) {
        this.page = createPage(font, null);
        this.titlePage = createPage(font, title);
        this.paper = paperOf(this.page);
        const book = new MovingPart();
        const surface = createSurface();
        this.addHalf(book, 1, surface, paperOf(this.titlePage));
        this.addHalf(this.left, -1, surface, this.paper);
        this.leaves = Array.from({ length: LEAVES }, () => {
            const leaf = new MovingPart();
            leaf.add(solid(surface, this.paper));
            return leaf;
        });
        this.spine.add(
            block(
                [HALF_THICKNESS * 2, COVER, PAGE_DEPTH + COVER_MARGIN * 2],
                [0, 0, 0],
                materials.plastic,
                0.02,
            ),
        );
        this.standing.position.z = MAP_BACK;
        this.standing.add(this.map.group);
        book.position.y = HALF_THICKNESS + COVER;
        book.add(this.left, this.spine, this.standing, ...this.leaves);
        this.group.add(book);
    }

    private addHalf(
        half: MovingPart,
        side: -1 | 1,
        surface: BufferGeometry,
        paper: MeshPhysicalMaterial,
    ): void {
        const { cream, plastic } = this.materials;
        const pages = solid(createPages(), cream);
        const face = solid(surface, paper);
        face.position.y = 0.004;
        if (side < 0) {
            pages.rotation.y = Math.PI;
            face.scale.x = -1;
        }
        const coverWidth = PAGE_WIDTH + COVER_MARGIN;
        half.add(
            pages,
            face,
            block(
                [coverWidth, COVER, PAGE_DEPTH + COVER_MARGIN * 2],
                [(side * coverWidth) / 2, -HALF_THICKNESS - COVER / 2, 0],
                plastic,
                0.02,
            ),
        );
    }

    applyPalette(palette: StagePalette): void {
        this.map.applyPalette(palette);
    }

    dispose(): void {
        this.page.dispose();
        this.titlePage.dispose();
    }

    open(share: number, elapsedSeconds: number): void {
        const opened = easeInOut(clampUnit(share / OPENED));
        this.left.rotation.z = -Math.PI * (1 - opened);
        this.spine.rotation.z = (-Math.PI / 2) * (1 - opened);
        this.spine.position
            .set(0, -mix(COVER / 2, HALF_THICKNESS + COVER / 2, opened), 0)
            .applyAxisAngle(this.spine.up.set(0, 0, 1), this.spine.rotation.z);
        for (const [index, leaf] of this.leaves.entries()) {
            const turned = easeInOut(
                clampUnit((share - 0.12 - index * LEAF_STAGGER) / OPENED),
            );
            const angle = Math.PI * Math.min(opened, turned);
            leaf.rotation.z = angle;
            leaf.scale.y = Math.cos(angle);
            leaf.position.y = 0.008 + index * 0.002;
            leaf.visible = opened > 0 && turned < 1;
        }
        const risen = easeOutExpo(
            clampUnit((share - MAP_STARTS) / (1 - MAP_STARTS)),
        );
        this.standing.visible = risen > 0;
        this.standing.scale.setScalar(Math.max(0.001, mix(0.3, 1, risen)));
        this.standing.rotation.x = mix(MAP_LIES, MAP_STANDS, risen);
        this.map.sway(elapsedSeconds);
        this.map.pulse(elapsedSeconds);
    }
}

function createPage(font: string, title: null | string): StageTexture {
    const [width, height] = PAGE_PIXELS;
    const canvas = createCanvas(width, height);
    const context = context2d(canvas);
    context.fillStyle = '#e4e4e4';
    context.fillRect(0, 0, width, height);
    context.fillStyle = '#1b1b1b';
    if (title !== null) {
        context.direction = 'rtl';
        context.font = `500 88px ${font}`;
        context.textAlign = 'center';
        context.fillText(title, width / 2, height - 270, width - MARGIN);
        context.fillRect(width / 2 - 60, height - 200, 120, 3);
    }
    context.fillStyle = '#8f8f8f';
    const last = height - (title === null ? MARGIN : 400);
    for (let line = 0, y = MARGIN; y < last; y += LINE_STEP, line++) {
        const length =
            (width - MARGIN * 2) *
            (line % 6 === 5 ? 0.46 : 0.94 + (line % 3) * 0.03);
        context.fillRect(width - MARGIN - length, y, length, 9);
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 16;
    return texture;
}

function createPages(): BufferGeometry {
    const outline = new Shape();
    outline.moveTo(0, -HALF_THICKNESS);
    for (let step = 0; step <= BULGE_STEPS; step++) {
        const share = step / BULGE_STEPS;
        outline.lineTo(share * PAGE_WIDTH, pageHeight(share));
    }
    outline.lineTo(PAGE_WIDTH, -HALF_THICKNESS);
    outline.closePath();
    return extrude(outline, { bevel: 0, depth: PAGE_DEPTH });
}

function createSurface(): BufferGeometry {
    const surface = new PlaneGeometry(PAGE_WIDTH, PAGE_DEPTH, BULGE_STEPS, 1)
        .rotateX(-Math.PI / 2)
        .translate(PAGE_WIDTH / 2, 0, 0);
    const position = surface.getAttribute('position');
    for (let index = 0; index < position.count; index++)
        position.setY(index, pageHeight(position.getX(index) / PAGE_WIDTH));
    surface.computeVertexNormals();
    return surface;
}

function pageHeight(share: number): number {
    return -GUTTER * (1 - share) ** 5 - 0.07 * share ** 2;
}

function paperOf(map: StageTexture): MeshPhysicalMaterial {
    return new MeshPhysicalMaterial({
        map,
        roughness: 0.85,
        side: DoubleSide,
    });
}

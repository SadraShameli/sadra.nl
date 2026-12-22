import { CylinderGeometry, Mesh, type MeshPhysicalMaterial } from 'three';
import {
    mergeGeometries,
    toCreasedNormals,
} from 'three/addons/utils/BufferGeometryUtils.js';

import { type OutlinePoint } from '~/lib/site/stage/GearTrain';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import {
    circlePath,
    extrude,
    polygonShape,
} from '~/lib/site/stage/StageGeometry';

import { EarCup } from './EarCup';
import { HeadphoneMaterials } from './HeadphoneMaterials';

const CUP_X = 0.94;
const BAND_CENTER_Y = 0.62;
const BAND_RADIUS = 1.02;
const BAND_LIFT = 0.62;
const LINING_LIFT = 0.26;
const POST_LIFT = 0.3;
const POST_HOLES = 5;
const ARC_POINTS = 120;
const CREASE_RADIANS = 0.6;
const SIDES = [-1, 1] as const;

export class Headphone {
    private readonly band: MovingPart;
    private readonly cups: readonly EarCup[];
    private readonly lining: MovingPart;
    private readonly materials = new HeadphoneMaterials();
    private readonly posts = new MovingPart();
    readonly group = new MovingPart();

    constructor() {
        this.band = this.arc({
            depth: 0.36,
            from: 0.1,
            inner: BAND_RADIUS,
            material: this.materials.steel,
            outer: BAND_RADIUS + 0.032,
        });
        this.lining = this.arc({
            depth: 0.3,
            from: 0.36,
            inner: BAND_RADIUS - 0.1,
            material: this.materials.foam,
            outer: BAND_RADIUS - 0.012,
        });
        this.cups = SIDES.map((side) => {
            const cup = new EarCup(this.materials);
            cup.group.position.x = side * CUP_X;
            cup.group.rotation.y = (side * Math.PI) / 2;
            this.posts.add(this.createPost(side));
            return cup;
        });
        this.group.add(
            this.band,
            this.lining,
            this.posts,
            ...this.cups.map(({ group }) => group),
        );
    }

    private arc({
        depth,
        from,
        inner,
        material,
        outer,
    }: {
        readonly depth: number;
        readonly from: number;
        readonly inner: number;
        readonly material: MeshPhysicalMaterial;
        readonly outer: number;
    }): MovingPart {
        const along = (radius: number) =>
            Array.from({ length: ARC_POINTS + 1 }, (_, index): OutlinePoint => {
                const angle =
                    from + (index / ARC_POINTS) * (Math.PI - from * 2);
                return [Math.cos(angle) * radius, Math.sin(angle) * radius];
            });
        const outline = polygonShape([
            ...along(outer),
            ...along(inner).toReversed(),
        ]);
        const bevel = Math.min(0.03, (outer - inner) / 4);
        const geometry = extrude(outline, { bevel, bevelSegments: 3, depth });
        const mesh = new Mesh(
            toCreasedNormals(geometry, CREASE_RADIANS),
            material,
        );
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const part = new MovingPart(mesh);
        part.position.y = BAND_CENTER_Y;
        return part;
    }

    private createPost(side: number): Mesh {
        const width = 0.062;
        const bottom = 0.5;
        const top = 1.16;
        const strip = polygonShape([
            [-width, bottom],
            [width, bottom],
            [width, top - 0.03],
            [width - 0.03, top],
            [-width + 0.03, top],
            [-width, top - 0.03],
        ]);
        strip.holes.push(
            ...Array.from({ length: POST_HOLES }, (_, index) =>
                circlePath(0, 0.72 + index * 0.095, 0.03),
            ),
        );
        const plate = extrude(strip, { bevel: 0.004, depth: 0.026 });
        plate.clearGroups();
        const pin = new CylinderGeometry(0.024, 0.024, 0.16, 20)
            .rotateX(Math.PI / 2)
            .translate(0, 0.815, 0)
            .toNonIndexed();
        const post = new Mesh(
            mergeGeometries([plate, pin]),
            this.materials.dark,
        );
        post.rotation.y = (side * Math.PI) / 2;
        post.position.x = side * (BAND_RADIUS + 0.05);
        post.castShadow = true;
        return post;
    }

    dispose(): void {
        this.materials.dispose();
    }

    open(share: number): void {
        for (const cup of this.cups) cup.open(share);
        this.band.position.y = BAND_CENTER_Y + share * BAND_LIFT;
        this.lining.position.y = BAND_CENTER_Y + share * LINING_LIFT;
        this.posts.position.y = share * POST_LIFT;
    }
}

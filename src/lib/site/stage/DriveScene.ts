import {
    Color,
    DirectionalLight,
    Fog,
    MathUtils,
    Mesh,
    PlaneGeometry,
    PointLight,
    ShadowMaterial,
    Vector3,
} from 'three';

import { DriveTimeline, TitlePresence } from '~/lib/site/drive/driveTimeline';
import { ColorMode } from '~/lib/theme';

import { CandleSkyline } from './drive/CandleSkyline';
import { ConeCourse, type GroundSpot } from './drive/ConeCourse';
import { DriveMaterials } from './drive/DriveMaterials';
import { GroundLights } from './drive/GroundLights';
import { MarketShop } from './drive/MarketShop';
import { OpenBook } from './drive/OpenBook';
import { PaintedTitle } from './drive/PaintedTitle';
import { Road } from './drive/Road';
import { Robot } from './drive/Robot';
import { ShiftBoard } from './drive/ShiftBoard';
import { clampUnit, damp, mix } from './MotionTrack';
import { SensorDisplay } from './sensor/SensorDisplay';
import { SensorUnit, SensorUnitBuild } from './sensor/SensorUnit';
import { StageMotion, type StageOptions, StageQuality } from './StageOptions';
import { type StagePalette } from './StagePalette';
import { type DriveContent } from './StageRecipe';
import { isTallStage, type StageFrame, StageScene } from './StageScene';

const FIELD_OF_VIEW = 26;
const NEAR = 3;
const FAR = 120;
const SCAN_SPEED = 2.4;
const LIGHT_OFFSET = new Vector3(-6, 13, 8);
const SHADOW_REACH = 12;
const SIGHT = 12.6;
const STEERING = 1.9;
const TALL_FOCUS = 0.68;
const TALL_CROP = 0.76;
const DRIVING_HEIGHT = 440;
const LEAN = 0.5;

const ROAD: readonly GroundSpot[] = [
    [-34, 3],
    [-24, 1.4],
    [-14, -0.6],
    [-5, 0],
    [3, 1.1],
    [11, -0.4],
    [18, 0.6],
    [25, 0],
    [30, 1.7],
    [35, -1.2],
    [40, 1.1],
    [46, 0.2],
    [54, 0.1],
    [60, 1.3],
    [66, 0],
    [72, 0.2],
    [78, 1.2],
    [84, 0.2],
    [92, 0.2],
    [102, 2.4],
    [118, 1],
];
const CONES: readonly GroundSpot[] = [
    [30, -0.5],
    [35.2, 1.1],
    [38.7, -1.3],
];
const TALL_START = -8.4;
export const PARKING = [-16, -5.4, 2.6, 17, 35.4, 48.2, 65.8, 83.4] as const;
const SKYLINE: GroundSpot = [5, -5.4];
const SENSOR: GroundSpot = [18.9, -4.1];
const SHOP: GroundSpot = [51.6, -3.9];
const SHIFTS: GroundSpot = [69.4, -3.7];
const BOOK: GroundSpot = [87.4, -3.4];
const SHIFTS_STOP = 4;
const BOOK_STOP = 5;
const COMES_INTO_VIEW = 0.5;
const OPENING_PACE = 2.4;
const TITLE: GroundSpot = [-4.4, 3.7];

interface View {
    readonly centered: number;
    readonly focus: readonly [number, number, number];
    readonly height: number;
    readonly pitch: number;
    readonly tall?: { readonly width: number; readonly y: number };
    readonly width: number;
    readonly yaw: number;
}

const TITLE_VIEW: View = {
    centered: 1,
    focus: [-4.6, 0.3, 1.9],
    height: 6.4,
    pitch: 0.62,
    tall: { width: 6.4, y: 0.47 },
    width: 12,
    yaw: 0.06,
};

export const VIEWS: readonly View[] = [
    { ...TITLE_VIEW, pitch: 0.72, tall: { width: 6.4, y: 0.24 } },
    TITLE_VIEW,
    {
        centered: 0,
        focus: [4.2, 1.3, -1.4],
        height: 6.6,
        pitch: 0.36,
        tall: { width: 10, y: TALL_FOCUS },
        width: 9.4,
        yaw: -0.2,
    },
    {
        centered: 0,
        focus: [18, 0.8, -1.7],
        height: 5.8,
        pitch: 0.66,
        tall: { width: 8.6, y: TALL_FOCUS },
        width: 7.4,
        yaw: 0.24,
    },
    {
        centered: 0,
        focus: [35.7, 0.35, 0],
        height: 4,
        pitch: 0.5,
        width: 6.6,
        yaw: 0.52,
    },
    {
        centered: 0,
        focus: [50, 1.15, -1.7],
        height: 5.6,
        pitch: 0.3,
        width: 8,
        yaw: -0.22,
    },
    {
        centered: 0,
        focus: [68, 1.2, -1.7],
        height: 5.4,
        pitch: 0.34,
        tall: { width: 10.6, y: TALL_FOCUS },
        width: 8.2,
        yaw: 0.24,
    },
    {
        centered: 0,
        focus: [86.2, 1.35, -1.9],
        height: 6,
        pitch: 0.46,
        tall: { width: 9.2, y: TALL_FOCUS },
        width: 8.2,
        yaw: -0.18,
    },
];

export class DriveScene extends StageScene {
    private readonly book: OpenBook;
    private bookShare = 0;
    private readonly course: ConeCourse;
    private readonly display: SensorDisplay;
    private readonly focus = new Vector3();
    private readonly fog = new Fog(0x00_00_00, 10, 40);
    private readonly ground: Mesh;
    private isBare = false;
    private isTall = false;
    private readonly key = new DirectionalLight(0xf4_f4_f4, 3);
    private readonly lights: GroundLights;
    private readonly materials = new DriveMaterials();
    private readonly parking: readonly number[];
    private readonly tallStart: number;
    private readonly rim = new PointLight(0xe6_e6_e6, 30, 0, 2);
    private readonly road = new Road(ROAD);
    private readonly robot: Robot;
    private readonly shade = new ShadowMaterial();
    private readonly shifts: ShiftBoard;
    private shiftsShare = 0;
    private readonly shop: MarketShop;
    private readonly skyline: CandleSkyline;
    private readonly timeline: DriveTimeline;
    private readonly title: PaintedTitle;
    private readonly unit: SensorUnit;

    constructor(
        options: StageOptions,
        private readonly content: DriveContent,
    ) {
        super(options, FIELD_OF_VIEW);
        this.timeline = new DriveTimeline(content.stops);
        this.camera.near = NEAR;
        this.camera.far = FAR;
        this.parking = PARKING.map((x) => this.road.distanceAt(x));
        this.tallStart = this.road.distanceAt(TALL_START);
        this.robot = new Robot(this.materials);
        this.skyline = new CandleSkyline();
        this.course = new ConeCourse(this.materials, CONES);
        this.shop = new MarketShop(
            this.materials,
            content.shopName,
            content.font,
        );
        this.shifts = new ShiftBoard(this.materials);
        this.book = new OpenBook(
            this.materials,
            content.bookTitle,
            content.font,
        );
        this.display = new SensorDisplay();
        this.unit = new SensorUnit(
            this.display,
            content.monoFont,
            SensorUnitBuild.Sealed,
        );
        this.lights = new GroundLights([
            SKYLINE,
            SENSOR,
            [35.6, 0],
            SHOP,
            SHIFTS,
            BOOK,
        ]);
        this.title = new PaintedTitle(content.title, content.font, 9.6);
        this.ground = new Mesh(new PlaneGeometry(60, 40), this.shade);
        this.arrange();
        this.addLights();
    }

    private addLights(): void {
        const size = this.quality === StageQuality.Full ? 2048 : 1024;
        this.key.castShadow = true;
        this.key.shadow.mapSize.set(size, size);
        this.key.shadow.radius = 4;
        this.key.shadow.bias = -0.0004;
        this.key.shadow.normalBias = 0.03;
        Object.assign(this.key.shadow.camera, {
            bottom: -SHADOW_REACH,
            far: 34,
            left: -SHADOW_REACH,
            near: 1,
            right: SHADOW_REACH,
            top: SHADOW_REACH,
        });
        this.scene.add(this.key, this.key.target, this.rim);
    }

    private aim(from: View, to: View, share: number, frame: StageFrame): void {
        const between = (read: (view: View) => number) =>
            mix(read(from), read(to), share);
        this.focus.set(
            between(({ focus }) => focus[0]),
            between(({ focus }) => focus[1]),
            between(({ focus }) => focus[2]),
        );
        const centered = this.isBare ? 1 : between((view) => view.centered);
        const room = this.isTall
            ? {
                  height: 0.56,
                  width: 0.92,
                  x: 0.5,
                  y: between(
                      ({ tall }) =>
                          tall?.y ?? (this.isBare ? 0.52 : TALL_FOCUS),
                  ),
              }
            : {
                  height: mix(0.82, 0.8, centered),
                  width: mix(0.58, 0.86, centered),
                  x: mix(0.67, 0.5, centered),
                  y: mix(0.55, 0.54, centered),
              };
        const tangent = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2)) * 2;
        const distance = Math.max(
            (between(({ tall, width }) =>
                tall && this.isTall ? tall.width : width,
            ) *
                (this.isTall ? mix(TALL_CROP, 1, centered) : 1)) /
                (tangent * this.camera.aspect * room.width),
            between((view) => view.height) / (tangent * room.height),
        );
        const pitch = between((view) => view.pitch) - frame.pointerY * 0.03;
        const yaw = between((view) => view.yaw) + frame.pointerX * 0.06;
        this.camera.position
            .set(
                Math.sin(yaw) * Math.cos(pitch),
                Math.sin(pitch),
                Math.cos(yaw) * Math.cos(pitch),
            )
            .multiplyScalar(distance)
            .add(this.focus);
        this.camera.lookAt(this.focus);
        this.frameView(0.5 - room.x, 0.5 - room.y);
        this.fog.near = distance + 3;
        this.fog.far = distance + 24;
    }

    private arrange(): void {
        this.skyline.group.position.set(SKYLINE[0], 0, SKYLINE[1]);
        this.skyline.group.rotation.y = 0.12;
        this.unit.group.rotation.x = -Math.PI / 2;
        this.unit.group.rotation.z = -0.35;
        this.unit.group.scale.setScalar(1.75);
        this.unit.group.position.set(SENSOR[0], 0.98, SENSOR[1]);
        this.shop.group.position.set(SHOP[0], 0, SHOP[1]);
        this.shifts.group.position.set(SHIFTS[0], 0, SHIFTS[1]);
        this.book.group.position.set(BOOK[0], 0, BOOK[1]);
        this.title.mesh.position.set(TITLE[0], 0.004, TITLE[1]);
        this.ground.rotation.x = -Math.PI / 2;
        this.ground.receiveShadow = true;
        this.scene.fog = this.fog;
        this.scene.add(
            this.ground,
            this.road.mesh,
            this.title.mesh,
            this.lights.pools,
            this.lights.robot,
            this.robot.group,
            this.skyline.group,
            this.unit.group,
            this.course.group,
            this.shop.group,
            this.shifts.group,
            this.book.group,
        );
    }

    private follow(): void {
        this.key.target.position.copy(this.focus);
        this.key.position.copy(this.focus).add(LIGHT_OFFSET);
        this.rim.position.copy(this.focus);
        this.rim.position.x += 6;
        this.rim.position.y += 3;
        this.rim.position.z -= 5;
        this.ground.position.set(this.focus.x, 0, this.focus.z);
        for (const landmark of [
            this.skyline.group,
            this.unit.group,
            this.shop.group,
            this.shifts.group,
            this.book.group,
        ])
            landmark.visible =
                Math.abs(landmark.position.x - this.focus.x) < SIGHT;
    }

    protected applyPalette(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.materials.apply(palette);
        this.road.applyPalette(palette);
        this.unit.applyMode(palette.mode);
        this.skyline.applyPalette(palette);
        this.book.applyPalette(palette);
        this.title.applyPalette(palette);
        this.lights.applyPalette(palette);
        this.fog.color.copy(palette.ground);
        this.shade.color.copy(isNight ? new Color(0x00_00_00) : palette.ink);
        this.shade.opacity = isNight ? 0.6 : 0.3;
        this.scene.environmentIntensity = isNight ? 0.8 : 0.9;
        this.key.intensity = isNight ? 2.6 : 2.4;
        this.rim.intensity = isNight ? 60 : 14;
    }

    protected layout(width: number, height: number): void {
        this.isTall = isTallStage(width, height);
        this.title.stack(this.isTall);
        this.isBare =
            this.motion === StageMotion.Still || height < DRIVING_HEIGHT;
    }

    protected update(frame: StageFrame): void {
        const { from, travel, view } = this.timeline.at(frame.progress);
        const start =
            from === 0 && this.isTall
                ? this.tallStart
                : (this.parking[from] ?? 0);
        const end = this.parking[from + 1] ?? start;
        const distance = mix(start, end, travel);
        const spot = this.road.at(distance);
        this.robot.pose({
            heading: spot.heading,
            lean: spot.bend * LEAN * Math.min(1, Math.abs(end - start)),
            position: spot.position,
            rolled: distance,
            steer: -spot.bend * STEERING,
        });
        this.robot.scan(frame.elapsedSeconds * SCAN_SPEED);
        this.lights.robot.position.copy(spot.position);
        this.lights.robot.rotation.y = spot.heading;
        this.skyline.rise(
            this.motion === StageMotion.Still
                ? 1
                : clampUnit(from - 1 + view * 1.25),
            frame.elapsedSeconds,
        );
        const unfold = (shown: number, stop: number) =>
            this.motion === StageMotion.Still
                ? 1
                : damp(
                      shown,
                      clampUnit(
                          (from - 1 - stop + view - COMES_INTO_VIEW) /
                              (1 - COMES_INTO_VIEW),
                      ),
                      OPENING_PACE,
                      frame.passedSeconds,
                  );
        this.shiftsShare = unfold(this.shiftsShare, SHIFTS_STOP);
        this.bookShare = unfold(this.bookShare, BOOK_STOP);
        this.shifts.plan(this.shiftsShare, frame.elapsedSeconds);
        this.book.open(this.bookShare, frame.elapsedSeconds);
        const presence = this.timeline.titleAt(frame.progress);
        if (presence === TitlePresence.Readable) this.title.play();
        if (presence === TitlePresence.Away) this.title.arm();
        this.title.advance(frame.passedSeconds);
        this.title.fade(
            this.isBare ? 0 : 1 - this.timeline.scrim(frame.progress),
        );
        this.unit.light(1, frame.elapsedSeconds);
        this.display.draw(this.content.reading, frame.elapsedSeconds);
        const [first] = VIEWS;
        const before = VIEWS[from] ?? first ?? TITLE_VIEW;
        this.aim(before, VIEWS[from + 1] ?? before, view, frame);
        this.follow();
    }

    override dispose(): void {
        super.dispose();
        this.display.dispose();
        this.unit.dispose();
        this.shop.dispose();
        this.book.dispose();
        this.skyline.dispose();
        this.road.dispose();
        this.title.dispose();
        this.lights.dispose();
        this.key.dispose();
    }
}

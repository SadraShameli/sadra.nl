import { DirectionalLight, Group, MathUtils, PointLight } from 'three';

import { ColorMode } from '~/lib/theme';

import { MotionTrack } from './MotionTrack';
import { SensorDisplay, type SensorDisplayLine } from './sensor/SensorDisplay';
import { SensorUnit } from './sensor/SensorUnit';
import { StageFloor } from './StageFloor';
import { type StagePalette } from './StagePalette';
import {
    isTallStage,
    type StageFrame,
    type StageOptions,
    StageScene,
} from './StageScene';

const FIELD_OF_VIEW = 26;
const CAMERA_DISTANCE = 11;
const SHORT_STAGE_HEIGHT = 740;
const NARROW_LIST_FROM_WIDTH = 768;

enum SensorChannel {
    Lift = 'lift',
    Open = 'open',
    Pitch = 'pitch',
    Scale = 'scale',
    Turn = 'turn',
}

const TRACK = new MotionTrack<SensorChannel>(Object.values(SensorChannel), [
    { at: 0, lift: 0, open: 0, pitch: 0.95, scale: 1, turn: -0.5 },
    { at: 0.14, lift: 0, open: 0, pitch: 0.8, scale: 1.06, turn: -0.1 },
    { at: 0.46, lift: -0.95, open: 1, pitch: 0.42, scale: 0.86, turn: 1.1 },
    { at: 0.8, lift: -0.95, open: 1, pitch: 0.5, scale: 0.88, turn: 2.35 },
    { at: 1, lift: 0, open: 0, pitch: 0.9, scale: 1, turn: Math.PI * 2 - 0.45 },
]);

export interface SensorSceneMetrics {
    readonly activeAt: (progress: number) => number;
    readonly lines: readonly SensorDisplayLine[];
}

export class SensorScene extends StageScene {
    private readonly display: SensorDisplay;
    private readonly floor = new StageFloor();
    private readonly key = new DirectionalLight(0xff_f3_e2, 3);
    private readonly rim = new PointLight(0xff_e2_bd, 30, 0, 2);
    private readonly unit: SensorUnit;
    private unitScale = 1;
    private readonly unitTurn = new Group();
    private readonly world = new Group();

    constructor(
        options: StageOptions,
        private readonly metrics: SensorSceneMetrics,
        font: string,
    ) {
        super(options, FIELD_OF_VIEW);
        this.display = new SensorDisplay(font);
        this.unit = new SensorUnit(this.display);
        this.unit.group.rotation.x = -Math.PI / 2;
        this.unitTurn.add(this.unit.group);
        this.addLights();
        this.world.add(this.floor.group, this.unitTurn);
        this.scene.add(this.world);
        this.camera.position.z = CAMERA_DISTANCE;
        this.setPalette(options.palette);
    }

    private addLights(): void {
        this.key.position.set(-3.4, 7, 4.5);
        this.key.castShadow = true;
        this.key.shadow.mapSize.set(1024, 1024);
        this.key.shadow.radius = 5;
        this.key.shadow.bias = -0.0005;
        this.key.shadow.normalBias = 0.012;
        Object.assign(this.key.shadow.camera, {
            bottom: -4,
            far: 20,
            left: -4,
            near: 1,
            right: 4,
            top: 4,
        });
        this.rim.position.set(5, 1.4, -2.5);
        this.scene.add(this.key, this.rim);
    }

    protected applyPalette(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.floor.applyPalette(palette);
        this.scene.environmentIntensity = isNight ? 1 : 0.9;
        this.key.intensity = isNight ? 3.4 : 2.4;
        this.rim.intensity = isNight ? 24 : 10;
    }

    protected layout(width: number, height: number): void {
        const isTall = isTallStage(width, height);
        const isShort = isTall && height < SHORT_STAGE_HEIGHT;
        const halfHeight =
            CAMERA_DISTANCE * Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
        const halfWidth = (halfHeight * width) / height;
        if (!isTall) {
            this.world.position.set(halfWidth * 0.36, 0, 0);
            this.unitScale = Math.min(1.12, halfWidth * 0.32);
            return;
        }
        if (width >= NARROW_LIST_FROM_WIDTH) {
            this.world.position.set(halfWidth * 0.38, halfHeight * 0.02, 0);
            this.unitScale = Math.min(halfWidth * 0.32, halfHeight * 0.25);
            return;
        }
        this.world.position.set(0, halfHeight * (isShort ? -0.13 : -0.08), 0);
        this.unitScale = Math.min(
            halfWidth * (isShort ? 0.31 : 0.38),
            halfHeight * 0.18,
        );
    }

    protected update(frame: StageFrame): void {
        const { progress } = frame;
        const pose = TRACK.sample(progress);
        this.world.rotation.x = pose.pitch - frame.pointerY * 0.07;
        this.world.scale.setScalar(pose.scale * this.unitScale);
        this.unitTurn.rotation.y = pose.turn + frame.pointerX * 0.22;
        this.unitTurn.position.y =
            pose.lift + Math.sin(frame.elapsedSeconds * 0.8) * 0.03;
        this.floor.group.rotation.y = pose.turn * 0.35 + frame.pointerX * 0.08;
        this.floor.group.position.y = pose.lift - 0.62;
        this.unit.open(pose.open);
        const active = this.metrics.activeAt(progress);
        this.unit.light(active, frame.elapsedSeconds);
        const line = this.metrics.lines[active] ?? this.metrics.lines[0];
        if (line !== undefined) this.display.draw(line, frame.elapsedSeconds);
        this.scene.environmentRotation.set(0, frame.pointerX * 0.4, 0);
    }

    override dispose(): void {
        super.dispose();
        this.display.dispose();
        this.unit.dispose();
        this.key.dispose();
        this.floor.dispose();
    }
}

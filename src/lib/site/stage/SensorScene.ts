import { DirectionalLight, MathUtils, PointLight } from 'three';

import { ColorMode } from '~/lib/theme';

import { MotionTrack } from './MotionTrack';
import { MovingPart } from './MovingPart';
import { SensorDisplay } from './sensor/SensorDisplay';
import { activeMetricAt } from './sensor/sensorProgress';
import { SensorUnit, SensorUnitBuild } from './sensor/SensorUnit';
import { StageFloor } from './StageFloor';
import { type StageOptions } from './StageOptions';
import { type StagePalette } from './StagePalette';
import { type SensorContent } from './StageRecipe';
import { isTallStage, type StageFrame, StageScene } from './StageScene';

const FIELD_OF_VIEW = 26;
const CAMERA_DISTANCE = 11;
const HEADER_PX = 92;
const WORDS_PX = 170;
const HEIGHT_FIT = 0.22;
const WIDTH_FIT = 0.58;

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

export class SensorScene extends StageScene {
    private readonly display: SensorDisplay;
    private readonly floor = new StageFloor();
    private readonly key = new DirectionalLight(0xf4_f4_f4, 3);
    private readonly rim = new PointLight(0xe6_e6_e6, 30, 0, 2);
    private readonly unit: SensorUnit;
    private unitScale = 1;
    private readonly unitTurn = new MovingPart();
    private readonly world = new MovingPart();

    constructor(
        options: StageOptions,
        private readonly content: SensorContent,
    ) {
        super(options, FIELD_OF_VIEW);
        this.display = new SensorDisplay();
        this.unit = new SensorUnit(
            this.display,
            content.font,
            SensorUnitBuild.Openable,
        );
        this.unit.group.rotation.x = -Math.PI / 2;
        this.unitTurn.add(this.unit.group);
        this.addLights();
        this.world.add(this.floor.group, this.unitTurn);
        this.scene.add(this.world);
        this.camera.position.z = CAMERA_DISTANCE;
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
        this.unit.applyMode(palette.mode);
        this.scene.environmentIntensity = isNight ? 1 : 0.9;
        this.key.intensity = isNight ? 3.4 : 2.4;
        this.rim.intensity = isNight ? 24 : 10;
    }

    protected layout(width: number, height: number): void {
        const halfHeight =
            CAMERA_DISTANCE * Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
        const halfWidth = (halfHeight * width) / height;
        if (!isTallStage(width, height)) {
            this.world.position.set(halfWidth * 0.36, 0, 0);
            this.unitScale = Math.min(1.12, halfWidth * 0.32);
            return;
        }
        const unitsPerPixel = (halfHeight * 2) / height;
        const topPx = HEADER_PX + WORDS_PX;
        this.world.position.set(0, (-topPx / 2) * unitsPerPixel, 0);
        this.unitScale = Math.min(
            halfWidth * WIDTH_FIT,
            (height - topPx) * unitsPerPixel * HEIGHT_FIT,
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
        const active = activeMetricAt(progress);
        this.unit.light(active, frame.elapsedSeconds);
        const line = this.content.lines[active] ?? this.content.lines[0];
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

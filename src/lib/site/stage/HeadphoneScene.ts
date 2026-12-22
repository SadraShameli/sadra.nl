import { DirectionalLight, MathUtils, PointLight } from 'three';

import { ColorMode } from '~/lib/theme';

import { Headphone } from './headphone/Headphone';
import { MotionTrack } from './MotionTrack';
import { MovingPart } from './MovingPart';
import { StageFloor } from './StageFloor';
import { StageMotion, type StageOptions } from './StageOptions';
import { type StagePalette } from './StagePalette';
import { isTallStage, type StageFrame, StageScene } from './StageScene';

const FIELD_OF_VIEW = 26;
const CAMERA_DISTANCE = 11;
const MODEL_CENTER_Y = 0.42;
const FLOOR_DROP = 1.5;
const COLUMNS_FROM_WIDTH = 1024;
const COLUMN_CENTER_PX = 322;
const HEADER_PX = 92;
const WORDS_PX = 110;
const LARGEST_SCALE = 1.1;
const COLUMN_FIT = 0.6;
const HEIGHT_FIT = 0.24;
const WIDTH_FIT = 0.57;

enum HeadphoneChannel {
    Lift = 'lift',
    Open = 'open',
    Pitch = 'pitch',
    Scale = 'scale',
    Turn = 'turn',
}

const TRACK = new MotionTrack<HeadphoneChannel>(
    Object.values(HeadphoneChannel),
    [
        {
            at: 0,
            lift: 0,
            open: 0,
            pitch: 0.24,
            scale: 1,
            turn: 0,
        },
        {
            at: 0.42,
            lift: 0.1,
            open: 1,
            pitch: 0.34,
            scale: 0.76,
            turn: 0.95,
        },
        {
            at: 0.86,
            lift: 0.1,
            open: 1,
            pitch: 0.38,
            scale: 0.78,
            turn: 2.2,
        },
        {
            at: 1,
            lift: 0,
            open: 0,
            pitch: 0.24,
            scale: 1,
            turn: Math.PI,
        },
    ],
);

export class HeadphoneScene extends StageScene {
    private readonly floor = new StageFloor();
    private readonly headphone = new Headphone();
    private readonly headphoneTurn = new MovingPart();
    private readonly key = new DirectionalLight(0xff_f3_e2, 3);
    private readonly rim = new PointLight(0xff_e2_bd, 26, 0, 2);
    private unitScale = 1;
    private readonly world = new MovingPart();

    constructor(options: StageOptions) {
        super(options, FIELD_OF_VIEW);
        this.camera.position.z = CAMERA_DISTANCE;
        this.headphone.group.position.y = -MODEL_CENTER_Y;
        this.headphoneTurn.add(this.headphone.group);
        this.addLights();
        this.floor.group.position.y = -FLOOR_DROP;
        this.world.add(this.floor.group, this.headphoneTurn);
        this.scene.add(this.world);
    }

    private addLights(): void {
        this.key.position.set(-3.6, 5.5, 5.5);
        this.key.castShadow = true;
        this.key.shadow.mapSize.set(1024, 1024);
        this.key.shadow.radius = 4;
        this.key.shadow.bias = -0.0005;
        this.key.shadow.normalBias = 0.012;
        Object.assign(this.key.shadow.camera, {
            bottom: -3.5,
            far: 18,
            left: -3.5,
            near: 1,
            right: 3.5,
            top: 3.5,
        });
        this.rim.position.set(4, 0.6, -2.6);
        this.scene.add(this.key, this.rim);
    }

    protected applyPalette(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.floor.applyPalette(palette);
        this.scene.environmentIntensity = isNight ? 1 : 0.9;
        this.key.intensity = isNight ? 3.2 : 2.4;
        this.rim.intensity = isNight ? 26 : 10;
    }

    protected layout(width: number, height: number): void {
        const halfHeight =
            CAMERA_DISTANCE * Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
        const unitsPerPixel = (halfHeight * 2) / height;
        const hasColumns = width >= COLUMNS_FROM_WIDTH;
        const hasWordsAbove =
            !hasColumns &&
            this.motion === StageMotion.Full &&
            isTallStage(width, height);
        const topPx = HEADER_PX + (hasWordsAbove ? WORDS_PX : 0);
        const columnCenter =
            Math.min(COLUMN_CENTER_PX, width / 4) * unitsPerPixel;
        this.world.position.set(
            hasColumns ? columnCenter : 0,
            (-topPx / 2) * unitsPerPixel,
            0,
        );
        this.unitScale = Math.min(
            LARGEST_SCALE,
            (height - topPx) * unitsPerPixel * HEIGHT_FIT,
            hasColumns
                ? columnCenter * COLUMN_FIT
                : (width / 2) * unitsPerPixel * WIDTH_FIT,
        );
    }

    protected update(frame: StageFrame): void {
        const pose = TRACK.sample(frame.progress);
        this.world.rotation.x = pose.pitch - frame.pointerY * 0.07;
        this.world.scale.setScalar(pose.scale * this.unitScale);
        this.headphoneTurn.position.y =
            pose.lift + Math.sin(frame.elapsedSeconds * 0.8) * 0.03;
        this.headphoneTurn.rotation.y = pose.turn + frame.pointerX * 0.22;
        this.floor.group.rotation.y = pose.turn * 0.35 + frame.pointerX * 0.08;
        this.headphone.open(pose.open);
        this.scene.environmentRotation.set(0, frame.pointerX * 0.4, 0);
    }

    override dispose(): void {
        super.dispose();
        this.headphone.dispose();
        this.key.dispose();
        this.floor.dispose();
    }
}

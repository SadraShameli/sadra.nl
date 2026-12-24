import { DirectionalLight, MathUtils, PointLight } from 'three';

import { NyseBell } from '~/lib/site/NyseBell';
import { ColorMode } from '~/lib/theme';

import { type ExplodedLayer } from './ExplodedLayer';
import { easeOutExpo, MotionTrack } from './MotionTrack';
import { MovingPart } from './MovingPart';
import { StageMotion, type StageOptions, StageQuality } from './StageOptions';
import { createStagePalette, type StagePalette } from './StagePalette';
import { type WatchContent } from './StageRecipe';
import { isTallStage, type StageFrame, StageScene } from './StageScene';
import { WatchCase } from './watch/WatchCase';
import { WatchDial } from './watch/WatchDial';
import { WatchHands } from './watch/WatchHands';
import { WatchMaterials } from './watch/WatchMaterials';
import { WatchMovement } from './watch/WatchMovement';

const FIELD_OF_VIEW = 24;
const CAMERA_DISTANCE = 9;
const ARRIVAL_SECONDS = 2.8;
const MS_PER_SECOND = 1000;
const POINTER_TURN = 0.16;
const ARRIVAL_RUSH = 1.5;
const HEADER_PX = 92;
const PORTRAIT_LEAD_PX = 132;
const HEADLINE_LINES = 2;
const WATCH_LENGTH = 3.3;
const SIDE_ON = 0.35;

enum WatchChannel {
    Pitch = 'pitch',
    Roll = 'roll',
    Scale = 'scale',
    Spread = 'spread',
    X = 'x',
    Y = 'y',
    Yaw = 'yaw',
}

const CHANNELS = Object.values(WatchChannel);

const LANDSCAPE = new MotionTrack<WatchChannel>(CHANNELS, [
    {
        at: 0,
        pitch: -0.3,
        roll: 0.06,
        scale: 0.94,
        spread: 0,
        x: 0.4,
        y: 0.02,
        yaw: -0.42,
    },
    {
        at: 0.14,
        pitch: -0.18,
        roll: 0.02,
        scale: 0.94,
        spread: 0,
        x: 0.4,
        y: 0,
        yaw: -0.2,
    },
    {
        at: 0.46,
        pitch: 0.3,
        roll: -0.16,
        scale: 0.46,
        spread: 1,
        x: 0.36,
        y: 0,
        yaw: 1.12,
    },
    {
        at: 0.6,
        pitch: 0.24,
        roll: -0.1,
        scale: 0.46,
        spread: 1,
        x: 0.36,
        y: 0,
        yaw: 1.95,
    },
    {
        at: 0.84,
        pitch: 0.2,
        roll: 0,
        scale: 0.94,
        spread: 0,
        x: 0.4,
        y: 0,
        yaw: Math.PI + 0.34,
    },
    {
        at: 1,
        pitch: 0.16,
        roll: 0,
        scale: 0.94,
        spread: 0,
        x: 0.4,
        y: 0,
        yaw: Math.PI + 0.62,
    },
]);

const PORTRAIT = new MotionTrack<WatchChannel>(CHANNELS, [
    {
        at: 0,
        pitch: -0.3,
        roll: 0.06,
        scale: 1,
        spread: 0,
        x: 0.05,
        y: 0,
        yaw: -0.36,
    },
    {
        at: 0.14,
        pitch: -0.18,
        roll: 0.02,
        scale: 1,
        spread: 0,
        x: 0,
        y: 0,
        yaw: -0.1,
    },
    {
        at: 0.46,
        pitch: 0.95,
        roll: -0.9,
        scale: 0.6,
        spread: 0.8,
        x: 0,
        y: 0,
        yaw: 0.95,
    },
    {
        at: 0.6,
        pitch: 0.7,
        roll: -0.6,
        scale: 0.6,
        spread: 0.8,
        x: 0,
        y: 0,
        yaw: 1.9,
    },
    {
        at: 0.84,
        pitch: 0.16,
        roll: 0,
        scale: 1,
        spread: 0,
        x: 0,
        y: 0,
        yaw: Math.PI + 0.34,
    },
    {
        at: 1,
        pitch: 0.16,
        roll: 0,
        scale: 1,
        spread: 0,
        x: 0,
        y: 0,
        yaw: Math.PI + 0.62,
    },
]);

export class WatchScene extends StageScene {
    private readonly dial: WatchDial;
    private readonly hands: WatchHands;
    private centerY = 0;
    private halfHeight = 1;
    private halfWidth = 1;
    private readonly key = new DirectionalLight(0xff_ff_ff, 2.4);
    private lastProgress = 0;
    private readonly layers: readonly ExplodedLayer[];
    private readonly materials = new WatchMaterials();
    private readonly movement: WatchMovement;
    private readonly rim = new PointLight(0xff_ff_ff, 5, 0, 2);
    private track = LANDSCAPE;
    private unit = 1;
    private readonly watch = new MovingPart();

    constructor(options: StageOptions, content: WatchContent) {
        super(options, FIELD_OF_VIEW);
        this.camera.position.z = CAMERA_DISTANCE;
        const housing = new WatchCase(this.materials);
        this.dial = new WatchDial(
            this.materials,
            content,
            createStagePalette(options.tokens),
        );
        this.hands = new WatchHands(this.materials);
        this.movement = new WatchMovement(this.materials, content);
        this.layers = [
            ...housing.layers,
            ...this.dial.layers,
            ...this.hands.layers,
            ...this.movement.layers,
        ];
        this.watch.add(...this.layers.map((layer) => layer.group));
        this.addLights();
        this.scene.add(this.watch);
    }

    private addLights(): void {
        this.key.position.set(-2.4, 4.2, 6);
        this.key.castShadow = true;
        const size = this.quality === StageQuality.Full ? 2048 : 1024;
        this.key.shadow.mapSize.set(size, size);
        this.key.shadow.radius = 3;
        this.key.shadow.bias = -0.0004;
        this.key.shadow.normalBias = 0.008;
        Object.assign(this.key.shadow.camera, {
            bottom: -3.2,
            far: 16,
            left: -3.6,
            near: 1,
            right: 3.6,
            top: 3.2,
        });
        this.scene.add(this.key, this.rim);
    }

    private hideEnclosedParts(spread: number): void {
        const { x, y } = this.watch.rotation;
        const facing = Math.cos(x) * Math.cos(y);
        const isOpen = spread > 0;
        for (const { group } of this.movement.layers)
            group.visible = isOpen || facing < SIDE_ON;
        for (const { group } of [this.dial.indices, ...this.hands.layers])
            group.visible = isOpen || facing > -SIDE_ON;
    }

    protected applyPalette(palette: StagePalette): void {
        this.materials.apply(palette);
        this.dial.applyPalette(palette);
        this.movement.applyPalette(palette);
        const isNight = palette.mode === ColorMode.Dark;
        this.key.color.set('#f4f4f4');
        this.key.intensity = isNight ? 2.6 : 1.5;
        this.rim.color.set('#e6e6e6');
        this.rim.intensity = isNight ? 16 : 6;
        this.scene.environmentIntensity = isNight ? 0.85 : 0.8;
    }

    protected layout(width: number, height: number): void {
        const aspect = width / height;
        this.halfHeight =
            CAMERA_DISTANCE * Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
        this.halfWidth = this.halfHeight * aspect;
        const isTall = isTallStage(width, height);
        this.track = isTall ? PORTRAIT : LANDSCAPE;
        const unitsPerPixel = (this.halfHeight * 2) / height;
        const textHeight =
            PORTRAIT_LEAD_PX +
            HEADLINE_LINES * Math.min(width * 0.165, height * 0.1);
        const roomAboveText = (height - HEADER_PX - textHeight) * unitsPerPixel;
        this.centerY = isTall
            ? ((textHeight - HEADER_PX) / 2) * unitsPerPixel
            : 0;
        this.unit = isTall
            ? Math.min(roomAboveText / WATCH_LENGTH, this.halfWidth * 0.62)
            : Math.min(this.halfHeight * 0.52, this.halfWidth * 0.365);
    }

    protected update(frame: StageFrame): void {
        const isStill = this.motion === StageMotion.Still;
        const arrival = isStill
            ? 1
            : easeOutExpo(Math.min(1, frame.elapsedSeconds / ARRIVAL_SECONDS));
        const pose = this.track.sample(frame.progress);
        const unsettled = 1 - arrival;
        const scale = pose.scale * this.unit * (1 - unsettled * 0.18);
        this.watch.scale.setScalar(scale);
        this.watch.position.set(
            pose.x * this.halfWidth,
            this.centerY +
                pose.y * this.halfHeight +
                Math.sin(frame.elapsedSeconds * 0.7) * 0.02,
            0,
        );
        this.watch.rotation.set(
            pose.pitch - frame.pointerY * POINTER_TURN,
            pose.yaw + frame.pointerX * POINTER_TURN + unsettled * 1.5,
            pose.roll,
        );
        const spread = Math.max(pose.spread, unsettled * 0.75);
        for (const layer of this.layers) layer.spread(spread);
        this.hideEnclosedParts(spread);
        this.materials.liftCrystal(spread);
        this.scene.environmentRotation.set(
            frame.pointerY * 0.25,
            frame.pointerX * 0.45 + unsettled * 2.4,
            0,
        );
        this.rim.position.set(
            this.watch.position.x + 2.6 + frame.pointerX * 1.4,
            this.watch.position.y - 1.6 - frame.pointerY,
            2.4,
        );
        const now = Date.now();
        const bell = new NyseBell(new Date(now));
        this.dial.showStatus(bell.status);
        this.hands.show(bell, (now % MS_PER_SECOND) / MS_PER_SECOND, arrival);
        const travel = Math.abs(frame.progress - this.lastProgress);
        this.lastProgress = frame.progress;
        this.movement.advance(
            frame.deltaSeconds * (1 + unsettled * ARRIVAL_RUSH),
            travel,
        );
    }

    override dispose(): void {
        super.dispose();
        this.dial.dispose();
        this.movement.dispose();
        this.materials.dispose();
        this.key.dispose();
    }
}

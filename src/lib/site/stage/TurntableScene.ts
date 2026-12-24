import { DirectionalLight, MathUtils, PointLight } from 'three';

import { type RecordDeck } from '~/lib/site/record/RecordDeck';
import {
    ARM_REST_YAW,
    armYawAt,
    grooveRadius,
    SPIN_RADIANS_PER_SECOND,
} from '~/lib/site/record/recordGroove';
import { ColorMode } from '~/lib/theme';

import { damp, mix, MotionTrack } from './MotionTrack';
import { MovingPart } from './MovingPart';
import { StageFloor } from './StageFloor';
import { StageMotion, type StageOptions } from './StageOptions';
import { type StagePalette } from './StagePalette';
import { isTallStage, type StageFrame, StageScene } from './StageScene';
import { DeckPointer } from './turntable/DeckPointer';
import { Turntable, TURNTABLE_DROP } from './turntable/Turntable';

const FIELD_OF_VIEW = 26;
const CAMERA_DISTANCE = 11;
const ARM_RAISED = 0.075;
const ARM_RATE = 7;
const LAMP_RATE = 9;
const RECORD_RATE = 10;
const SPIN_UP_RATE = 2.2;
const HEADER_PX = 92;
const DECK_SPAN = 4.9;
const TALL_ABOVE_PX = 170;
const TALL_BELOW_PX = 224;
const WIDEST_LAYOUT_PX = 1680;

enum TurntableChannel {
    Arm = 'arm',
    Away = 'away',
    Pitch = 'pitch',
    Turn = 'turn',
}

const TRACK = new MotionTrack<TurntableChannel>(
    Object.values(TurntableChannel),
    [
        { arm: 0, at: 0, away: 1, pitch: 0.42, turn: -0.95 },
        { arm: 0, at: 0.18, away: 1, pitch: 0.5, turn: -0.8 },
        { arm: 0, at: 0.6, away: 0, pitch: 0.8, turn: -0.42 },
        { arm: 1, at: 0.86, away: 0, pitch: 0.86, turn: -0.3 },
        { arm: 1, at: 1, away: 0, pitch: 0.84, turn: -0.22 },
    ],
);

export class TurntableScene extends StageScene {
    private armLift = ARM_RAISED;
    private armYaw = ARM_REST_YAW;
    private readonly floor = new StageFloor();
    private readonly key = new DirectionalLight(0xf4_f4_f4, 3);
    private playLamp = 0;
    private readonly pointer3d: DeckPointer;
    private recordAway = 1;
    private repeatLamp = 0;
    private readonly rim = new PointLight(0xe6_e6_e6, 26, 0, 2);
    private spin = 0;
    private spinSpeed = 0;
    private readonly stopFollowingDeck: () => void;
    private readonly turntable: Turntable;
    private unitScale = 1;
    private readonly world = new MovingPart();

    constructor(
        options: StageOptions<HTMLCanvasElement>,
        private readonly deck: RecordDeck,
    ) {
        super(options, FIELD_OF_VIEW);
        this.camera.position.z = CAMERA_DISTANCE;
        this.turntable = new Turntable();
        this.pointer3d = new DeckPointer(
            options.canvas,
            this.camera,
            this.turntable,
            deck,
            () => this.redrawStill(),
        );
        this.stopFollowingDeck = deck.subscribe(() => this.redrawStill());
        this.addLights();
        this.floor.group.position.y = -TURNTABLE_DROP;
        this.world.add(this.floor.group, this.turntable.group);
        this.scene.add(this.world);
    }

    private addLights(): void {
        this.key.position.set(-3.8, 7, 2.6);
        this.key.castShadow = true;
        this.key.shadow.mapSize.set(1024, 1024);
        this.key.shadow.radius = 4;
        this.key.shadow.bias = -0.0005;
        this.key.shadow.normalBias = 0.014;
        Object.assign(this.key.shadow.camera, {
            bottom: -4,
            far: 20,
            left: -4,
            near: 1,
            right: 4,
            top: 4,
        });
        this.rim.position.set(4.5, 2, -2.8);
        this.scene.add(this.key, this.rim);
    }

    private approach(
        current: number,
        target: number,
        rate: number,
        deltaSeconds: number,
    ): number {
        return this.motion === StageMotion.Still
            ? target
            : damp(current, target, rate, deltaSeconds);
    }

    private moveParts(frame: StageFrame, arm: number, away: number): void {
        const { deck, pointer3d } = this;
        const delta = frame.deltaSeconds;
        const isEngaged = deck.isPlaying || deck.isHeld;
        const isParked = deck.isArmParked || pointer3d.isArmOffRecord;
        const overRecord = isParked ? 0 : isEngaged ? 1 : arm;
        const yaw = mix(
            ARM_REST_YAW,
            armYawAt(grooveRadius(deck.share)),
            overRecord,
        );
        const isNeedleDown = deck.isPlaying && !deck.isHeld;
        this.armYaw = this.approach(this.armYaw, yaw, ARM_RATE, delta);
        this.armLift = this.approach(
            this.armLift,
            isNeedleDown ? 0 : ARM_RAISED,
            ARM_RATE,
            delta,
        );
        this.recordAway = this.approach(
            this.recordAway,
            isEngaged ? 0 : away,
            RECORD_RATE,
            delta,
        );
        this.playLamp = this.approach(
            this.playLamp,
            deck.isPlaying ? 1 : 0,
            LAMP_RATE,
            delta,
        );
        this.repeatLamp = this.approach(
            this.repeatLamp,
            deck.isRepeating ? 1 : 0,
            LAMP_RATE,
            delta,
        );
        const isTurning = deck.isPlaying || (!deck.hasStarted && arm > 0.02);
        this.spinSpeed = pointer3d.isScratching
            ? 0
            : damp(
                  this.spinSpeed,
                  isTurning ? SPIN_RADIANS_PER_SECOND : 0,
                  SPIN_UP_RATE,
                  delta,
              );
        this.spin += pointer3d.takeTurn() - this.spinSpeed * delta;
    }

    protected applyPalette(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.floor.applyPalette(palette);
        this.turntable.applyPalette(palette);
        this.scene.environmentIntensity = isNight ? 1 : 0.9;
        this.key.intensity = isNight ? 3.4 : 2.6;
        this.rim.intensity = isNight ? 30 : 10;
    }

    protected layout(width: number, height: number): void {
        const halfHeight =
            CAMERA_DISTANCE * Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
        const unitsPerPixel = (2 * halfHeight) / height;
        const halfWidth =
            (Math.min(width, WIDEST_LAYOUT_PX) * unitsPerPixel) / 2;
        if (isTallStage(width, height)) {
            const lift = (TALL_BELOW_PX - TALL_ABOVE_PX) / 2;
            const room = height - TALL_ABOVE_PX - TALL_BELOW_PX;
            this.world.position.set(0, lift * unitsPerPixel, 0);
            this.unitScale = Math.min(
                halfWidth * 0.3,
                (room * unitsPerPixel) / DECK_SPAN,
            );
            return;
        }
        this.world.position.set(
            halfWidth * 0.36,
            (-HEADER_PX * unitsPerPixel) / 4,
            0,
        );
        this.unitScale = Math.min(halfWidth * 0.17, halfHeight * 0.313);
    }

    protected update(frame: StageFrame): void {
        const pose = TRACK.sample(frame.progress);
        this.world.rotation.set(
            pose.pitch - frame.pointerY * 0.04,
            pose.turn + frame.pointerX * 0.08,
            0,
        );
        this.world.scale.setScalar(this.unitScale);
        this.moveParts(frame, pose.arm, pose.away);
        this.turntable.pose({
            armLift: this.armLift,
            armYaw: this.armYaw,
            playLamp: this.playLamp,
            recordAway: this.recordAway,
            repeatLamp: this.repeatLamp,
            spin: this.spin,
        });
        this.scene.environmentRotation.set(0, frame.pointerX * 0.3, 0);
    }

    override dispose(): void {
        super.dispose();
        this.stopFollowingDeck();
        this.pointer3d.dispose();
        this.turntable.dispose();
        this.key.dispose();
        this.floor.dispose();
    }
}

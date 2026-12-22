import {
    type PerspectiveCamera,
    Raycaster,
    Vector2,
    type Vector3,
} from 'three';

import { type RecordDeck } from '~/lib/site/record/RecordDeck';
import {
    LABEL_RADIUS,
    RECORD_RADIUS,
    shareAtRadius,
    shortestTurn,
    SPIN_RADIANS_PER_SECOND,
} from '~/lib/site/record/recordGroove';

import { DeckPart, type Turntable } from './Turntable';

const TAP_REACH_PX = 6;
const OFF_RECORD_RADIUS = RECORD_RADIUS + 0.1;

const CURSOR: Readonly<Record<DeckPart, string>> = {
    [DeckPart.Arm]: 'grab',
    [DeckPart.PlayButton]: 'pointer',
    [DeckPart.Record]: 'grab',
    [DeckPart.RepeatKnob]: 'pointer',
};

interface Grip {
    angle: number;
    hasMoved: boolean;
    isOffRecord: boolean;
    readonly part: DeckPart;
    readonly startX: number;
    readonly startY: number;
}

export class DeckPointer {
    private grip: Grip | null = null;
    private readonly lifetime = new AbortController();
    private readonly raycaster = new Raycaster();
    private turned = 0;

    constructor(
        private readonly canvas: HTMLCanvasElement,
        private readonly camera: PerspectiveCamera,
        private readonly turntable: Turntable,
        private readonly deck: RecordDeck,
        onHandled: () => void,
    ) {
        const { signal } = this.lifetime;
        const listen = (
            type: 'pointercancel' | 'pointerdown' | 'pointermove' | 'pointerup',
            onEvent: (event: PointerEvent) => void,
        ) =>
            canvas.addEventListener(
                type,
                (event) => {
                    onEvent(event);
                    if (type !== 'pointermove' || this.grip !== null)
                        onHandled();
                },
                { signal },
            );
        listen('pointerdown', (event) => this.press(event));
        listen('pointermove', (event) => this.move(event));
        listen('pointerup', (event) => this.lift(event));
        listen('pointercancel', () => this.cancel());
    }

    private aim(event: PointerEvent): null | Vector3 {
        const { height, left, top, width } =
            this.canvas.getBoundingClientRect();
        this.raycaster.setFromCamera(
            new Vector2(
                ((event.clientX - left) / width) * 2 - 1,
                1 - ((event.clientY - top) / height) * 2,
            ),
            this.camera,
        );
        return this.turntable.pointOnRecord(this.raycaster);
    }

    private cancel(): void {
        this.grip = null;
        this.deck.release();
    }

    private drag(grip: Grip, point: Vector3): void {
        const radius = Math.hypot(point.x, point.y);
        if (grip.part === DeckPart.Arm) {
            grip.isOffRecord = radius > OFF_RECORD_RADIUS;
            const { durationSeconds } = this.deck.getSnapshot();
            if (durationSeconds !== null && !grip.isOffRecord)
                this.deck.hold(shareAtRadius(radius) * durationSeconds);
            return;
        }
        const angle = Math.atan2(point.y, point.x);
        const turn = shortestTurn(grip.angle, angle);
        grip.angle = angle;
        this.turned += turn;
        this.deck.hold(this.deck.seconds - turn / SPIN_RADIANS_PER_SECOND);
    }

    private drop(grip: Grip, point: null | Vector3): void {
        const radius = point === null ? null : Math.hypot(point.x, point.y);
        if (grip.part === DeckPart.Record) {
            if (grip.hasMoved) this.deck.release();
            else if (radius === null || radius < LABEL_RADIUS)
                this.deck.toggle();
            else this.deck.playFrom(shareAtRadius(radius));
            return;
        }
        if (radius === null || !grip.hasMoved) this.deck.toggle();
        else if (grip.isOffRecord) this.deck.park();
        else this.deck.playFrom(shareAtRadius(radius));
    }

    private lift(event: PointerEvent): void {
        const { grip } = this;
        if (grip === null) return;
        const point = this.aim(event);
        this.grip = null;
        this.canvas.style.cursor = CURSOR[grip.part];
        if (grip.part === DeckPart.PlayButton) this.deck.toggle();
        else if (grip.part === DeckPart.RepeatKnob) this.deck.toggleRepeat();
        else this.drop(grip, point);
    }

    private move(event: PointerEvent): void {
        const point = this.aim(event);
        const { grip } = this;
        if (grip === null) {
            const part = this.turntable.partAt(this.raycaster);
            this.canvas.style.cursor = part === null ? '' : CURSOR[part];
            return;
        }
        grip.hasMoved ||=
            Math.hypot(
                event.clientX - grip.startX,
                event.clientY - grip.startY,
            ) > TAP_REACH_PX;
        const isDraggable =
            grip.part === DeckPart.Arm || grip.part === DeckPart.Record;
        if (isDraggable && point !== null && grip.hasMoved)
            this.drag(grip, point);
    }

    private press(event: PointerEvent): void {
        if (event.button !== 0) return;
        const point = this.aim(event);
        const part = this.turntable.partAt(this.raycaster);
        if (part === null) return;
        this.canvas.setPointerCapture(event.pointerId);
        if (CURSOR[part] === 'grab') this.canvas.style.cursor = 'grabbing';
        this.grip = {
            angle: point === null ? 0 : Math.atan2(point.y, point.x),
            hasMoved: false,
            isOffRecord: false,
            part,
            startX: event.clientX,
            startY: event.clientY,
        };
    }

    get isScratching(): boolean {
        return this.grip?.part === DeckPart.Record && this.grip.hasMoved;
    }

    get isArmOffRecord(): boolean {
        return this.grip?.part === DeckPart.Arm && this.grip.isOffRecord;
    }

    dispose(): void {
        this.lifetime.abort();
        this.canvas.style.cursor = '';
    }

    takeTurn(): number {
        const { turned } = this;
        this.turned = 0;
        return turned;
    }
}

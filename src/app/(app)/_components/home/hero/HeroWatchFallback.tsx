'use client';

import {
    motion,
    type MotionStyle,
    type MotionValue,
    useTransform,
} from 'framer-motion';
import { useRef } from 'react';

import { useNyseBell } from '~/app/(app)/_components/home/useNyseBell';
import { WatchFace } from '~/app/(app)/_components/home/WatchFace';
import {
    createMovementTrain,
    type GearArbor,
    gearOutline,
    MOVEMENT_GEAR_MODULE,
} from '~/lib/site/stage/GearTrain';

const TRAIN = createMovementTrain();
const DRIVE_RADIANS = 6;
const DEGREES_PER_RADIAN = 180 / Math.PI;
const FACE_CLASS = 'absolute inset-0 backface-hidden';

export function HeroWatchFallback({
    progress,
}: {
    readonly progress: MotionValue<number>;
}) {
    const watch = useRef<HTMLDivElement>(null);
    const bell = useNyseBell(watch);
    const turn = useTransform(progress, [0, 0.14, 0.8, 1], [-16, 0, 180, 184]);
    const shift = useTransform(
        progress,
        [0, 0.46, 0.84],
        ['0%', '-50%', '-90%'],
    );
    return (
        <div
            aria-hidden
            className="pointer-events-none absolute top-[40%] left-1/2 size-[min(36svh,66vw)] -translate-1/2 perspective-distant wide-stage:top-1/2 wide-stage:left-[66%] wide-stage:size-[min(58svh,40vw)]"
            ref={watch}
        >
            <motion.div
                className="relative size-full transform-3d wide-stage:translate-x-(--watch-shift)"
                style={{ '--watch-shift': shift, rotateY: turn } as MotionStyle}
            >
                <WatchFace bell={bell} className={FACE_CLASS} />
                <div
                    className={FACE_CLASS}
                    style={{ transform: 'rotateY(180deg)' }}
                >
                    <Movement progress={progress} />
                </div>
            </motion.div>
        </div>
    );
}

function Movement({ progress }: { readonly progress: MotionValue<number> }) {
    return (
        <svg className="size-full" viewBox="-1.2 -1.2 2.4 2.4">
            <circle className="fill-metal-mid" r={1.2} />
            <circle className="fill-metal-lo" r={1.13} />
            {TRAIN.arbors.map((arbor, index) => (
                <Wheel
                    arbor={arbor}
                    index={index}
                    key={index}
                    progress={progress}
                />
            ))}
        </svg>
    );
}

function Wheel({
    arbor,
    index,
    progress,
}: {
    readonly arbor: GearArbor;
    readonly index: number;
    readonly progress: MotionValue<number>;
}) {
    const rotate = useTransform(
        progress,
        (value) =>
            (TRAIN.angles(value * DRIVE_RADIANS)[index] ?? 0) *
            DEGREES_PER_RADIAN,
    );
    const points = gearOutline(MOVEMENT_GEAR_MODULE, arbor.wheelTeeth)
        .map(([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`)
        .join(' ');
    return (
        <g transform={`translate(${String(arbor.x)} ${String(arbor.y)})`}>
            <motion.g style={{ rotate }}>
                <polygon
                    className="fill-metal-edge stroke-camel"
                    points={points}
                    strokeWidth={0.008}
                />
            </motion.g>
            <circle className="fill-camel" r={0.045} />
        </g>
    );
}

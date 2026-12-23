'use client';

import {
    motion,
    type MotionValue,
    useMotionValue,
    useMotionValueEvent,
    useSpring,
    useTransform,
} from 'framer-motion';
import { useRef, useState } from 'react';

import { useNyseBell } from '~/app/[locale]/(app)/_components/home/useNyseBell';
import { WatchFace } from '~/app/[locale]/(app)/_components/home/WatchFace';
import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { GearDrive } from '~/lib/site/stage/GearDrive';
import {
    createMovementTrain,
    type GearArbor,
    gearOutline,
    MOVEMENT_GEAR_MODULE,
} from '~/lib/site/stage/GearTrain';

const TRAIN = createMovementTrain();
const DEGREES_PER_RADIAN = 180 / Math.PI;
const SCROLL_SPRING = { damping: 34, mass: 0.6, stiffness: 160 };
const FACE_CLASS = 'absolute inset-0 backface-hidden';

export function HeroWatchFallback({
    progress: exact,
}: {
    readonly progress: MotionValue<number>;
}) {
    const watch = useRef<HTMLDivElement>(null);
    const isStill = useIsReducedMotion();
    const eased = useSpring(exact, SCROLL_SPRING);
    const progress = isStill ? exact : eased;
    const bell = useNyseBell(watch);
    const turn = useTransform(progress, [0, 0.14, 0.8, 1], [-16, 0, 180, 184]);
    return (
        <div
            aria-hidden
            className="hero-watch-place pointer-events-none perspective-distant"
            ref={watch}
        >
            <motion.div
                className="relative size-full transform-3d"
                style={{ rotateY: turn }}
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
    const [drive] = useState(() => new GearDrive(TRAIN));
    const angles = useMotionValue(drive.angles());
    useMotionValueEvent(progress, 'change', (latest) => {
        const travel = latest - (progress.getPrevious() ?? latest);
        angles.set(drive.advance(0, travel));
    });
    return (
        <svg className="size-full" viewBox="-1.2 -1.2 2.4 2.4">
            <circle className="fill-metal-mid" r={1.2} />
            <circle className="fill-metal-lo" r={1.13} />
            {TRAIN.arbors.map((arbor, index) => (
                <Wheel
                    angles={angles}
                    arbor={arbor}
                    index={index}
                    key={index}
                />
            ))}
        </svg>
    );
}

function Wheel({
    angles,
    arbor,
    index,
}: {
    readonly angles: MotionValue<readonly number[]>;
    readonly arbor: GearArbor;
    readonly index: number;
}) {
    const rotate = useTransform(
        angles,
        (latest) => (latest[index] ?? 0) * DEGREES_PER_RADIAN,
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

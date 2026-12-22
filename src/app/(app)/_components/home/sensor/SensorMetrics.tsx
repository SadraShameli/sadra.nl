'use client';

import {
    motion,
    type MotionStyle,
    type MotionValue,
    useTransform,
} from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import Link from 'next/link';
import { type CSSProperties } from 'react';

import { homepageContent } from '~/lib/site/content';
import { homeSectionHref, HomeSectionId } from '~/lib/site/homeSections';

import { metricPositionAt } from './sensorProgress';

export function SensorMetrics({
    progress,
}: {
    readonly progress: MotionValue<number>;
}) {
    const { linkLabel, metrics } = homepageContent.sensorHub;
    const position = useTransform(progress, metricPositionAt);
    return (
        <div className="flex flex-col gap-6 short-stage:gap-3 low-stage:gap-4">
            <motion.ul
                className="sensor-metrics"
                style={{ '--metric-position': position } as MotionStyle}
            >
                {metrics.map(({ label, metric, unit }, index) => (
                    <li
                        className="sensor-metric"
                        key={metric}
                        style={{ '--metric-index': index } as CSSProperties}
                    >
                        <span className="sensor-metric__word">
                            {label}{' '}
                            <span className="sensor-metric__unit">{unit}</span>
                        </span>
                    </li>
                ))}
            </motion.ul>
            <Link
                className="inline-flex w-fit items-center gap-2.5 text-base font-medium text-camel focus-camel transition-[gap] hover:gap-4"
                href={homeSectionHref(HomeSectionId.Readings)}
            >
                {linkLabel}
                <ArrowDown aria-hidden className="size-4" strokeWidth={1.6} />
            </Link>
        </div>
    );
}

import {
    ArrowDown,
    AudioLines,
    Droplet,
    type LucideIcon,
    Thermometer,
} from 'lucide-react';
import Link from 'next/link';

import { homepageContent, SensorMetric } from '~/lib/site/content';
import { homeSectionHref, HomeSectionId } from '~/lib/site/homeSections';

const METRIC_ICON: Readonly<Record<SensorMetric, LucideIcon>> = {
    [SensorMetric.Humidity]: Droplet,
    [SensorMetric.Loudness]: AudioLines,
    [SensorMetric.Temperature]: Thermometer,
};

export function SensorMetrics({ active }: { readonly active: number }) {
    const { linkLabel, metrics } = homepageContent.sensorHub;
    return (
        <div className="flex flex-col gap-4 md:max-w-105 wide-stage:max-w-[min(26rem,45vw)] short-stage:gap-2 low-stage:gap-3">
            <ul className="m-0 flex list-none flex-col p-0">
                {metrics.map(({ label, metric, unit }, index) => {
                    const Icon = METRIC_ICON[metric];
                    return (
                        <li
                            className="sensor-metric flex items-center gap-4 border-b border-line py-2.5 md:py-[min(1rem,1.5svh)] short-stage:py-1.5 low-stage:py-1.5"
                            data-active={index === active}
                            key={metric}
                        >
                            <Icon
                                aria-hidden
                                className="size-5 text-camel"
                                strokeWidth={1.4}
                            />
                            <span className="sensor-metric__label flex-1 type-display-title">
                                {label}
                            </span>
                            <span className="font-mono text-sm text-ink-muted">
                                {unit}
                            </span>
                        </li>
                    );
                })}
            </ul>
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

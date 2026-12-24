'use client';

import { useTranslations } from 'next-intl';
import { Bar, BarChart, BarStack, LabelList, XAxis } from 'recharts';

import {
    CHART_BAR_PROPS,
    CHART_X_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '~/components/ui/chart';

export interface AdherencePoint {
    readonly deviated: number;
    readonly deviatedCaption: string;
    readonly followed: number;
    readonly followedCaption: string;
    readonly label: string;
}

const CAPTION_ROOM_PX = 20;
const CORNER_RADIUS_PX = 4;
const WIDEST_BAR_PX = 34;

export function AdherenceChart({
    points,
}: {
    readonly points: readonly AdherencePoint[];
}) {
    const t = useTranslations('profile.overview.planResult');
    const config: ChartConfig = {
        deviated: { color: 'var(--line-camel)', label: t('deviated') },
        followed: { color: 'var(--camel)', label: t('followed') },
    };
    return (
        <ChartContainer
            className="h-44 border-0 bg-transparent bg-none p-0 lg:h-44"
            config={config}
        >
            <BarChart
                accessibilityLayer={false}
                data={[...points]}
                margin={{ bottom: 0, left: 0, right: 0, top: CAPTION_ROOM_PX }}
            >
                <XAxis
                    {...CHART_X_AXIS_PROPS}
                    dataKey="label"
                    interval="preserveStartEnd"
                    tickMargin={6}
                />
                <ChartTooltip
                    content={<ChartTooltipContent />}
                    cursor={{ stroke: 'none' }}
                />
                <ChartLegend
                    content={<ChartLegendContent className="justify-start" />}
                    itemSorter={null}
                />
                <BarStack radius={CORNER_RADIUS_PX}>
                    <Bar
                        {...CHART_BAR_PROPS}
                        dataKey="followed"
                        fill="var(--color-followed)"
                        maxBarSize={WIDEST_BAR_PX}
                        radius={0}
                    >
                        <LabelList
                            dataKey="followedCaption"
                            fill="var(--ink-muted)"
                            position="top"
                        />
                    </Bar>
                    <Bar
                        {...CHART_BAR_PROPS}
                        dataKey="deviated"
                        fill="var(--color-deviated)"
                        maxBarSize={WIDEST_BAR_PX}
                        radius={0}
                    >
                        <LabelList
                            dataKey="deviatedCaption"
                            fill="var(--ink-muted)"
                            position="top"
                        />
                    </Bar>
                </BarStack>
            </BarChart>
        </ChartContainer>
    );
}

'use client';

import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query';
import { AreaChart as ChartIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { type DateRange } from 'react-day-picker';

import type { location } from '~/server/db/schemas/iot';

import { ListLimitNote } from '~/components/ListLimitNote';
import { LoadNotice } from '~/components/LoadedContent';
import { knownCaption, StatStrip, StatStripSize } from '~/components/StatStrip';
import { TabsStrip } from '~/components/TabsStrip';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { unitTicks } from '~/components/ui/chart/tick-text';
import { ClearFiltersButton } from '~/components/ui/clear-filters-button';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import { Skeleton, SkeletonText } from '~/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { useIsNearViewport } from '~/components/useIsNearViewport';
import { useToday } from '~/components/useToday';
import { useLocaleFormat, useText } from '~/lib/i18n/useText';
import {
    finestGranularityForRange,
    type Granularity,
    granularitySchema,
    isReadingsSpanWithinCap,
    type PublicDevice,
} from '~/lib/schemas/sensor';
import { useSensorText } from '~/lib/sensors/useSensorText';
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import {
    DEFAULT_GRANULARITY,
    DEFAULT_PERIOD,
    earliestReadingDay,
    readingsPeriodText,
    readingsWindowOf,
} from './helpers';

const TimeLineChart = lazy(
    () => import('~/components/ui/chart/time-line-chart'),
);

const EARLY_PX = 6000;
const TABS_CLASS = 'flex h-auto w-max justify-start bg-transparent p-0';
const TAB_CLASS =
    'min-h-10 px-3.5 md:min-h-9 data-[state=active]:bg-surface-high data-[state=active]:shadow-none';
const FILTERS_CLASS =
    'grid grid-cols-2 items-center gap-2.5 border-b border-line-faint p-4 lg:flex max-lg:[&_button]:text-sm!';
const FULL_ROW_CLASS =
    'max-lg:col-span-2 max-lg:[&_button]:w-full! max-lg:[&_button]:max-w-none!';
const FIGURES_CLASS =
    'm-4 mb-0 [--stat-gutter:0.75rem] md:m-6 md:mb-0 md:[--stat-gutter:1rem]';
const CHART_CLASS = 'm-4 md:m-6';
const PENDING_LOCATION = 'pending';
const PENDING_SENSOR_WIDTHS = ['w-20', 'w-16', 'w-24'] as const;

export default function ReadingSection() {
    const text = useText('sensorHub.series');
    const { format, t } = text;
    const hub = useTranslations('sensorHub');
    const sensorText = useSensorText();
    const api = useTRPC();
    const today = useToday();
    const section = useRef<HTMLDivElement>(null);
    const isNear = useIsNearViewport(section, { early: EARLY_PX });
    const [date, setDate] = useState<DateRange>();
    const [chosenLocation, setChosenLocation] =
        useState<typeof location.$inferSelect>();
    const [currentDevice, setCurrentDevice] = useState<PublicDevice>();
    const [chosenSensor, setChosenSensor] = useState<number>();
    const [granularity, setGranularity] =
        useState<Granularity>(DEFAULT_GRANULARITY);

    const locations = useQuery(
        api.location.getLocations.queryOptions(undefined, {
            enabled: isNear,
        }),
    );
    const defaultLocation = locations.data?.data.at(-1);
    const activeLocation = chosenLocation ?? defaultLocation;

    const readingsWindow = readingsWindowOf(date);

    const currentReading = useQuery(
        api.reading.getReadingsInput.queryOptions(
            activeLocation
                ? {
                      ...readingsWindow,
                      device_id: currentDevice?.device_id,
                      granularity,
                      location_id: activeLocation.id,
                  }
                : skipToken,
            { placeholderData: keepPreviousData },
        ),
    );

    const body = useRef<HTMLDivElement>(null);
    const isChartNear = useIsNearViewport(body, {
        early: EARLY_PX,
        isWaiting: currentReading.data !== undefined,
        margin: 0,
    });

    const sensors = useMemo(
        () => currentReading.data?.data?.map((reading) => reading.sensor),
        [currentReading.data],
    );
    const activeSensor =
        sensors?.find((sensor) => sensor.id === chosenSensor) ?? sensors?.[0];

    const devices = useQuery(
        api.location.getLocationDevices.queryOptions(
            activeLocation
                ? { location_id: activeLocation.location_id }
                : skipToken,
        ),
    );

    const deviceList = useMemo(() => {
        const d = devices.data?.data;
        return Array.isArray(d) ? d : [];
    }, [devices.data]);

    const isAwaitingReadings =
        currentReading.data === undefined &&
        !locations.isError &&
        !currentReading.isError &&
        (locations.data === undefined || activeLocation !== undefined);
    const locationOptions = locations.isPending
        ? [
              {
                  label: <SkeletonText className="w-20" />,
                  value: PENDING_LOCATION,
              },
          ]
        : (locations.data?.data ?? []).map((loc) => ({
              label: loc.location_name,
              value: String(loc.id),
          }));

    const averageText =
        granularity === 'raw' ? undefined : t(`averages.${granularity}`);
    const hasFilters =
        date !== undefined ||
        currentDevice !== undefined ||
        granularity !== DEFAULT_GRANULARITY ||
        (chosenLocation !== undefined &&
            chosenLocation.id !== defaultLocation?.id);
    const resetFilters = () => {
        setDate(undefined);
        setCurrentDevice(undefined);
        setGranularity(DEFAULT_GRANULARITY);
        setChosenLocation(undefined);
    };

    return (
        <div
            className={cn(
                'app-reading',
                'overflow-hidden rounded-xl border border-line bg-surface-sunken',
            )}
            ref={section}
        >
            <Tabs
                onValueChange={(value) => setChosenSensor(Number(value))}
                value={String(activeSensor?.id ?? '')}
            >
                <div className={FILTERS_CLASS}>
                    <div className={FULL_ROW_CLASS}>
                        <ToolbarSelect
                            disabled={!locations.data?.data}
                            label={t('location')}
                            onValueChange={(value) => {
                                const loc = locations.data?.data.find(
                                    (l) => String(l.id) === value,
                                );
                                setChosenLocation(loc);
                                setCurrentDevice(undefined);
                            }}
                            options={locationOptions}
                            value={
                                locations.isPending
                                    ? PENDING_LOCATION
                                    : String(activeLocation?.id ?? '')
                            }
                        />
                    </div>
                    <div className={FULL_ROW_CLASS}>
                        <FilterSelect
                            disabled={deviceList.length === 0}
                            label={t('device')}
                            onValueChange={(value) => {
                                setCurrentDevice(
                                    value === undefined
                                        ? undefined
                                        : deviceList.find(
                                              (x) =>
                                                  String(x.device_id) === value,
                                          ),
                                );
                            }}
                            options={deviceList.map((d) => ({
                                label: d.name,
                                value: String(d.device_id),
                            }))}
                            placeholder={t('allDevices')}
                            value={
                                currentDevice && String(currentDevice.device_id)
                            }
                        />
                    </div>
                    <div className={FULL_ROW_CLASS}>
                        <FilterDateRange
                            label={t('readingDate')}
                            maxDate={today}
                            minDate={today && earliestReadingDay(today)}
                            onChange={(range) => {
                                const { date_from, date_to } =
                                    readingsWindowOf(range);
                                setDate(range);
                                setGranularity((current) =>
                                    isReadingsSpanWithinCap(
                                        current,
                                        date_from,
                                        date_to,
                                    )
                                        ? current
                                        : (finestGranularityForRange(
                                              date_from,
                                              date_to,
                                          ) ?? current),
                                );
                            }}
                            placeholder={t('pickDate')}
                            value={date}
                        />
                    </div>
                    <ToolbarSelect
                        className="max-lg:w-full!"
                        disabled={currentReading.data === undefined}
                        label={t('granularity')}
                        onValueChange={(value) => {
                            const next = granularitySchema.options.find(
                                (option) => option === value,
                            );
                            if (next) setGranularity(next);
                        }}
                        options={granularitySchema.options.map((option) => ({
                            disabled: !isReadingsSpanWithinCap(
                                option,
                                readingsWindow.date_from,
                                readingsWindow.date_to,
                            ),
                            label: t(`granularities.${option}`),
                            value: option,
                        }))}
                        value={granularity}
                    />
                    <ClearFiltersButton
                        active={hasFilters}
                        className="h-9"
                        onReset={resetFilters}
                    />
                </div>
                <LoadNotice
                    className="m-4 w-auto"
                    noun={hub('locations.noun')}
                    query={locations}
                />
                <LoadNotice
                    className="m-4 w-auto"
                    noun={hub('devices.noun')}
                    query={devices}
                />
                <LoadNotice
                    className="m-4 w-auto"
                    noun={hub('readings.noun')}
                    query={currentReading}
                />
                {sensors && (
                    <div className="border-b border-line-faint px-4 py-3">
                        <TabsStrip activeKey={String(activeSensor?.id ?? '')}>
                            <TabsList className={TABS_CLASS}>
                                {sensors.map((sensor) => (
                                    <TabsTrigger
                                        className={TAB_CLASS}
                                        key={sensor.id}
                                        value={String(sensor.id)}
                                    >
                                        {sensorText.nameOf(sensor.name)}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </TabsStrip>
                    </div>
                )}

                <div
                    className="shimmer"
                    data-loading={currentReading.isRefetching}
                    ref={body}
                >
                    {currentReading.data?.data?.map((reading) => (
                        <TabsContent
                            className="mt-0"
                            key={reading.sensor.id}
                            value={String(reading.sensor.id)}
                        >
                            <StatStrip
                                className={FIGURES_CLASS}
                                items={[
                                    {
                                        caption: format.dateTime(
                                            new Date(reading.latestReading.at),
                                        ),
                                        id: 'latest',
                                        label: t('latest'),
                                        value: (
                                            <ReadingFigure
                                                unit={reading.sensor.unit}
                                                value={
                                                    reading.latestReading.value
                                                }
                                            />
                                        ),
                                    },
                                    {
                                        caption: averageText,
                                        id: 'high',
                                        label: t('high', {
                                            period: readingsPeriodText(
                                                text,
                                                reading.period,
                                            ),
                                        }),
                                        value: (
                                            <ReadingFigure
                                                unit={reading.sensor.unit}
                                                value={reading.highest}
                                            />
                                        ),
                                    },
                                    {
                                        caption: averageText,
                                        id: 'low',
                                        label: t('low', {
                                            period: readingsPeriodText(
                                                text,
                                                reading.period,
                                            ),
                                        }),
                                        value: (
                                            <ReadingFigure
                                                unit={reading.sensor.unit}
                                                value={reading.lowest}
                                            />
                                        ),
                                    },
                                ]}
                                size={StatStripSize.Large}
                            />

                            {isChartNear ? (
                                <Suspense fallback={<ReadingPlot />}>
                                    <TimeLineChart
                                        className={cn(
                                            'app-reading__chart w-auto',
                                            CHART_CLASS,
                                        )}
                                        label={sensorText.nameOf(
                                            reading.sensor.name,
                                        )}
                                        minStep={sensorText.smallestStepOf(
                                            reading.sensor.unit,
                                        )}
                                        points={reading.readings}
                                        tickTextOf={(scale) =>
                                            unitTicks(
                                                format,
                                                scale,
                                                sensorText.unitOf(
                                                    reading.sensor.unit,
                                                ),
                                            )
                                        }
                                        timeText={format.dateTime}
                                        valueText={(value) =>
                                            sensorText.valueOf(
                                                value,
                                                reading.sensor.unit,
                                            )
                                        }
                                    />
                                </Suspense>
                            ) : (
                                <ReadingPlot />
                            )}
                            {reading.is_truncated && (
                                <ListLimitNote
                                    className="mx-4 mb-4 md:mx-6 md:mb-6"
                                    count={reading.readings.length}
                                    hint={t('truncatedHint')}
                                    limit={reading.readings.length}
                                    noun="readings"
                                />
                            )}
                        </TabsContent>
                    ))}
                </div>
            </Tabs>

            {isAwaitingReadings && <PendingReadings />}
            {activeLocation === undefined && locations.data !== undefined ? (
                <ChartEmpty
                    className="m-4 w-auto md:m-6"
                    description={t('noLocationsDescription')}
                    icon={ChartIcon}
                    title={t('noLocationsTitle')}
                />
            ) : currentReading.data === undefined ||
              currentReading.data.data ? null : (
                <ChartEmpty
                    className="m-4 w-auto md:m-6"
                    description={t('emptyDescription')}
                    icon={ChartIcon}
                    title={
                        <span className="type-display-item">
                            {t('emptyTitle')}
                        </span>
                    }
                />
            )}
        </div>
    );
}

function PendingReadings() {
    const text = useText('sensorHub.series');
    const { t } = text;
    const period = readingsPeriodText(text, DEFAULT_PERIOD);
    const average = knownCaption(t('averages.hour'));
    return (
        <div aria-busy="true" aria-label={t('loading')} role="group">
            <div className="border-b border-line-faint px-4 py-3">
                <Tabs value="">
                    <TabsList
                        className={cn(TABS_CLASS, 'max-w-full overflow-hidden')}
                    >
                        {PENDING_SENSOR_WIDTHS.map((width) => (
                            <TabsTrigger
                                className={TAB_CLASS}
                                disabled
                                key={width}
                                value={width}
                            >
                                <SkeletonText className={width} />
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
            </div>
            <StatStrip
                className={FIGURES_CLASS}
                isLoading
                items={[
                    {
                        caption: '',
                        id: 'latest',
                        label: t('latest'),
                        value: null,
                    },
                    {
                        ...average,
                        id: 'high',
                        label: t('high', { period }),
                        value: null,
                    },
                    {
                        ...average,
                        id: 'low',
                        label: t('low', { period }),
                        value: null,
                    },
                ]}
                size={StatStripSize.Large}
            />
            <ReadingPlot />
        </div>
    );
}

function ReadingFigure({
    unit,
    value,
}: {
    readonly unit: string;
    readonly value: number;
}) {
    const format = useLocaleFormat();
    const { numberOf, unitOf } = useSensorText();
    return (
        <span className="whitespace-nowrap max-md:text-[min(1.25rem,6.4cqi)]">
            {numberOf(value, unit)}
            <span className="text-xs text-ink-muted italic md:text-2xl">
                {format.withUnit('', unitOf(unit))}
            </span>
        </span>
    );
}

function ReadingPlot() {
    return <Skeleton className={cn('h-64 rounded-md lg:h-80', CHART_CLASS)} />;
}

'use client';

import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query';
import { AreaChart as ChartIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { type DateRange } from 'react-day-picker';

import type { location } from '~/server/db/schemas/iot';

import { ListLimitNote } from '~/components/ListLimitNote';
import { LoadNotice } from '~/components/LoadedContent';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { timeAxisOf } from '~/components/ui/chart/time-axis';
import { ClearFiltersButton } from '~/components/ui/clear-filters-button';
import { EmptyState } from '~/components/ui/empty-state';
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
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import {
    DEFAULT_GRANULARITY,
    DEFAULT_PERIOD,
    earliestReadingDay,
    readingsPeriodText,
    readingsWindowOf,
    SENSOR_READING_FRACTION_DIGITS,
} from './helpers';

const AreaChartNew = lazy(() => import('~/components/ui/chart/area-chart-new'));

const EARLY_PX = 6000;
const PENDING_LOCATION = 'pending';
const PENDING_SENSOR_WIDTHS = ['w-20', 'w-16', 'w-24'] as const;

export default function ReadingSection() {
    const text = useText('sensorHub.series');
    const { format, t } = text;
    const hub = useTranslations('sensorHub');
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

    const currentSensorData = useMemo(
        () =>
            currentReading.data?.data?.find(
                (r) => r.sensor.id === activeSensor?.id,
            ),
        [currentReading.data, activeSensor],
    );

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

    const unit = currentSensorData?.sensor.unit;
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
                <div className="flex flex-wrap items-center gap-2.5 border-b border-line-faint p-4">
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

                    <FilterSelect
                        disabled={deviceList.length === 0}
                        label={t('device')}
                        onValueChange={(value) => {
                            setCurrentDevice(
                                value === undefined
                                    ? undefined
                                    : deviceList.find(
                                          (x) => String(x.device_id) === value,
                                      ),
                            );
                        }}
                        options={deviceList.map((d) => ({
                            label: d.name,
                            value: String(d.device_id),
                        }))}
                        placeholder={t('allDevices')}
                        value={currentDevice && String(currentDevice.device_id)}
                    />

                    <ToolbarSelect
                        disabled={!currentReading.data?.data}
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
                        <TabsList className="flex w-fit max-w-full scrollbar-none justify-start overflow-x-auto">
                            {sensors.map((sensor) => (
                                <TabsTrigger
                                    key={sensor.id}
                                    value={String(sensor.id)}
                                >
                                    {sensor.name}
                                </TabsTrigger>
                            ))}
                        </TabsList>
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
                                className="m-6 mb-0"
                                items={[
                                    {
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
                                    <AreaChartNew
                                        area={{
                                            dataKey: 'value',
                                        }}
                                        className={cn(
                                            'app-reading__chart',
                                            'm-6 w-auto',
                                        )}
                                        config={{
                                            location: {
                                                label: activeLocation?.location_name,
                                            },
                                            sensor: {
                                                label: activeSensor?.name,
                                            },
                                        }}
                                        data={reading.readings}
                                        tooltip={{
                                            labelKey: 'location',
                                            nameKey: 'sensor',
                                            valueFormatter: (value) =>
                                                `${format.number(value, SENSOR_READING_FRACTION_DIGITS)} ${reading.sensor.unit}`,
                                        }}
                                        xAxis={{
                                            dataKey: 'at',
                                            time:
                                                timeAxisOf(
                                                    format,
                                                    reading.readings.map(
                                                        (point) => point.at,
                                                    ),
                                                ) ?? undefined,
                                        }}
                                        yAxis={{
                                            tickFormatter: (value: number) =>
                                                `${format.decimal(value, SENSOR_READING_FRACTION_DIGITS)} ${unit ?? ''}`,
                                        }}
                                    />
                                </Suspense>
                            ) : (
                                <ReadingPlot />
                            )}
                            {reading.is_truncated && (
                                <ListLimitNote
                                    className="mx-6 mb-6"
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
                <EmptyState
                    className="m-6 min-h-64"
                    description={t('noLocationsDescription')}
                    icon={ChartIcon}
                    title={t('noLocationsTitle')}
                />
            ) : currentReading.data === undefined ||
              currentReading.data.data ? null : (
                <div className="m-6 flex min-h-64 items-center justify-center rounded-md border border-line-faint chart-well">
                    <EmptyState
                        className="rounded-md bg-surface-sunken p-6 md:p-6"
                        description={t('emptyDescription')}
                        icon={ChartIcon}
                        title={
                            <span className="type-display-item">
                                {t('emptyTitle')}
                            </span>
                        }
                    />
                </div>
            )}
        </div>
    );
}

function PendingReadings() {
    const text = useText('sensorHub.series');
    const { t } = text;
    const period = readingsPeriodText(text, DEFAULT_PERIOD);
    return (
        <div aria-busy="true" aria-label={t('loading')} role="group">
            <div className="border-b border-line-faint px-4 py-3">
                <Tabs value="">
                    <TabsList className="flex w-fit max-w-full scrollbar-none justify-start overflow-x-auto">
                        {PENDING_SENSOR_WIDTHS.map((width) => (
                            <TabsTrigger disabled key={width} value={width}>
                                <SkeletonText className={width} />
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
            </div>
            <StatStrip
                className="m-6 mb-0"
                isLoading
                items={[
                    { id: 'latest', label: t('latest'), value: null },
                    { id: 'high', label: t('high', { period }), value: null },
                    { id: 'low', label: t('low', { period }), value: null },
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
    return (
        <>
            {format.decimal(value, SENSOR_READING_FRACTION_DIGITS)}
            <span className="text-2xl text-ink-muted italic"> {unit}</span>
        </>
    );
}

function ReadingPlot() {
    return <Skeleton className="m-6 h-64 rounded-md lg:h-80" />;
}

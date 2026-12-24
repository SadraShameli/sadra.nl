import { act } from 'react';
import { type DateRange } from 'react-day-picker';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { FilterDateRangeProperties } from '~/components/ui/filter-date-range';

import {
    earliestReadingDay,
    readingsWindowOf,
} from '~/app/[locale]/(app)/_components/Reading/helpers';
import ReadingSection from '~/app/[locale]/(app)/_components/Reading/Reading';
import {
    finestGranularityForRange,
    isReadingsSpanWithinCap,
} from '~/lib/schemas/sensor';

const harness = vi.hoisted(() => ({
    inputs: [] as unknown[],
    isTruncated: false,
    picker: null as FilterDateRangeProperties | null,
}));

vi.mock('~/components/ui/filter-date-range', () => ({
    FilterDateRange: (properties: FilterDateRangeProperties) => {
        harness.picker = properties;
        return null;
    },
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const at = Date.parse('2026-05-15T10:00:00Z');
    return trpcDoubleReact({
        procedures: {
            location: {
                getLocationDevices: { query: () => ({ data: { data: [] } }) },
                getLocations: {
                    query: () => ({
                        data: {
                            data: [
                                {
                                    id: 7,
                                    location_id: 1,
                                    location_name: 'Rijswijk',
                                },
                            ],
                        },
                    }),
                },
            },
            reading: {
                getReadingsInput: {
                    query: (input: unknown) => {
                        harness.inputs.push(input);
                        return {
                            data: {
                                data: [
                                    {
                                        highest: 2,
                                        is_truncated: harness.isTruncated,
                                        latestReading: { at, value: 2 },
                                        lowest: 1,
                                        period: { count: 24, unit: 'hour' },
                                        readings: [
                                            { at: at - 1000, value: 1 },
                                            { at, value: 2 },
                                        ],
                                        sensor: {
                                            id: 1,
                                            name: 'Humidity',
                                            unit: '%',
                                        },
                                    },
                                ],
                            },
                            isRefetching: false,
                        };
                    },
                },
            },
        },
    });
});

const LAST_DAY_END = new Date(2026, 4, 31, 23, 59, 59, 999);

function pick(range: DateRange) {
    act(() => harness.picker?.onChange(range));
}

describe('the reading date filter', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render() {
        act(() => root.render(<ReadingSection />));
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.inputs.length = 0;
        harness.isTruncated = false;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('asks for readings up to the end of the last chosen day', () => {
        render();
        const from = new Date(2026, 4, 29);
        pick({ from, to: new Date(2026, 4, 31) });
        expect(harness.inputs.at(-1)).toMatchObject({
            date_from: from,
            date_to: LAST_DAY_END,
        });
    });

    it('covers the whole day when a single day is chosen', () => {
        const day = new Date(2026, 4, 31);
        expect(readingsWindowOf({ from: day, to: day })).toEqual({
            date_from: day,
            date_to: LAST_DAY_END,
        });
    });

    it('offers no range the server refuses, at any hour of the day', () => {
        for (let hour = 0; hour < 24 * 400; hour += 1) {
            const now = new Date(2026, 0, 1, hour);
            const { date_from, date_to } = readingsWindowOf({
                from: earliestReadingDay(now),
                to: now,
            });
            expect(finestGranularityForRange(date_from, date_to)).toBeDefined();
            expect(isReadingsSpanWithinCap('month', date_from, date_to)).toBe(
                true,
            );
        }
    });

    it('says on the chart when the oldest readings are left out', () => {
        render();
        expect(container.textContent).not.toContain('Only the newest');
        harness.isTruncated = true;
        pick({ from: new Date(2026, 4, 1), to: new Date(2026, 4, 2) });
        expect(container.textContent).toContain('Only the newest 2 readings');
    });
});

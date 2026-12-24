import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ToolbarSelectProperties } from '~/components/ui/toolbar-select';

import ReadingSection from '~/app/[locale]/(app)/_components/Reading/Reading';

const harness = vi.hoisted(() => ({
    inputs: [] as unknown[],
    pickers: new Map<string, ToolbarSelectProperties>(),
}));

vi.mock('~/components/ui/toolbar-select', () => ({
    ToolbarSelect: (properties: ToolbarSelectProperties) => {
        harness.pickers.set(properties.label, properties);
        return null;
    },
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const at = Date.parse('2026-05-15T10:00:00Z');
    const readingOf = (id: number, value: number) => ({
        highest: value,
        is_truncated: false,
        latestReading: { at, value },
        lowest: value,
        period: { count: 24, unit: 'hour' },
        readings: [{ at, value }],
        sensor: { id, name: 'Temperature', unit: '°C' },
    });
    return trpcDoubleReact({
        procedures: {
            location: {
                getLocationDevices: {
                    query: () => ({
                        data: {
                            data: [
                                { device_id: 31, name: 'Test device' },
                                { device_id: 32, name: 'Test device' },
                            ],
                        },
                    }),
                },
                getLocations: {
                    query: () => ({
                        data: {
                            data: [
                                {
                                    id: 7,
                                    location_id: 1,
                                    location_name: 'Test location',
                                },
                                {
                                    id: 8,
                                    location_id: 2,
                                    location_name: 'Test location',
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
                                data: [readingOf(1, 11), readingOf(2, 22)],
                            },
                            isRefetching: false,
                        };
                    },
                },
            },
        },
    });
});

function choose(label: string, option: number) {
    const { onValueChange, options } = picker(label);
    const chosen = options[option];
    if (chosen === undefined) throw new Error(`no option ${option}`);
    act(() => {
        onValueChange(chosen.value);
    });
    expect(picker(label).value).toBe(chosen.value);
}

function picker(label: string): ToolbarSelectProperties {
    const found = harness.pickers.get(label);
    if (found === undefined) throw new Error(`no picker ${label}`);
    return found;
}

describe('readings of places, devices and sensors with the same name', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.inputs.length = 0;
        harness.pickers.clear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<ReadingSection />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    it.each(['Location', 'Device'])(
        'gives every %s its own option',
        (label) => {
            const values = picker(label).options.map(({ value }) => value);
            expect(new Set(values).size).toBe(values.length);
        },
    );

    it('reads the location that was chosen, not the first with that name', () => {
        choose('Location', 0);
        expect(harness.inputs.at(-1)).toMatchObject({ location_id: 7 });
        choose('Location', 1);
        expect(harness.inputs.at(-1)).toMatchObject({ location_id: 8 });
    });

    it('reads the device that was chosen, not the first with that name', () => {
        choose('Device', 2);
        expect(harness.inputs.at(-1)).toMatchObject({ device_id: 32 });
    });

    it('opens only the chosen sensor', () => {
        const tabs = [
            ...container.querySelectorAll<HTMLElement>('[role="tab"]'),
        ];
        expect(tabs).toHaveLength(2);
        expect(
            tabs.filter((tab) => tab.getAttribute('aria-selected') === 'true'),
        ).toHaveLength(1);
    });
});

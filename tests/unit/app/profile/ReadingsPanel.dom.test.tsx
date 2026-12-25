import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { type Control, useController } from 'react-hook-form';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DashboardPage } from '~/components/dashboard';

import { typeInto } from '../../components/formDialog';

interface NativeSelectProperties {
    readonly control: Control<Record<string, number>>;
    readonly isDisabled?: boolean;
    readonly label: string;
    readonly name: string;
    readonly onValueChange?: (value: number) => void;
    readonly options: readonly { label: string; value: number }[];
}

const harness = vi.hoisted(() => ({ rows: [] as unknown[] }));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/components/FormFields', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    FormSelectField: function NativeSelect({
        control,
        isDisabled,
        label,
        name,
        onValueChange,
        options,
    }: NativeSelectProperties) {
        const { field } = useController({ control, name });
        return (
            <select
                aria-label={label}
                disabled={isDisabled}
                onChange={(event) => {
                    const value = Number(event.target.value);
                    field.onChange(value);
                    onValueChange?.(value);
                }}
                value={field.value}
            >
                <option value={0}>none</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        );
    },
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const query = (data: unknown) => () => ({ data, isLoading: false });
    const mutation = () => ({ isPending: false, mutate: vi.fn() });
    return trpcDoubleReact({
        procedures: {
            device: {
                listAdmin: {
                    query: query([
                        { id: 1, location_id: 7, name: 'Hallway' },
                        { id: 2, location_id: 7, name: 'Garage' },
                    ]),
                },
            },
            location: {
                listAdmin: { query: query([{ id: 7, name: 'Home' }]) },
            },
            queryClient: () => ({}),
            reading: {
                createAdmin: { mutation },
                delete: { mutation },
                deleteBulk: { mutation },
                listAdmin: { query: () => ({ data: harness.rows }) },
            },
            sensor: {
                listAdmin: {
                    query: query([
                        { id: 1, name: 'Temperature', unit: 'c' },
                        { id: 2, name: 'Humidity', unit: '%' },
                    ]),
                },
                listDeviceMappings: {
                    query: query([
                        { device_id: 1, sensor_id: 1 },
                        { device_id: 1, sensor_id: 2 },
                        { device_id: 2, sensor_id: 1 },
                    ]),
                },
            },
        },
    });
});

const { ReadingsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/ReadingsPanel');

const READING_COUNT = 12;

function choose(label: string, value: string) {
    const select = selectOf(label);
    act(() => {
        select.value = value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
    });
}

function offered(): string | undefined {
    return [...document.querySelectorAll('button')].find((button) =>
        /^Delete \d+/u.test(button.textContent),
    )?.textContent;
}

function readingsOf(locationId: number) {
    return Array.from({ length: READING_COUNT }, (_, index) => ({
        created_at: new Date('2026-12-24T10:00:00Z'),
        device_id: 1,
        id: locationId * 100 + index,
        location_id: locationId,
        sensor_id: 1,
        value: 21,
    }));
}

function selectOf(label: string): HTMLSelectElement {
    const select = document.querySelector<HTMLSelectElement>(
        `select[aria-label="${CSS.escape(label)}"]`,
    );
    if (!select) throw new Error(`No select ${label}`);
    return select;
}

function sensorNames(): string[] {
    return [...selectOf('Sensor').options]
        .slice(1)
        .map((option) => option.text);
}

function tickFirst() {
    act(() =>
        document
            .querySelector<HTMLElement>('[aria-label="Select row"]')
            ?.click(),
    );
}

describe('readings ticked for deletion', () => {
    let root: Root;

    function render() {
        act(() =>
            root.render(
                <DashboardPage description="" title="">
                    <ReadingsPanel />
                </DashboardPage>,
            ),
        );
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        harness.rows = readingsOf(1);
        render();
    });

    afterEach(() => {
        act(() => root.unmount());
        harness.rows = [];
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('are let go when another filter shows other readings', () => {
        tickFirst();
        expect(offered()).toContain('1');
        harness.rows = readingsOf(2);
        render();
        expect(offered()).toBeUndefined();
        harness.rows = readingsOf(1);
        render();
        expect(
            document.querySelectorAll(
                '[role="checkbox"][data-state="checked"]',
            ),
        ).toHaveLength(0);
    });

    it('stay ticked while the same readings are loaded again', () => {
        tickFirst();
        harness.rows = readingsOf(1);
        render();
        expect(offered()).toContain('1');
    });

    it('are let go when a search hides them', () => {
        tickFirst();
        const search = document.querySelector('input');
        if (search === null) throw new Error('no search field');
        typeInto(search, 'nothing like this');
        expect(offered()).toBeUndefined();
    });
});

describe('the new reading form', () => {
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() =>
            root.render(
                <DashboardPage description="" title="">
                    <ReadingsPanel />
                </DashboardPage>,
            ),
        );
        const open = [...document.querySelectorAll('button')].find((button) =>
            /add reading/i.test(button.textContent),
        );
        act(() => open?.click());
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('asks for the device before it offers sensors', () => {
        expect(selectOf('Sensor').disabled).toBe(true);
        expect(sensorNames()).toEqual([]);
    });

    it('offers only the sensors of the chosen device', () => {
        choose('Device', '1');
        expect(sensorNames()).toEqual(['Temperature (c)', 'Humidity (%)']);
        choose('Device', '2');
        expect(sensorNames()).toEqual(['Temperature (c)']);
    });

    it('drops a chosen sensor that the next device does not have', () => {
        choose('Device', '1');
        choose('Sensor', '2');
        choose('Device', '2');
        expect(selectOf('Sensor').value).toBe('0');
    });
});

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { type Control, useController } from 'react-hook-form';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DashboardPage } from '~/components/dashboard';

interface NativeSelectProperties {
    readonly control: Control<Record<string, number>>;
    readonly isDisabled?: boolean;
    readonly label: string;
    readonly name: string;
    readonly onValueChange?: (value: number) => void;
    readonly options: readonly { label: string; value: number }[];
}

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
                listAdmin: { query: query([]) },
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

function choose(label: string, value: string) {
    const select = selectOf(label);
    act(() => {
        select.value = value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
    });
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
            /new reading/i.test(button.textContent),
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

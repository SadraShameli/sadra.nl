import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { dialogButton } from '../../components/formDialog';
import { chooseRowAction } from '../../components/rowActionsMenu';

const AT = new Date('2026-10-01T09:00:00Z');

const harness = vi.hoisted(() => {
    const state = { failing: new Set<string>(), pending: new Set<string>() };
    return {
        idle: {
            mutation: () => ({
                isPending: false,
                mutate: vi.fn(),
                variables: undefined,
            }),
        },
        loads: (name: string, data: unknown) => ({
            query: () => {
                const isMissing =
                    state.failing.has(name) || state.pending.has(name);
                return {
                    data: isMissing ? undefined : data,
                    isError: state.failing.has(name),
                    isPending: state.pending.has(name),
                    refetch: vi.fn(),
                };
            },
        }),
        state,
    };
});

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { idle, loads } = harness;
    return trpcDoubleReact({
        procedures: {
            device: {
                create: idle,
                delete: idle,
                getDevice: loads('device', { data: { sensors: [1] } }),
                issueToken: idle,
                listAdmin: loads('devices', [
                    {
                        created_at: AT,
                        device_id: 7,
                        has_token: false,
                        id: 1,
                        last_sent_at: null,
                        location_id: 1,
                        loudness_threshold: 0,
                        name: 'Kitchen',
                        register_interval: 60,
                        signal: 'never',
                        token_revoked_at: null,
                    },
                ]),
                revokeToken: idle,
                update: idle,
            },
            location: { listAdmin: loads('locations', []) },
            queryClient: () => ({}),
            reading: {
                createAdmin: idle,
                delete: idle,
                deleteBulk: idle,
                listAdmin: loads('readings', []),
            },
            recording: {
                createAdmin: idle,
                delete: idle,
                listAdmin: loads('recordings', []),
                rename: idle,
            },
            sensor: {
                create: idle,
                delete: idle,
                listAdmin: loads('sensors', [
                    { created_at: AT, id: 1, name: 'Loudness', unit: 'dB' },
                ]),
                listDeviceMappings: loads('mappings', []),
                setDeviceSensors: idle,
                update: idle,
            },
            sensorUnit: {
                create: idle,
                delete: idle,
                list: loads('units', []),
                update: idle,
            },
        },
    });
});

const { DashboardPage } = await import('~/components/dashboard');
const { DevicesPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/DevicesPanel');
const { ReadingsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/ReadingsPanel');
const { RecordingsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/RecordingsPanel');
const { SensorsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/SensorsPanel');

const DIALOGS: readonly {
    readonly failing: readonly string[];
    readonly name: string;
    readonly notices: readonly string[];
    readonly opener: string;
    readonly Panel: ComponentType;
}[] = [
    {
        failing: ['locations'],
        name: 'When a device is added.',
        notices: ['locations'],
        opener: 'Add device',
        Panel: DevicesPanel,
    },
    {
        failing: ['devices', 'sensors'],
        name: 'new reading',
        notices: ['devices', 'sensors'],
        opener: 'Add reading',
        Panel: ReadingsPanel,
    },
    {
        failing: ['devices'],
        name: 'new recording',
        notices: ['devices'],
        opener: 'Add recording',
        Panel: RecordingsPanel,
    },
    {
        failing: ['units'],
        name: 'new sensor',
        notices: ['units'],
        opener: 'Add sensor',
        Panel: SensorsPanel,
    },
    {
        failing: ['units'],
        name: 'units',
        notices: ['units'],
        opener: 'Manage units',
        Panel: SensorsPanel,
    },
];

function dialogAlerts(): string[] {
    return [...document.querySelectorAll('[role="dialog"] [role="alert"]')].map(
        (alert) => alert.textContent,
    );
}

describe('a sensor hub dialog whose choices failed to load', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(Panel: ComponentType, failing: readonly string[]) {
        harness.state.failing = new Set(failing);
        act(() => {
            root.render(
                <DashboardPage description="" title="Sensor hub">
                    <Panel />
                </DashboardPage>,
            );
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.state.pending = new Set();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it.each(DIALOGS)(
        'says so in the $name dialog',
        ({ failing, notices, opener, Panel }) => {
            render(Panel, failing);
            const button = [...container.querySelectorAll('button')].find(
                (candidate) => candidate.textContent.trim() === opener,
            );
            if (button === undefined) throw new Error(`no ${opener}`);
            act(() => {
                button.click();
            });
            expect(dialogAlerts()).toEqual(
                notices.map((noun) => `Could not load ${noun}.Try again`),
            );
            expect(
                document.querySelector('[role="dialog"]')?.textContent,
            ).not.toContain('No units yet');
        },
    );

    it.each(['failing', 'pending'] as const)(
        'never saves an empty selection while the sensors of the device are %s',
        (state) => {
            harness.state[state] = new Set(['device']);
            render(DevicesPanel, state === 'failing' ? ['device'] : []);
            chooseRowAction('Kitchen', 'Manage sensors');
            expect(dialogButton('Save').disabled).toBe(true);
            expect(dialogAlerts()).toEqual(
                state === 'failing'
                    ? ['Could not load the sensors of this device.Try again']
                    : [],
            );
        },
    );

    it('saves the selection once it has loaded', () => {
        render(DevicesPanel, []);
        chooseRowAction('Kitchen', 'Manage sensors');
        expect(dialogButton('Save').disabled).toBe(false);
    });
});

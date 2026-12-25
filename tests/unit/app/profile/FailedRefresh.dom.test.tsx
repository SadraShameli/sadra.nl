import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const AT = new Date('2026-10-01T09:00:00Z');

const harness = vi.hoisted(() => {
    const state = { hasData: true, refetch: vi.fn() };
    return {
        idle: {
            mutation: () => ({
                isPending: false,
                mutate: vi.fn(),
                variables: undefined,
            }),
        },
        list: (data: unknown) => ({
            query: () => ({
                data: state.hasData ? data : undefined,
                error: new Error('down'),
                isError: true,
                isLoading: false,
                isPending: false,
                refetch: state.refetch,
            }),
        }),
        state,
    };
});

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { idle, list } = harness;
    return trpcDoubleReact({
        procedures: {
            device: {
                create: idle,
                delete: idle,
                issueToken: idle,
                listAdmin: list([
                    {
                        created_at: AT,
                        device_id: 7,
                        has_token: false,
                        id: 1,
                        last_sent_at: null,
                        location_id: 1,
                        loudness_threshold: 70,
                        name: 'Kitchen device',
                        register_interval: 60,
                        signal: 'never',
                        token_revoked_at: null,
                    },
                ]),
                revokeToken: idle,
                update: idle,
            },
            location: {
                create: idle,
                delete: idle,
                listAdmin: list([
                    {
                        created_at: AT,
                        id: 1,
                        location_id: 3,
                        location_name: 'attic',
                        name: 'Attic room',
                    },
                ]),
                update: idle,
            },
            queryClient: () => ({}),
            reading: {
                createAdmin: idle,
                delete: idle,
                deleteBulk: idle,
                listAdmin: list([
                    {
                        created_at: AT,
                        device_id: 1,
                        id: 1,
                        location_id: 1,
                        sensor_id: 1,
                        value: 4321,
                    },
                ]),
            },
            recording: {
                createAdmin: idle,
                delete: idle,
                listAdmin: list([
                    {
                        created_at: AT,
                        device_id: 1,
                        duration_seconds: 5,
                        file_name: 'attic.wav',
                        id: 1,
                        location_id: 1,
                    },
                ]),
                rename: idle,
            },
            sensor: {
                create: idle,
                delete: idle,
                listAdmin: list([
                    { created_at: AT, id: 1, name: 'Loudness', unit: 'dB' },
                ]),
                listDeviceMappings: list([]),
                update: idle,
            },
            sensorUnit: {
                create: idle,
                delete: idle,
                list: list([{ id: 1, value: 'dB' }]),
                update: idle,
            },
            user: {
                notification: {
                    getMyPrefs: list({ loudness_alert: true }),
                    setPref: idle,
                },
                sessions: {
                    list: list([
                        {
                            current: true,
                            device: { isMobile: false, label: 'Work laptop' },
                            id: 'session-1',
                            ipAddress: '10.0.0.1',
                            updatedAt: AT,
                        },
                    ]),
                    revoke: idle,
                },
            },
        },
    });
});

const { DashboardPage } = await import('~/components/dashboard');
const { DevicesPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/DevicesPanel');
const { LocationsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/LocationsPanel');
const { ReadingsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/ReadingsPanel');
const { RecordingsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/RecordingsPanel');
const { SensorsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/SensorsPanel');
const { SubscriptionsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/SubscriptionsPanel');
const { SessionsList } =
    await import('~/app/[locale]/(dashboard)/profile/_components/SessionsList');

const Sessions = () => <SessionsList userId="member" />;

const LISTS: readonly {
    readonly List: ComponentType;
    readonly nouns: readonly string[];
    readonly related?: readonly string[];
    readonly rows: readonly string[];
}[] = [
    {
        List: DevicesPanel,
        nouns: ['devices'],
        related: ['locations'],
        rows: ['Kitchen device'],
    },
    { List: LocationsPanel, nouns: ['locations'], rows: ['Attic room'] },
    {
        List: ReadingsPanel,
        nouns: ['readings'],
        related: ['locations', 'devices', 'sensors'],
        rows: ['4,321 dB'],
    },
    {
        List: RecordingsPanel,
        nouns: ['recordings'],
        related: ['locations', 'devices'],
        rows: ['attic.wav'],
    },
    {
        List: SensorsPanel,
        nouns: ['sensors'],
        related: ['locations', 'devices', 'the sensors of each device'],
        rows: ['Loudness'],
    },
    { List: Sessions, nouns: ['active sessions'], rows: ['Work laptop'] },
    {
        List: SubscriptionsPanel,
        nouns: ['email subscriptions'],
        rows: ['New reading'],
    },
];

describe('a profile list whose request failed', () => {
    let container: HTMLDivElement;
    let root: Root;

    function alertTexts(): string[] {
        return [...container.querySelectorAll('[role="alert"]')].map(
            (alert) => alert.textContent,
        );
    }

    function render(List: ComponentType) {
        act(() => {
            root.render(
                <DashboardPage description="" title="Profile">
                    <List />
                </DashboardPage>,
            );
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.state.hasData = true;
        harness.state.refetch.mockClear();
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

    it.each(LISTS)(
        'keeps the loaded $nouns.0 and says they are not refreshed',
        ({ List, nouns, related = [], rows }) => {
            render(List);
            for (const row of rows) {
                expect(container.querySelector('table')).not.toBeNull();
                expect(container.textContent).toContain(row);
            }
            const expected = [...nouns, ...related].map(
                (noun) => `Could not refresh ${noun}.Try again`,
            );
            const texts = alertTexts();
            expect(texts).toHaveLength(expected.length);
            expect(new Set(texts)).toEqual(new Set(expected));
        },
    );

    it.each(LISTS)(
        'says the $nouns.0 could not be loaded when there are none yet',
        ({ List, nouns }) => {
            harness.state.hasData = false;
            render(List);
            expect(container.querySelector('table')).toBeNull();
            expect(alertTexts()).toEqual(
                nouns.map((noun) => `Could not load ${noun}.Try again`),
            );
        },
    );

    it('asks again on retry', () => {
        render(LocationsPanel);
        const retry = [...container.querySelectorAll('button')].find(
            (button) => button.textContent.trim() === 'Try again',
        );
        act(() => {
            retry?.click();
        });
        expect(harness.state.refetch).toHaveBeenCalledOnce();
    });
});

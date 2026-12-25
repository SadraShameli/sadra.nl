import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DashboardPage } from '~/components/dashboard';
import { SensorHubTabId } from '~/lib/site/sensorHubTab';

import {
    dialogField,
    discardDialog,
    typeInto,
} from '../../components/formDialog';

const harness = vi.hoisted(() => ({
    query: (data: unknown) => () => ({ data, isLoading: false }),
    recorder: () => ({
        isPending: false,
        mutate: () => undefined,
        variables: undefined,
    }),
    search: '',
}));

vi.mock('next/navigation', () => ({
    useRouter: () => ({ replace: () => undefined }),
    useSearchParams: () => new URLSearchParams(harness.search),
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { query, recorder } = harness;
    const list = { query: query([]) };
    const mutation = { mutation: recorder };

    return trpcDoubleReact({
        procedures: {
            device: {
                create: mutation,
                delete: mutation,
                issueToken: mutation,
                listAdmin: list,
                revokeToken: mutation,
                update: mutation,
            },
            location: {
                create: mutation,
                delete: mutation,
                listAdmin: list,
                update: mutation,
            },
            queryClient: () => ({}),
            reading: {
                createAdmin: mutation,
                delete: mutation,
                deleteBulk: mutation,
                listAdmin: list,
            },
            recording: {
                createAdmin: mutation,
                delete: mutation,
                listAdmin: list,
                rename: mutation,
            },
            sensor: {
                create: mutation,
                delete: mutation,
                listAdmin: list,
                listDeviceMappings: list,
                update: mutation,
            },
            sensorUnit: {
                create: mutation,
                delete: mutation,
                list,
                update: mutation,
            },
            user: {
                notification: {
                    getMyPrefs: { query: query({}) },
                    setPref: mutation,
                },
            },
        },
    });
});

const { SensorHubTab } =
    await import('~/app/[locale]/(dashboard)/profile/_components/SensorHubTab');

describe('SensorHubTab', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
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

    function headerButtonsAt(search: string): (null | string)[] {
        harness.search = search;
        act(() => {
            root.render(
                <DashboardPage description="Devices" title="Sensor Hub">
                    <SensorHubTab />
                </DashboardPage>,
            );
        });
        return [...container.querySelectorAll(':scope header button')].map(
            (button) => button.textContent,
        );
    }

    it.each([
        ['', ['Add location']],
        [`tab=${SensorHubTabId.Devices}`, ['Add device']],
        [`tab=${SensorHubTabId.Sensors}`, ['Manage units', 'Add sensor']],
        [`tab=${SensorHubTabId.Readings}`, ['Add reading']],
        [`tab=${SensorHubTabId.Recordings}`, ['Add recording']],
        [`tab=${SensorHubTabId.Subscriptions}`, []],
    ])(
        'puts only the action of the open tab in the header at "%s"',
        (search, expected) => {
            expect(headerButtonsAt(search)).toEqual(expected);
        },
    );

    it('still offers the units while there are no sensors', () => {
        headerButtonsAt(`tab=${SensorHubTabId.Sensors}`);
        expect(container.textContent).toContain('No sensors yet');
        expect(container.textContent).toContain('Manage units');
    });

    it.each([
        ['', 'Name'],
        [`tab=${SensorHubTabId.Devices}`, 'Name'],
        [`tab=${SensorHubTabId.Sensors}`, 'Name'],
        [`tab=${SensorHubTabId.Readings}`, 'Value'],
    ])('opens the new item form empty again at "%s"', (search, label) => {
        headerButtonsAt(search);
        const openForm = () => {
            act(() => {
                container
                    .querySelector<HTMLButtonElement>(
                        ':scope header button:last-of-type',
                    )
                    ?.click();
            });
            return dialogField(label);
        };
        const pristine = openForm().value;
        typeInto(dialogField(label), '42');
        discardDialog();
        expect(openForm().value).toBe(pristine);
    });
});

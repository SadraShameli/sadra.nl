import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { typeInto } from '../../components/formDialog';

const LOCATION_COUNT = 12;
const BUSY_LOCATION = 3;
const DEVICES_THERE = 47;

const harness = vi.hoisted(() => ({
    devices: undefined as undefined | { id: number; location_id: number }[],
    idle: {
        mutation: () => ({
            isPending: false,
            mutate: vi.fn(),
            variables: undefined,
        }),
    },
    locations: [] as object[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { idle } = harness;
    return trpcDoubleReact({
        procedures: {
            device: {
                listAdmin: {
                    query: () => ({
                        data: harness.devices,
                        isPending: harness.devices === undefined,
                    }),
                },
            },
            location: {
                create: idle,
                delete: idle,
                listAdmin: {
                    query: () => ({
                        data: harness.locations,
                        isPending: false,
                    }),
                },
                update: idle,
            },
            queryClient: () => ({}),
        },
    });
});

const { LocationsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/LocationsPanel');

describe('the device count of a location when the devices arrive later', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(): void {
        act(() => {
            root.render(<LocationsPanel />);
        });
    }

    function receiveDevices(): void {
        harness.devices = Array.from({ length: DEVICES_THERE }, (_, index) => ({
            id: index + 1,
            location_id: BUSY_LOCATION,
        }));
        render();
    }

    function rows(): string[] {
        return [...container.querySelectorAll(':scope tbody tr')].map(
            (row) => row.textContent,
        );
    }

    function search(text: string): void {
        const field = container.querySelector<HTMLInputElement>(
            ':scope input[type="search"]',
        );
        if (field === null) throw new Error('no search field');
        typeInto(field, text);
    }

    function sortByDevices(): void {
        const header = [
            ...container.querySelectorAll<HTMLButtonElement>(
                ':scope thead button',
            ),
        ].find((button) => button.textContent === 'Devices');
        if (header === undefined) throw new Error('no Devices header');
        act(() => {
            header.click();
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.devices = undefined;
        harness.locations = Array.from(
            { length: LOCATION_COUNT },
            (_, index) => ({
                created_at: new Date('2026-10-01T09:00:00Z'),
                has_data: false,
                id: index + 1,
                location_id: index + 101,
                location_name: `room-${index + 1}`,
                name: `Room ${String.fromCodePoint(65 + index)}`,
            }),
        );
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        render();
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('shows, finds and sorts by the real count', () => {
        receiveDevices();
        expect(rows().find((row) => row.includes('Room C'))).toContain('47');
        search('47');
        expect(rows()).toHaveLength(1);
        expect(rows()[0]).toContain('Room C');
        search('');
        sortByDevices();
        expect(rows().at(-1)).toContain('Room C');
    });

    it('applies a search and an order that were already on', () => {
        sortByDevices();
        search('47');
        receiveDevices();
        expect(rows()).toHaveLength(1);
        expect(rows()[0]).toContain('Room C');
        search('');
        expect(rows().at(-1)).toContain('Room C');
    });
});

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    chooseRowAction,
    clickRowAction,
    confirmRowAction,
    openRowActions,
    rowActionLabels,
} from '../../components/rowActionsMenu';

const harness = vi.hoisted(() => ({
    deleted: [] as unknown[],
    issued: [] as unknown[],
    locations: undefined as undefined | unknown[],
    query: (data: unknown) => () => ({ data, isLoading: false }),
    recorder: (sink: unknown[]) => () => ({
        isPending: false,
        mutate: (input: unknown) => {
            sink.push(input);
        },
        variables: undefined,
    }),
    revoked: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { query, recorder } = harness;

    return trpcDoubleReact({
        procedures: {
            device: {
                create: { mutation: recorder([]) },
                delete: { mutation: recorder(harness.deleted) },
                issueToken: { mutation: recorder(harness.issued) },
                listAdmin: {
                    query: query([
                        {
                            created_at: new Date('2026-09-01T00:00:00Z'),
                            device_id: 11,
                            has_token: true,
                            id: 1,
                            last_sent_at: new Date('2026-09-05T10:00:00Z'),
                            location_id: 7,
                            loudness_threshold: 60,
                            name: 'Hallway board',
                            register_interval: 30,
                            signal: 'offline',
                            token_created_at: new Date('2026-09-02T00:00:00Z'),
                            token_revoked_at: null,
                        },
                        {
                            created_at: new Date('2026-09-03T00:00:00Z'),
                            device_id: 12,
                            has_token: false,
                            id: 2,
                            last_sent_at: null,
                            location_id: 7,
                            loudness_threshold: 55,
                            name: 'Garage board',
                            register_interval: 60,
                            signal: 'never',
                            token_created_at: null,
                            token_revoked_at: null,
                        },
                    ]),
                },
                revokeToken: { mutation: recorder(harness.revoked) },
                update: { mutation: recorder([]) },
            },
            location: {
                listAdmin: {
                    query: () => ({
                        data: harness.locations,
                        isLoading: false,
                    }),
                },
            },
            queryClient: () => ({}),
        },
    });
});

const { DevicesPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/DevicesPanel');

function rowOf(within: HTMLElement, name: string): Element | undefined {
    return [...within.querySelectorAll(':scope tbody tr')].find((row) =>
        row.textContent.includes(name),
    );
}

describe('DevicesPanel row menu', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.deleted.length = 0;
        harness.issued.length = 0;
        harness.locations = [{ id: 7, location_id: 10_001, name: 'Home' }];
        harness.revoked.length = 0;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<DevicesPanel />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('offers every device action in one menu per row', () => {
        openRowActions('Hallway board');
        expect(rowActionLabels()).toEqual([
            'Replace token',
            'Revoke token',
            'Manage sensors',
            'Edit',
            'Delete',
        ]);
    });

    it('names the location of a device when the locations arrive later', () => {
        harness.locations = undefined;
        act(() => {
            root.render(<DevicesPanel key="late" />);
        });
        expect(rowOf(container, 'Hallway board')?.textContent).not.toContain(
            'Home',
        );
        harness.locations = [{ id: 7, location_id: 10_001, name: 'Home' }];
        act(() => {
            root.render(<DevicesPanel key="late" />);
        });
        expect(rowOf(container, 'Hallway board')?.textContent).toContain(
            'Home',
        );
    });

    it('revokes a token only after the revoke is confirmed', () => {
        chooseRowAction('Hallway board', 'Revoke token');
        expect(harness.revoked).toEqual([]);
        confirmRowAction('Revoke token');
        expect(harness.revoked).toEqual([{ id: 1 }]);
    });

    it('asks before rotating a live token but issues a first token straight away', () => {
        chooseRowAction('Hallway board', 'Replace token');
        expect(harness.issued).toEqual([]);
        confirmRowAction('Replace token');
        expect(harness.issued).toEqual([{ id: 1 }]);

        openRowActions('Garage board');
        expect(rowActionLabels()).not.toContain('Revoke token');
        clickRowAction('Create token');
        expect(harness.issued).toEqual([{ id: 1 }, { id: 2 }]);
    });

    it('shows when each device last sent something and whether it is silent', () => {
        expect(rowOf(container, 'Hallway board')?.textContent).toContain(
            'Offline',
        );
        expect(rowOf(container, 'Hallway board')?.textContent).toContain(
            '5 Sep',
        );
        expect(rowOf(container, 'Garage board')?.textContent).toContain(
            'No data yet',
        );
    });

    it('explains why a device with data stays and switches Delete off', () => {
        chooseRowAction('Hallway board', 'Delete');
        const dialog = document.querySelector('[role="alertdialog"]');
        expect(dialog?.textContent).toContain(
            'This device has sent readings or recordings, so it cannot be deleted.',
        );
        const confirm = [...(dialog?.querySelectorAll('button') ?? [])].find(
            (button) => button.textContent === 'Delete',
        );
        expect(confirm?.disabled).toBe(true);
    });

    it('deletes a device only after the delete is confirmed', () => {
        chooseRowAction('Garage board', 'Delete');
        expect(harness.deleted).toEqual([]);
        confirmRowAction('Delete');
        expect(harness.deleted).toEqual([{ id: 2 }]);
    });
});

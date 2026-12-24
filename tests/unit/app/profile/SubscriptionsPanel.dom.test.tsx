import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';

import { withPageMessages } from '../../../stubs/withMessages';
import {
    chooseRowAction,
    clickRowAction,
    openRowActions,
    rowActionLabels,
} from '../../components/rowActionsMenu';

const LOUDNESS_ALERT = 'Loudness threshold exceeded';

const harness = vi.hoisted(() => ({
    saved: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            queryClient: () => ({}),
            user: {
                notification: {
                    getMyPrefs: {
                        query: () => ({
                            data: { loudness_alert: true },
                            isLoading: false,
                        }),
                    },
                    setPref: {
                        mutation: () => ({
                            isPending: false,
                            mutate: (input: unknown) => {
                                harness.saved.push(input);
                            },
                        }),
                    },
                },
            },
        },
    });
});

const { SubscriptionsPanel } =
    await import('~/app/[locale]/(dashboard)/profile/_components/sensor-hub/SubscriptionsPanel');

describe('SubscriptionsPanel row menu', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.saved.length = 0;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<SubscriptionsPanel />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('shows each subscription as text and keeps switches out of the table', () => {
        expect(container.querySelector('[role="switch"]')).toBeNull();
        const loudnessRow = [
            ...container.querySelectorAll(':scope tbody tr'),
        ].find((row) => row.textContent.includes(LOUDNESS_ALERT));
        expect(loudnessRow?.textContent).toContain('On');
    });

    it('reads in Dutch on the Dutch site', () => {
        act(() => {
            root.render(
                withPageMessages(
                    Locale.Dutch,
                    ['profile', 'sensorHub'],
                    <SubscriptionsPanel />,
                ),
            );
        });
        expect(container.textContent).toContain('Gebeurtenis');
        expect(container.textContent).toContain('Geluidsdrempel overschreden');
        expect(container.textContent).not.toContain(LOUDNESS_ALERT);
    });

    it('subscribes to an event from its row menu', () => {
        openRowActions('New device registered');
        expect(rowActionLabels()).toEqual(['Subscribe']);
        clickRowAction('Subscribe');
        expect(harness.saved).toEqual([
            { enabled: true, eventType: 'device_created' },
        ]);
    });

    it('unsubscribes from an event that already emails', () => {
        chooseRowAction(LOUDNESS_ALERT, 'Unsubscribe');
        expect(harness.saved).toEqual([
            { enabled: false, eventType: 'loudness_alert' },
        ]);
    });
});

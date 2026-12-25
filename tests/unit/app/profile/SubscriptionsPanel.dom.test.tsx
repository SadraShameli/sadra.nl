import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';

import { withPageMessages } from '../../../stubs/withMessages';

const LOUDNESS_ALERT = 'Louder than the limit';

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

describe('SubscriptionsPanel', () => {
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

    function switchOf(event: string): HTMLButtonElement {
        const match = container.querySelector<HTMLButtonElement>(
            `[role="switch"][aria-label="${CSS.escape(`Email for “${event}”`)}"]`,
        );
        if (match === null) throw new Error(`no switch for ${event}`);
        return match;
    }

    it('shows in the row whether an event sends email', () => {
        expect(switchOf(LOUDNESS_ALERT).getAttribute('aria-checked')).toBe(
            'true',
        );
        expect(switchOf('New device').getAttribute('aria-checked')).toBe(
            'false',
        );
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
        expect(container.textContent).toContain('Harder dan de geluidsgrens');
        expect(container.textContent).not.toContain(LOUDNESS_ALERT);
    });

    it('switches the email of an event on and off with one click', () => {
        act(() => switchOf('New device').click());
        act(() => switchOf(LOUDNESS_ALERT).click());
        expect(harness.saved).toEqual([
            { enabled: true, eventType: 'device_created' },
            { enabled: false, eventType: 'loudness_alert' },
        ]);
    });
});

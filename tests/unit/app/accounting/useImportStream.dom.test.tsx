import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    type StreamHandle,
    useImportStream,
} from '~/app/[locale]/(dashboard)/profile/accounting/_components/useImportStream';
import { asSseResponse } from '~/lib/accounting/sse';
import { errorText } from '~/lib/i18n/ErrorText';

interface StageEvent {
    kind: 'stage';
}

const latest: { handle: null | StreamHandle<StageEvent> } = { handle: null };

function currentHandle(): StreamHandle<StageEvent> {
    if (latest.handle === null) throw new TypeError('hook not mounted');
    return latest.handle;
}

function Probe({ connectionLost }: { readonly connectionLost?: string }) {
    latest.handle = useImportStream<StageEvent>(connectionLost);
    return null;
}

async function* rejectedRun(): AsyncIterable<StageEvent> {
    await Promise.resolve();
    yield { kind: 'stage' };
    throw new Error('Rejected credentials');
}

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    latest.handle = null;
    document.body.replaceChildren();
});

describe('useImportStream', () => {
    it('surfaces a named server error instead of treating it as an event', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            asSseResponse(rejectedRun()),
        );
        const container = document.createElement('div');
        document.body.append(container);
        const root = createRoot(container);
        await act(async () => {
            root.render(<Probe />);
            await Promise.resolve();
        });

        await act(async () => {
            await currentHandle().start({ url: '/api/accounting/run' });
        });

        const handle = currentHandle();
        expect(handle.error).toBe(
            'Something unexpected went wrong. Reload the page and try again.',
        );
        expect(handle.events).toEqual([{ kind: 'stage' }]);
        await act(async () => {
            root.unmount();
            await Promise.resolve();
        });
    });

    it.each([
        [
            'reading',
            undefined,
            'No connection. Check your internet and try again.',
        ],
        [
            'posting',
            errorText('accounting.postingConnectionLost'),
            'The connection was lost, so some bookings may already be posted. Check your internet and reload this page before you post again.',
        ],
    ])(
        'says in plain words that the connection is gone while %s',
        async (_name, connectionLost, shown) => {
            vi.spyOn(globalThis, 'fetch').mockRejectedValue(
                new TypeError('Failed to fetch'),
            );
            const root = createRoot(document.createElement('div'));
            await act(async () => {
                root.render(<Probe connectionLost={connectionLost} />);
                await Promise.resolve();
            });
            await act(async () => {
                await currentHandle().start({ url: '/api/accounting/run' });
            });

            expect(currentHandle().error).toBe(shown);
            await act(async () => {
                root.unmount();
                await Promise.resolve();
            });
        },
    );
});

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    chooseRowAction,
    confirmRowAction,
    rowActionsTriggers,
} from '../../components/rowActionsMenu';

const SIGNED_AT = new Date('2026-10-01T09:00:00Z');

const harness = vi.hoisted(() => ({
    isFailing: false,
    list: vi.fn(),
    revoked: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', () => ({
    useTRPC: () => ({
        user: {
            sessions: {
                list: {
                    queryOptions: (_input: unknown, options: object) => ({
                        ...options,
                        queryFn: harness.list,
                        queryKey: ['sessions'],
                    }),
                },
                revoke: {
                    mutationOptions: (options: object) => ({
                        ...options,
                        mutationFn: async (input: unknown) => {
                            if (harness.isFailing) throw new Error('offline');
                            harness.revoked.push(input);
                        },
                    }),
                },
            },
        },
    }),
}));

const { SessionsList } =
    await import('~/app/[locale]/(dashboard)/profile/_components/SessionsList');

function settle(): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
}

describe('SessionsList row menu', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(async () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.isFailing = false;
        harness.revoked.length = 0;
        harness.list.mockResolvedValue([
            {
                current: true,
                device: { isMobile: false, label: 'Unknown device' },
                id: 'session-current',
                ipAddress: '10.0.0.1',
                updatedAt: SIGNED_AT,
            },
            {
                current: false,
                device: { isMobile: false, label: 'Unknown device' },
                id: 'session-other',
                ipAddress: '10.0.0.2',
                updatedAt: SIGNED_AT,
            },
        ]);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        await act(async () => {
            root.render(
                <QueryClientProvider client={new QueryClient()}>
                    <SessionsList userId="member" />
                </QueryClientProvider>,
            );
            await settle();
        });
        await act(settle);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('signs out everywhere else only after a question, and keeps the current session', async () => {
        const button = [...container.querySelectorAll('button')].find((node) =>
            node.textContent.includes('Log out everywhere else'),
        );
        await act(async () => {
            button?.click();
            await settle();
        });
        expect(harness.revoked).toEqual([]);
        expect(document.body.textContent).toContain('Log out everywhere else?');
        confirmRowAction('Log out');
        await act(settle);
        expect(harness.revoked).toEqual([
            { currentId: 'session-current', targetId: null },
        ]);
    });

    it('names the other devices when signing out everywhere else fails', async () => {
        harness.isFailing = true;
        const button = [...container.querySelectorAll('button')].find((node) =>
            node.textContent.includes('Log out everywhere else'),
        );
        await act(async () => {
            button?.click();
            await settle();
        });
        confirmRowAction('Log out');
        await act(settle);
        await act(settle);
        expect(toast.error).toHaveBeenLastCalledWith(
            'Could not log out the other devices. Try again.',
        );
    });

    it('gives the current session no menu', () => {
        expect(rowActionsTriggers('Unknown device, 10.0.0.1')).toEqual([]);
        expect(rowActionsTriggers('Unknown device, 10.0.0.2')).toHaveLength(1);
    });

    it('revokes another session only after the revoke is confirmed', async () => {
        chooseRowAction('Unknown device, 10.0.0.2', 'Log out');
        expect(harness.revoked).toEqual([]);
        confirmRowAction('Log out');
        await act(settle);
        expect(harness.revoked).toEqual([
            { currentId: 'session-current', targetId: 'session-other' },
        ]);
    });
});

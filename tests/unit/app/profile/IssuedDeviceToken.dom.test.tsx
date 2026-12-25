import {
    MutationCache,
    QueryClient,
    QueryClientProvider,
} from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { DevicesPanel } from '~/app/[locale]/(dashboard)/profile/_components/sensor-hub/DevicesPanel';

import { isDialogOpen } from '../../components/formDialog';
import { chooseRowAction } from '../../components/rowActionsMenu';

const TOKEN = 'shdev_only-shown-once';

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', () => {
    const list = (key: string, data: unknown) => ({
        pathFilter: () => ({ queryKey: [key] }),
        queryOptions: () => ({
            initialData: data,
            queryFn: () => Promise.resolve(data),
            queryKey: [key],
        }),
    });
    const mutation = (result: unknown) => ({
        mutationOptions: (options: object = {}) => ({
            ...options,
            mutationFn: () => Promise.resolve(result),
        }),
    });
    const device = {
        created_at: new Date('2026-09-01T00:00:00Z'),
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
    };
    return {
        useTRPC: () => ({
            device: {
                create: mutation({}),
                delete: mutation({}),
                issueToken: mutation({ token: 'shdev_only-shown-once' }),
                listAdmin: list('devices', [device]),
                revokeToken: mutation({}),
                update: mutation({}),
            },
            location: {
                listAdmin: list('locations', [{ id: 7, name: 'Home' }]),
            },
        }),
    };
});

const mounted: { root: null | Root } = { root: null };

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});

afterEach(() => {
    act(() => mounted.root?.unmount());
    document.body.replaceChildren();
    vi.unstubAllGlobals();
});

async function settle(): Promise<void> {
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
    });
}

it('keeps no copy of an issued token once its dialog is closed', async () => {
    const mutations = new MutationCache();
    const client = new QueryClient({
        defaultOptions: { queries: { staleTime: Infinity } },
        mutationCache: mutations,
    });
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    mounted.root = root;
    act(() =>
        root.render(
            <QueryClientProvider client={client}>
                <DevicesPanel />
            </QueryClientProvider>,
        ),
    );
    chooseRowAction('Garage board', 'Create token');
    await settle();
    expect(document.body.textContent).toContain(TOKEN);
    const close = [
        ...document.querySelectorAll<HTMLButtonElement>(
            ':scope [role="dialog"] button',
        ),
    ].at(-1);
    act(() => close?.click());
    await settle();
    expect(isDialogOpen()).toBe(false);
    expect(
        JSON.stringify(mutations.getAll().map(({ state }) => state)),
    ).not.toContain(TOKEN);
});

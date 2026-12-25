import {
    MutationCache,
    QueryClient,
    QueryClientProvider,
} from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NewCredentialDialog } from '~/app/[locale]/(dashboard)/profile/accounting/_components/NewCredentialDialog';
import {
    CredentialKind,
    CredentialRegistry,
} from '~/lib/accounting/credentials/index';

import {
    cancelDialog,
    dialogField,
    dialogTitled,
    isDialogOpen,
    submitDialog,
    typeInto,
} from '../../components/formDialog';
import { confirmRowAction } from '../../components/rowActionsMenu';

const backend = vi.hoisted(() => ({
    create: vi.fn<(input: unknown) => Promise<unknown>>(),
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock(
    '~/app/[locale]/(dashboard)/profile/accounting/_components/useRefreshCredentials',
    () => ({
        useRefreshCredentials: () => () => Promise.resolve(),
    }),
);
vi.mock('~/trpc/react', () => {
    const mutation = (mutationFn: (input: unknown) => Promise<unknown>) => ({
        mutationOptions: (options: object = {}) => ({ ...options, mutationFn }),
    });
    const idle = mutation(() => Promise.resolve({ options: [] }));
    return {
        useTRPC: () => ({
            accounting: {
                credentials: { create: mutation(backend.create) },
                fieldOptions: { load: idle, loadForCredential: idle },
            },
        }),
    };
});

const TOKEN = 'wise-token-that-must-not-stay';

function openDialog() {
    const trigger = [...document.querySelectorAll('button')].find((button) =>
        button.textContent.includes('Add connection'),
    );
    act(() => trigger?.click());
    dialogTitled('Add connection');
}

async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('the new credential dialog', () => {
    let mutations: MutationCache;
    let root: Root;

    function rememberedText(): string {
        return JSON.stringify(
            mutations.getAll().map((mutation) => mutation.state),
        );
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        backend.create.mockReset();
        const wise = CredentialRegistry.instance.get(CredentialKind.Wise);
        if (wise === undefined) throw new Error('Wise is not registered');
        vi.spyOn(CredentialRegistry.instance, 'list').mockReturnValue([wise]);
        mutations = new MutationCache();
        const client = new QueryClient({ mutationCache: mutations });
        const container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() =>
            root.render(
                <QueryClientProvider client={client}>
                    <NewCredentialDialog />
                </QueryClientProvider>,
            ),
        );
        openDialog();
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('says at the field that a Wise profile is needed and sends nothing', async () => {
        typeInto(dialogField('Name'), 'Main');
        typeInto(dialogField('Key (API token)'), TOKEN);
        await submitDialog('Add connection', settle);
        expect(backend.create).not.toHaveBeenCalled();
        const alerts = [...document.querySelectorAll('[role="alert"]')].map(
            (alert) => alert.textContent,
        );
        expect(alerts).toEqual(['Choose a profile.']);
    });

    it('forgets the token when it is cancelled', () => {
        typeInto(dialogField('Name'), 'Main');
        typeInto(dialogField('Key (API token)'), TOKEN);
        cancelDialog();
        confirmRowAction('Discard');
        expect(isDialogOpen()).toBe(false);
        openDialog();
        expect(dialogField('Key (API token)').value).toBe('');
        expect(dialogField('Name').value).toBe('');
    });

    it('leaves no copy of the token behind after a refused save', async () => {
        const [wise] = CredentialRegistry.instance.list();
        if (wise === undefined) throw new Error('Wise is not registered');
        vi.spyOn(wise.metaSchema, 'safeParse').mockReturnValue({
            data: {},
            success: true,
        });
        backend.create.mockRejectedValue(new Error('Could not save'));
        typeInto(dialogField('Name'), 'Main');
        typeInto(dialogField('Key (API token)'), TOKEN);
        await submitDialog('Add connection', settle);
        expect(backend.create).toHaveBeenCalledOnce();
        expect(document.body.textContent).toContain('Could not save');
        cancelDialog();
        confirmRowAction('Discard');
        await act(settle);
        expect(rememberedText()).not.toContain(TOKEN);
    });
});

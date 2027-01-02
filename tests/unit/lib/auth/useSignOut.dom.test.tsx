import { QueryClient } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lazyPartsLoaded } from '~tests/stubs/lazyParts';
import { stubLocationAssign } from '~tests/unit/app/stubLocationAssign';

import {
    NavigationBlockerProvider,
    useBlockNavigationWhile,
} from '~/components/NavigationBlocker';
import { pageLeave } from '~/components/pageLeave';
import { useSignOut } from '~/lib/auth/useSignOut';
import { routes } from '~/lib/site/routes';
import { currentQueryClient } from '~/trpc/currentQueryClient';

interface Mounted {
    readonly container: HTMLDivElement;
    readonly root: Root;
}

const auth = vi.hoisted(() => ({
    signOut: vi.fn<
        () => Promise<{
            data?: { success: boolean };
            error?: { message: string };
        }>
    >(() => Promise.resolve({ data: { success: true } })),
}));

vi.mock('~/lib/auth/client', () => ({
    authClient: { signOut: auth.signOut },
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const SCENARIO_LIST_KEY = [
    ['propAccounts', 'scenario', 'list'],
    { type: 'query' },
] as const;
const ACCOUNT_LIST_KEY = [
    ['propAccounts', 'account', 'list'],
    { input: { includeArchived: false }, type: 'query' },
] as const;

const mounted: Mounted[] = [];

async function answerLeaveDialog(label: string): Promise<void> {
    const dialog = document.querySelector('[role="alertdialog"]');
    const button = [...(dialog?.querySelectorAll('button') ?? [])].find(
        (candidate) => candidate.textContent === label,
    );
    if (button === undefined) throw new TypeError(`no ${label} button`);
    await act(async () => {
        button.click();
        await settle();
    });
}

function cachedQueryCount(client: QueryClient): number {
    return client.getQueryCache().getAll().length;
}

async function clickSignOut(): Promise<void> {
    const button = [...document.querySelectorAll('button')].find((node) =>
        /log out/i.test(node.textContent),
    );
    if (button === undefined) throw new TypeError('no log out button');
    await act(async () => {
        button.click();
        await settle();
    });
}

function Editor({ isUnsaved }: { readonly isUnsaved: boolean }) {
    useBlockNavigationWhile(isUnsaved);
    return null;
}

function isUnloadPrevented(): boolean {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
}

async function renderWith(
    client: QueryClient,
    isUnsaved = false,
): Promise<void> {
    currentQueryClient.current = client;
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    mounted.push({ container, root });
    await act(async () => {
        root.render(
            <NavigationBlockerProvider>
                <SignOutButton />
                <Editor isUnsaved={isUnsaved} />
            </NavigationBlockerProvider>,
        );
        await settle();
    });
    await lazyPartsLoaded();
}

function seededClient(): QueryClient {
    const client = new QueryClient();
    client.setQueryData(SCENARIO_LIST_KEY, [
        { id: 'scenario-1', name: 'Private scenario', query: 'firm=apex' },
    ]);
    client.setQueryData(ACCOUNT_LIST_KEY, [{ id: 'account-1', label: 'Eval' }]);
    return client;
}

async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
}

function SignOutButton() {
    const { label, signOut } = useSignOut();
    return (
        <button onClick={signOut} type="button">
            {label}
        </button>
    );
}

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.clearAllMocks();
});

afterEach(async () => {
    for (const { container, root } of mounted.splice(0)) {
        await act(async () => {
            root.unmount();
            await settle();
        });
        container.remove();
    }
    pageLeave.set(false);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('useSignOut', () => {
    it('asks before it throws unsaved changes away', async () => {
        const assign = stubLocationAssign();
        await renderWith(seededClient(), true);
        await clickSignOut();
        expect(auth.signOut).not.toHaveBeenCalled();
        expect(pageLeave.get()).toBe(false);
        await answerLeaveDialog('Keep editing');
        expect(auth.signOut).not.toHaveBeenCalled();
        expect(isUnloadPrevented()).toBe(true);

        await clickSignOut();
        assign.mockImplementationOnce(() => {
            expect(isUnloadPrevented()).toBe(false);
        });
        await answerLeaveDialog('Discard');
        expect(auth.signOut).toHaveBeenCalledOnce();
        expect(assign).toHaveBeenCalledExactlyOnceWith(routes.home);
    });

    it('guards the unsaved changes again when signing out fails', async () => {
        const assign = stubLocationAssign();
        auth.signOut.mockResolvedValueOnce({
            error: { message: 'Unavailable' },
        });
        await renderWith(seededClient(), true);
        await clickSignOut();
        await answerLeaveDialog('Discard');
        expect(assign).not.toHaveBeenCalled();
        expect(isUnloadPrevented()).toBe(true);
    });

    it.each([
        ['removes the stored figures of prop accounts', true, null],
        ['keeps them when signing out fails', false, '[]'],
    ])('%s', async (_name, success, expected) => {
        stubLocationAssign();
        localStorage.setItem('propAccounts.lastFigures.v1', '[]');
        auth.signOut.mockResolvedValueOnce({ data: { success } });
        await renderWith(seededClient());
        await clickSignOut();
        expect(localStorage.getItem('propAccounts.lastFigures.v1')).toBe(
            expected,
        );
        localStorage.clear();
    });

    it.each([
        ['forgets the last calculator input', true, null],
        ['keeps it when signing out fails', false, 'firm=apex'],
    ])('%s', async (_name, success, expected) => {
        stubLocationAssign();
        localStorage.setItem('propCalc.lastToolQuery.v1', 'firm=apex');
        auth.signOut.mockResolvedValueOnce({ data: { success } });
        await renderWith(seededClient());
        await clickSignOut();
        expect(localStorage.getItem('propCalc.lastToolQuery.v1')).toBe(
            expected,
        );
        localStorage.clear();
    });

    it.each([
        ['fades the page until the next one is here', true],
        ['takes the fade back when signing out fails', false],
    ])('%s', async (_name, success) => {
        stubLocationAssign();
        const fadedWhileAsking: boolean[] = [];
        auth.signOut.mockImplementationOnce(() => {
            fadedWhileAsking.push(pageLeave.get());
            return Promise.resolve({ data: { success } });
        });
        await renderWith(seededClient());
        await clickSignOut();
        expect(fadedWhileAsking).toEqual([true]);
        expect(pageLeave.get()).toBe(success);
    });

    it('does not pretend a rejected sign out succeeded', async () => {
        const client = seededClient();
        const assign = stubLocationAssign();
        auth.signOut.mockResolvedValueOnce({
            error: { message: 'Unavailable' },
        });
        await renderWith(client);
        await clickSignOut();
        expect(assign).not.toHaveBeenCalled();
        expect(cachedQueryCount(client)).toBe(2);
    });

    it("drops the signed-in user's cached queries once the session ends", async () => {
        const client = seededClient();
        const cachedAtSignOut: number[] = [];
        auth.signOut.mockImplementationOnce(() => {
            cachedAtSignOut.push(cachedQueryCount(client));
            return Promise.resolve({ data: { success: true } });
        });
        const cachedAtNavigation: number[] = [];
        const assign = stubLocationAssign(() => {
            cachedAtNavigation.push(cachedQueryCount(client));
        });
        await renderWith(client);
        expect(cachedQueryCount(client)).toBe(2);

        await clickSignOut();

        expect(auth.signOut).toHaveBeenCalledTimes(1);
        expect(cachedAtSignOut).toEqual([2]);
        expect(client.getQueryData(SCENARIO_LIST_KEY)).toBeUndefined();
        expect(client.getQueryData(ACCOUNT_LIST_KEY)).toBeUndefined();
        expect(cachedQueryCount(client)).toBe(0);
        expect(assign).toHaveBeenCalledTimes(1);
        expect(assign).toHaveBeenCalledWith(routes.home);
        expect(cachedAtNavigation).toEqual([0]);
    });
});

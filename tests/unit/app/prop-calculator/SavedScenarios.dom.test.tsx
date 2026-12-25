import { act, useSyncExternalStore } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import SavedScenarios from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SavedScenarios';
import {
    encodeState,
    type EncodeStateOptions,
    ObjectiveUrlMode,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/urlState';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import { OBJECTIVE_URL_PARAMETER } from '~/lib/schemas/url';

import {
    chooseRowAction,
    confirmRowAction,
    openRowActions,
    rowActionItem,
    rowActionLabels,
} from '../../components/rowActionsMenu';

interface FakeSession {
    data: null | { user: { id: string } };
    error: Error | null;
    isPending: boolean;
    isRefetching: boolean;
    refetch: () => Promise<void>;
}

const harness = vi.hoisted(() => {
    const listeners = new Set<() => void>();
    const refetch = vi.fn(() => Promise.resolve());
    const store = {
        session: {
            data: null,
            error: null,
            isPending: false,
            isRefetching: false,
            refetch,
        } as FakeSession,
    };
    return {
        refetch,
        setSession(next: Partial<FakeSession>) {
            store.session = { ...store.session, ...next };
            for (const listener of listeners) listener();
        },
        store,
        subscribe: (listener: () => void) => {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
    };
});

const scenarioApi = vi.hoisted(() => ({
    importMany: vi.fn((scenarios: { name: string; query: string }[]) =>
        Promise.resolve({ imported: scenarios, skippedNames: [] }),
    ),
    listError: null as null | { message: string },
    listRows: [] as {
        id: string;
        name: string;
        query: string;
        updatedAt: Date;
        userId: string;
    }[],
    remove: vi.fn(() => Promise.resolve({ ok: true })),
    removeAll: vi.fn(() => Promise.resolve({ removed: 0 })),
    save: vi.fn(() => Promise.resolve()),
    utilities: {
        propAccounts: {
            scenario: {
                list: {
                    fetch: vi.fn(() => Promise.resolve([])),
                    invalidate: vi.fn(() => Promise.resolve()),
                },
            },
        },
    },
}));

vi.mock('~/lib/auth/client', () => ({
    useSession: () =>
        useSyncExternalStore(harness.subscribe, () => harness.store.session),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                scenario: {
                    importMany: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: scenarioApi.importMany,
                        }),
                    },
                    list: {
                        query: () => ({
                            data: scenarioApi.listRows,
                            error: scenarioApi.listError,
                            isError: scenarioApi.listError !== null,
                        }),
                    },
                    remove: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: scenarioApi.remove,
                        }),
                    },
                    removeAll: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: scenarioApi.removeAll,
                        }),
                    },
                    save: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: scenarioApi.save,
                        }),
                    },
                },
            },
            queryClient: () => scenarioApi.utilities,
        },
    });
});

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const LOADING_TEXT = 'Loading saved scenarios';
const LOCAL_HEADING = 'Saved';
const ACCOUNT_HEADING = 'Saved to your account';

function buttonNamed(
    text: string,
    scope: ParentNode = document.body,
): HTMLButtonElement {
    const button = [...scope.querySelectorAll('button')].find(
        (candidate) => candidate.textContent === text,
    );
    if (button === undefined) throw new Error(`no ${text} button`);
    return button;
}

function dialogOf(): HTMLElement {
    const dialog = document.body.querySelector<HTMLElement>(
        '[role="alertdialog"]',
    );
    if (dialog === null) throw new Error('no confirmation dialog');
    return dialog;
}

async function flush() {
    await act(async () => {
        await Promise.resolve();
    });
}

function nameInput(): HTMLInputElement {
    const input = document.body.querySelector<HTMLInputElement>(
        'input[placeholder="Name"]',
    );
    if (input === null) throw new Error('no name input');
    return input;
}

function panelText(): string {
    return document.body.textContent;
}

async function saveNamed(name: string) {
    typeName(name);
    const save = [...document.body.querySelectorAll('button')].find(
        (button) => button.textContent === 'Save',
    );
    if (save === undefined) throw new Error('no Save button');
    await act(async () => {
        save.click();
        await Promise.resolve();
    });
    await flush();
}

function sectionHeadings(): string[] {
    return [...document.body.querySelectorAll('h3')]
        .map((span) => span.textContent)
        .filter((text) => text === LOCAL_HEADING || text === ACCOUNT_HEADING);
}

async function setSession(next: Partial<FakeSession>) {
    act(() => {
        harness.setSession(next);
    });
    await flush();
}

function typeName(text: string) {
    const input = nameInput();
    act(() => {
        Reflect.set(HTMLInputElement.prototype, 'value', text, input);
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

describe('SavedScenarios session stores', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        window.localStorage.clear();
        harness.refetch.mockClear();
        scenarioApi.importMany.mockClear();
        scenarioApi.remove.mockClear();
        scenarioApi.removeAll.mockClear();
        scenarioApi.save.mockClear();
        scenarioApi.listError = null;
        scenarioApi.listRows = [];
        harness.store.session = {
            data: null,
            error: null,
            isPending: false,
            isRefetching: false,
            refetch: harness.refetch,
        };
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    async function openPanel(encodeOptions: EncodeStateOptions = {}) {
        act(() => {
            root.render(
                <SavedScenarios
                    onLoad={vi.fn()}
                    query={encodeState(
                        defaultCalculatorState(),
                        encodeOptions,
                    ).toString()}
                />,
            );
        });
        const trigger = [...container.querySelectorAll('button')].find(
            (button) => button.textContent.includes('Saved scenarios'),
        );
        if (trigger === undefined) throw new Error('no saved scenarios button');
        act(() => {
            trigger.click();
        });
        await flush();
        await flush();
    }

    it('shows the browser panel to an anonymous visitor', async () => {
        await openPanel();
        expect(sectionHeadings()).toEqual([LOCAL_HEADING]);
        expect(panelText()).toContain('No saved scenarios yet');
        expect(
            document.body.querySelector('[data-slot="empty"]')?.textContent,
        ).toBe('No saved scenarios yet');
    });

    it('keeps the browser panel and its typed name through an anonymous session refetch', async () => {
        await openPanel();
        typeName('Morning plan');

        await setSession({ isPending: true, isRefetching: true });
        expect(panelText()).not.toContain(LOADING_TEXT);
        expect(sectionHeadings()).toEqual([LOCAL_HEADING]);
        expect(nameInput().value).toBe('Morning plan');

        await setSession({ isPending: false, isRefetching: false });
        expect(sectionHeadings()).toEqual([LOCAL_HEADING]);
        expect(nameInput().value).toBe('Morning plan');
    });

    it('keeps the browser panel and its typed name when an anonymous session refetch fails', async () => {
        await openPanel();
        typeName('Morning plan');

        await setSession({ isPending: true, isRefetching: true });
        await setSession({
            error: new Error('offline'),
            isPending: false,
            isRefetching: false,
        });
        expect(panelText()).not.toContain(
            'Could not check whether you are logged in, so saved scenarios are unavailable.',
        );
        expect(sectionHeadings()).toEqual([LOCAL_HEADING]);
        expect(nameInput().value).toBe('Morning plan');

        await setSession({ error: null });
        expect(sectionHeadings()).toEqual([LOCAL_HEADING]);
        expect(nameInput().value).toBe('Morning plan');
    });

    it('switches to the account panel when a failed anonymous refetch later finds a signed-in user', async () => {
        await openPanel();
        await setSession({ error: new Error('offline') });
        await setSession({
            data: { user: { id: 'user-1' } },
            error: null,
        });
        expect(sectionHeadings()).toEqual([ACCOUNT_HEADING]);
    });

    it('shows the session error when a signed-in refetch fails and drops the user', async () => {
        harness.store.session = {
            ...harness.store.session,
            data: { user: { id: 'user-1' } },
        };
        await openPanel();
        await setSession({ data: null, error: new Error('offline') });
        expect(panelText()).toContain(
            'Could not check whether you are logged in, so saved scenarios are unavailable.',
        );
        expect(sectionHeadings()).toEqual([]);
    });

    it('switches to the account panel when the refetch finds a signed-in user', async () => {
        await openPanel();
        await setSession({ isPending: true, isRefetching: true });
        await setSession({
            data: { user: { id: 'user-1' } },
            isPending: false,
            isRefetching: false,
        });
        expect(sectionHeadings()).toEqual([ACCOUNT_HEADING]);
    });

    it('shows the loading state before the first session check settles', async () => {
        harness.store.session = {
            ...harness.store.session,
            isPending: true,
            isRefetching: true,
        };
        await openPanel();
        expect(panelText()).toContain(LOADING_TEXT);
        expect(panelText()).not.toContain('...');
        expect(
            document.body.querySelector(
                ':scope [aria-busy="true"] [data-slot="skeleton"]',
            ),
        ).not.toBeNull();
        expect(sectionHeadings()).toEqual([]);
    });

    it('shows the loading state again when a failed session check is retried', async () => {
        harness.store.session = {
            ...harness.store.session,
            error: new Error('offline'),
        };
        await openPanel();
        expect(panelText()).toContain(
            'Could not check whether you are logged in, so saved scenarios are unavailable.',
        );
        const retry = [...document.body.querySelectorAll('button')].find(
            (button) => button.textContent === 'Try again',
        );
        if (retry === undefined) throw new Error('no retry button');
        act(() => {
            retry.click();
        });
        expect(harness.refetch).toHaveBeenCalledTimes(1);
        await setSession({ error: null, isPending: true, isRefetching: true });
        expect(panelText()).toContain(LOADING_TEXT);
    });

    it('shows the account panel to a signed-in user', async () => {
        harness.store.session = {
            ...harness.store.session,
            data: { user: { id: 'user-1' } },
        };
        await openPanel();
        expect(sectionHeadings()).toEqual([ACCOUNT_HEADING]);
    });

    it('imports the browser scenarios of a signed-in user in one importMany call, never one save per scenario', async () => {
        window.localStorage.setItem(
            'propCalc.scenarios.v1',
            JSON.stringify([
                { name: 'Apex', params: 'firm=apex', savedAt: 2 },
                { name: 'Topstep', params: 'firm=topstep', savedAt: 1 },
            ]),
        );
        harness.store.session = {
            ...harness.store.session,
            data: { user: { id: 'user-1' } },
        };
        await openPanel();
        await flush();
        expect(scenarioApi.importMany.mock.calls).toEqual([
            [
                [
                    { name: 'Apex', query: 'firm=apex' },
                    { name: 'Topstep', query: 'firm=topstep' },
                ],
            ],
        ]);
        expect(scenarioApi.save).not.toHaveBeenCalled();
    });

    it('keeps the loaded scenarios when a refresh fails', async () => {
        scenarioApi.listError = { message: 'scenarios down' };
        scenarioApi.listRows = [
            {
                id: 'scenario-1',
                name: 'Apex',
                query: 'firm=apex',
                updatedAt: new Date('2026-09-20T00:00:00Z'),
                userId: 'user-1',
            },
        ];
        harness.store.session = {
            ...harness.store.session,
            data: { user: { id: 'user-1' } },
        };
        await openPanel();
        expect(buttonNamed('Apex')).toBeDefined();
        expect(document.body.textContent).toContain(
            'Could not refresh saved scenarios: scenarios down',
        );
        expect(buttonNamed('Try again')).toBeDefined();
    });

    it('clears every account scenario with one removeAll call, never one remove per scenario', async () => {
        scenarioApi.listRows = [
            {
                id: 'scenario-1',
                name: 'Apex',
                query: 'firm=apex',
                updatedAt: new Date('2026-09-20T00:00:00Z'),
                userId: 'user-1',
            },
            {
                id: 'scenario-2',
                name: 'Topstep',
                query: 'firm=topstep',
                updatedAt: new Date('2026-09-21T00:00:00Z'),
                userId: 'user-1',
            },
        ];
        harness.store.session = {
            ...harness.store.session,
            data: { user: { id: 'user-1' } },
        };
        await openPanel();
        act(() => {
            buttonNamed('Delete all scenarios').click();
        });
        await flush();
        expect(scenarioApi.removeAll).not.toHaveBeenCalled();
        const dialog = document.body.querySelector('[role="alertdialog"]');
        expect(dialog?.textContent).toContain(
            'Every scenario in your account is deleted for good',
        );
        expect(dialog?.textContent).toContain('another device');
        act(() => {
            buttonNamed('Delete all scenarios', dialogOf()).click();
        });
        await flush();
        expect(scenarioApi.removeAll).toHaveBeenCalledTimes(1);
        expect(scenarioApi.remove).not.toHaveBeenCalled();
    });

    it('keeps every account scenario when Clear all is cancelled', async () => {
        scenarioApi.listRows = [
            {
                id: 'scenario-1',
                name: 'Apex',
                query: 'firm=apex',
                updatedAt: new Date('2026-09-20T00:00:00Z'),
                userId: 'user-1',
            },
        ];
        harness.store.session = {
            ...harness.store.session,
            data: { user: { id: 'user-1' } },
        };
        await openPanel();
        act(() => {
            buttonNamed('Delete all scenarios').click();
        });
        await flush();
        act(() => {
            buttonNamed('Cancel', dialogOf()).click();
        });
        await flush();
        expect(document.body.querySelector('[role="alertdialog"]')).toBeNull();
        expect(scenarioApi.removeAll).not.toHaveBeenCalled();
        expect(scenarioApi.remove).not.toHaveBeenCalled();
    });

    it('deletes an account scenario from its row menu only after the delete is confirmed', async () => {
        scenarioApi.listRows = [
            {
                id: 'scenario-1',
                name: 'Apex',
                query: 'firm=apex',
                updatedAt: new Date('2026-09-20T00:00:00Z'),
                userId: 'user-1',
            },
        ];
        harness.store.session = {
            ...harness.store.session,
            data: { user: { id: 'user-1' } },
        };
        await openPanel();
        openRowActions('Apex');
        expect(rowActionLabels()).toEqual([
            'Replace with the current inputs',
            'Delete',
        ]);
        act(() => {
            rowActionItem('Delete').click();
        });
        expect(scenarioApi.remove).not.toHaveBeenCalled();
        expect(dialogOf().textContent).toContain('Delete “Apex”?');
        confirmRowAction('Delete');
        await flush();
        expect(scenarioApi.remove).toHaveBeenCalledExactlyOnceWith({
            id: 'scenario-1',
        });
    });

    it('replaces an account scenario with the current config only after confirming', async () => {
        scenarioApi.listRows = [
            {
                id: 'scenario-1',
                name: 'Apex',
                query: 'firm=apex',
                updatedAt: new Date('2026-09-20T00:00:00Z'),
                userId: 'user-1',
            },
        ];
        harness.store.session = {
            ...harness.store.session,
            data: { user: { id: 'user-1' } },
        };
        await openPanel();
        chooseRowAction('Apex', 'Replace with the current inputs');
        expect(scenarioApi.save).not.toHaveBeenCalled();
        confirmRowAction('Replace');
        await flush();
        expect(scenarioApi.save).toHaveBeenCalledTimes(1);
        const [saved] = scenarioApi.save.mock.calls[0] as unknown as [
            { name: string },
        ];
        expect(saved.name).toBe('Apex');
    });

    it('deletes a browser scenario from its row menu after confirming', async () => {
        await openPanel();
        await saveNamed('Local one');
        chooseRowAction('Local one', 'Delete');
        expect(window.localStorage.getItem('propCalc.scenarios.v1')).toContain(
            'Local one',
        );
        confirmRowAction('Delete');
        await flush();
        expect(
            window.localStorage.getItem('propCalc.scenarios.v1'),
        ).not.toContain('Local one');
        expect(panelText()).toContain('No saved scenarios yet');
        expect(
            document.body.querySelector('[data-slot="empty"]')?.textContent,
        ).toBe('No saved scenarios yet');
    });

    it('saves a deliberately chosen MonthlyNet in the browser store, so loading it later keeps the choice (PT-63d, F-V15)', async () => {
        await openPanel({ objectiveUrl: ObjectiveUrlMode.Explicit });
        await saveNamed('Chosen');
        const stored = JSON.parse(
            window.localStorage.getItem('propCalc.scenarios.v1') ?? '[]',
        ) as { name: string; params: string }[];
        expect(
            new URLSearchParams(stored[0]?.params).get(OBJECTIVE_URL_PARAMETER),
        ).toBe(SizingObjective.MonthlyNet);
    });

    it('saves no objective in the browser store when nothing was chosen (PT-63d)', async () => {
        await openPanel();
        await saveNamed('Plain');
        const stored = JSON.parse(
            window.localStorage.getItem('propCalc.scenarios.v1') ?? '[]',
        ) as { name: string; params: string }[];
        expect(
            new URLSearchParams(stored[0]?.params).has(OBJECTIVE_URL_PARAMETER),
        ).toBe(false);
    });

    it('saves a deliberately chosen MonthlyNet to the account store (PT-63d, F-V15)', async () => {
        harness.store.session = {
            ...harness.store.session,
            data: { user: { id: 'user-1' } },
        };
        await openPanel({ objectiveUrl: ObjectiveUrlMode.Explicit });
        await saveNamed('Account choice');
        expect(scenarioApi.save).toHaveBeenCalledTimes(1);
        const [saved] = scenarioApi.save.mock.calls[0] as unknown as [
            { query: string },
        ];
        expect(
            new URLSearchParams(saved.query).get(OBJECTIVE_URL_PARAMETER),
        ).toBe(SizingObjective.MonthlyNet);
    });
});

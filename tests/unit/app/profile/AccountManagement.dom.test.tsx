import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DashboardPage } from '~/components/dashboard';
import { ROLE, type Role } from '~/lib/auth/roles';

import {
    dialogButton,
    dialogField,
    submitDialog,
    typeInto,
} from '../../components/formDialog';
import {
    chooseRowAction,
    clickRowAction,
    confirmRowAction,
    openRowActions,
    rowActionLabels,
    rowActionsTriggers,
} from '../../components/rowActionsMenu';

const JOINED = new Date('2026-08-01T00:00:00Z');

const USERS = [
    {
        createdAt: JOINED,
        email: 'root@example.test',
        id: 'user-root',
        name: 'Rooted Owner',
        role: 'root',
    },
    {
        createdAt: JOINED,
        email: 'admin@example.test',
        id: 'user-admin',
        name: 'Ada Admin',
        role: 'admin',
    },
    {
        createdAt: JOINED,
        email: 'user@example.test',
        id: 'user-plain',
        name: 'Ulla User',
        role: 'user',
    },
];

const NEW_USER = {
    email: 'nina@example.test',
    name: 'Nina New',
    password: 'Quartz-Lantern-Harbor-42',
    role: ROLE.USER,
};

interface ListRequest {
    readonly query: { readonly limit: number; readonly offset: number };
}

const harness = vi.hoisted(() => ({
    created: [] as unknown[],
    isListFailing: false,
    listed: [] as number[],
    pendingCreates: [] as ((result: unknown) => void)[],
    removed: [] as unknown[],
    roles: [] as unknown[],
    users: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/lib/auth/client', () => ({
    authClient: {
        admin: {
            createUser: (input: unknown) => {
                harness.created.push(input);
                return new Promise((resolve) => {
                    harness.pendingCreates.push(resolve);
                });
            },
            listUsers: ({ query }: ListRequest) => {
                harness.listed.push(query.offset);
                return Promise.resolve(
                    harness.isListFailing
                        ? { data: null, error: { message: 'down' } }
                        : {
                              data: {
                                  users: harness.users.slice(
                                      query.offset,
                                      query.offset + query.limit,
                                  ),
                              },
                              error: null,
                          },
                );
            },
            removeUser: (input: unknown) => {
                harness.removed.push(input);
                return Promise.resolve({});
            },
            setRole: (input: unknown) => {
                harness.roles.push(input);
                return Promise.resolve({});
            },
        },
    },
}));

const { AccountManagement } =
    await import('~/app/[locale]/(dashboard)/profile/_components/AccountManagement');

function settle(): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
}

describe('AccountManagement row menu', () => {
    let container: HTMLDivElement;
    let queryClient: QueryClient;
    let root: Root;

    async function renderAs(callerRole: Role) {
        await act(async () => {
            root.render(
                <QueryClientProvider client={queryClient}>
                    <DashboardPage description="Everyone" title="Users">
                        <AccountManagement callerRole={callerRole} />
                    </DashboardPage>
                </QueryClientProvider>,
            );
            await settle();
        });
        await act(settle);
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.created.length = 0;
        harness.isListFailing = false;
        harness.listed.length = 0;
        harness.pendingCreates.length = 0;
        harness.removed.length = 0;
        harness.roles.length = 0;
        harness.users = [...USERS];
        queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        });
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('asks before it changes a role from the menu', async () => {
        await renderAs(ROLE.ROOT);
        expect(
            container.querySelector(':scope tbody [role="combobox"]'),
        ).toBeNull();
        expect(rowActionsTriggers('Rooted Owner')).toEqual([]);

        openRowActions('Ada Admin');
        expect(rowActionLabels()).toEqual(['Change role to User', 'Delete']);
        clickRowAction('Change role to User');
        await act(settle);
        expect(harness.roles).toEqual([]);
        expect(
            document.querySelector('[role="alertdialog"]')?.textContent,
        ).toContain('Change the role of “Ada Admin” to User?');
        confirmRowAction('Change role to User');
        await act(settle);
        expect(harness.roles).toEqual([
            { role: ROLE.USER, userId: 'user-admin' },
        ]);

        chooseRowAction('Ulla User', 'Change role to Admin');
        confirmRowAction('Change role to Admin');
        await act(settle);
        expect(harness.roles).toEqual([
            { role: ROLE.USER, userId: 'user-admin' },
            { role: ROLE.ADMIN, userId: 'user-plain' },
        ]);
    });

    it('names a user without a name by the address', async () => {
        harness.users = [{ ...USERS[2], name: '' }];
        await renderAs(ROLE.ROOT);
        expect(
            container.querySelector(':scope tbody :is(th, td)')?.textContent,
        ).toBe('user@example.test');
        chooseRowAction('user@example.test', 'Delete');
        await act(settle);
        expect(
            document.querySelector('[role="alertdialog"]')?.textContent,
        ).toContain('Delete “user@example.test”?');
    });

    it('labels the create button as creating while the new user is saved', async () => {
        await renderAs(ROLE.ROOT);
        const newUser = [...container.querySelectorAll('button')].find(
            (button) => button.textContent.trim() === 'Add user',
        );
        if (newUser === undefined) throw new Error('no New user button');
        act(() => {
            newUser.click();
        });
        typeInto(dialogField('Name'), NEW_USER.name);
        typeInto(dialogField('Email'), NEW_USER.email);
        typeInto(dialogField('Password'), NEW_USER.password);
        await submitDialog('Add user', () =>
            vi.waitFor(() => {
                expect(harness.created).toHaveLength(1);
            }),
        );
        expect(harness.created).toEqual([NEW_USER]);
        expect(dialogButton('Adding…').disabled).toBe(true);
    });

    it('puts New user in the page header for root only', async () => {
        await renderAs(ROLE.ROOT);
        expect(container.querySelector('header')?.textContent).toContain(
            'Add user',
        );
        await renderAs(ROLE.ADMIN);
        expect(container.textContent).not.toContain('Add user');
        expect(container.querySelectorAll('h1, h2')).toHaveLength(1);
    });

    it('says when users could not be loaded and loads them on retry', async () => {
        harness.isListFailing = true;
        await renderAs(ROLE.ROOT);
        expect(
            container.querySelector('[role="alert"]')?.textContent,
        ).toContain('Could not load users.');
        expect(container.textContent).not.toContain('No users yet');
        harness.isListFailing = false;
        const retry = [...container.querySelectorAll('button')].find(
            (button) => button.textContent.trim() === 'Try again',
        );
        await act(async () => {
            retry?.click();
            await settle();
        });
        await act(settle);
        expect(container.querySelector('[role="alert"]')).toBeNull();
        expect(container.textContent).toContain('Ada Admin');
    });

    it('keeps the loaded users when a refresh fails', async () => {
        await renderAs(ROLE.ROOT);
        harness.isListFailing = true;
        chooseRowAction('Ulla User', 'Change role to Admin');
        confirmRowAction('Change role to Admin');
        await act(settle);
        await act(settle);
        expect(
            container.querySelector('[role="alert"]')?.textContent,
        ).toContain('Could not refresh users.');
        expect(container.textContent).toContain('Ada Admin');
    });

    it('loads every user when there are more than one request returns', async () => {
        harness.users = Array.from({ length: 401 }, (_, index) => ({
            createdAt: JOINED,
            email: `member-${index}@example.test`,
            id: `member-${index}`,
            name: `Member ${index}`,
            role: 'user',
        }));
        await renderAs(ROLE.ROOT);
        await act(settle);
        expect(harness.listed).toEqual([0, 200, 400]);
        expect(container.textContent).toContain('401');
    });

    it('lets an admin delete plain users only, after confirming', async () => {
        await renderAs(ROLE.ADMIN);
        expect(rowActionsTriggers('Ada Admin')).toEqual([]);

        openRowActions('Ulla User');
        expect(rowActionLabels()).toEqual(['Delete']);
        clickRowAction('Delete');
        expect(harness.removed).toEqual([]);
        confirmRowAction('Delete');
        await act(settle);
        expect(harness.removed).toEqual([{ userId: 'user-plain' }]);
    });
});

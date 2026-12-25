import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { AuthErrorCode } from '~/lib/auth/AuthErrorCode';
import { Locale } from '~/lib/i18n/Locale';
import { routes } from '~/lib/site/routes';

import { withPageMessages } from '../../../stubs/withMessages';
import { typeInto } from '../../components/formDialog';

const CURRENT = { email: 'member@example.test', name: 'Mia Member' };
const PASSWORDS = {
    current: 'Quartz-Lantern-Harbor-42',
    next: 'Copper-Meadow-Signal-57',
};

const auth = vi.hoisted(() => ({
    changeEmail: vi.fn(),
    changePassword: vi.fn(),
    requestPasswordReset: vi.fn(),
    updateUser: vi.fn(),
}));
const toast = vi.hoisted(() => ({
    error: vi.fn(),
    info: vi.fn(),
    success: vi.fn(),
}));

vi.mock('sonner', () => ({ toast }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('~/lib/auth/client', () => ({ authClient: auth }));
vi.mock('~/trpc/react', () => ({
    useTRPC: () => ({
        user: {
            sessions: { list: { pathFilter: () => ({ queryKey: ['list'] }) } },
        },
    }),
}));

const { AccountDetailsForm } =
    await import('~/app/[locale]/(dashboard)/profile/_components/AccountDetailsForm');

async function eventually(assertion: () => void) {
    await act(() => vi.waitFor(assertion));
    await act(settle);
}

function settle(): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
}

describe('AccountDetailsForm', () => {
    let container: HTMLDivElement;
    let root: Root;

    function button(label: string): HTMLButtonElement | undefined {
        return [...container.querySelectorAll('button')].find(
            (node) => node.textContent.trim() === label,
        );
    }

    async function click(label: string) {
        const target = button(label);
        if (target === undefined) throw new TypeError(`no ${label} button`);
        await act(async () => {
            target.click();
            await settle();
        });
    }

    function input(name: string): HTMLInputElement {
        const found = container.querySelector<HTMLInputElement>(
            `input[name="${CSS.escape(name)}"]`,
        );
        if (found === null) throw new TypeError(`no ${name} input`);
        return found;
    }

    async function render(hasPassword: boolean, name = CURRENT.name) {
        await act(async () => {
            root.render(
                <QueryClientProvider client={new QueryClient()}>
                    <NavigationBlockerProvider>
                        <AccountDetailsForm
                            currentName={name}
                            email={CURRENT.email}
                            hasPassword={hasPassword}
                        />
                    </NavigationBlockerProvider>
                </QueryClientProvider>,
            );
            await settle();
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.clearAllMocks();
        for (const call of Object.values(auth)) {
            call.mockResolvedValue({ data: {}, error: null });
        }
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

    it('restores the saved name on cancel and hides the unsaved state', async () => {
        await render(true);
        expect(button('Cancel')).toBeUndefined();
        typeInto(input('name'), 'Someone Else');
        expect(container.textContent).toContain('Unsaved changes');
        await click('Cancel');
        expect(input('name').value).toBe('Someone Else');
        await act(async () => {
            [...document.querySelectorAll('button')]
                .find((node) => node.textContent === 'Discard')
                ?.click();
            await settle();
        });
        expect(input('name').value).toBe(CURRENT.name);
        expect(container.textContent).not.toContain('Unsaved changes');
        expect(auth.updateUser).not.toHaveBeenCalled();
    });

    it('saves an account without a name under the start of its address', async () => {
        await render(true, '');
        expect(input('name').value).toBe('member');
        typeInto(input('email'), 'new@example.test');
        await click('Save');
        await eventually(() => {
            expect(auth.changeEmail).toHaveBeenCalledTimes(1);
        });
        expect(auth.updateUser).toHaveBeenCalledWith({ name: 'member' });
    });

    it('asks for approval of a new email address', async () => {
        await render(true);
        typeInto(input('email'), 'new@example.test');
        await click('Save');
        await eventually(() => {
            expect(auth.changeEmail).toHaveBeenCalledWith({
                callbackURL: `/en${routes.profile.account}`,
                newEmail: 'new@example.test',
            });
        });
        expect(toast.info).toHaveBeenCalledWith(
            expect.stringContaining('Approval link sent'),
        );
    });

    it('signs out other sessions with a password change', async () => {
        await render(true);
        typeInto(input('current'), PASSWORDS.current);
        typeInto(input('password'), PASSWORDS.next);
        typeInto(input('confirm'), PASSWORDS.next);
        await click('Save');
        await eventually(() => {
            expect(auth.changePassword).toHaveBeenCalledWith({
                currentPassword: PASSWORDS.current,
                newPassword: PASSWORDS.next,
                revokeOtherSessions: true,
            });
        });
        expect(input('current').value).toBe('');
    });

    it('keeps what was saved when a later part fails and retries only the rest', async () => {
        await render(true);
        auth.updateUser.mockResolvedValueOnce({
            data: null,
            error: {
                code: AuthErrorCode.ServerUnreachable,
                message: 'No connection. Check your internet and try again.',
            },
        });
        typeInto(input('name'), 'Mia Renamed');
        typeInto(input('email'), 'new@example.test');
        typeInto(input('current'), PASSWORDS.current);
        typeInto(input('password'), PASSWORDS.next);
        typeInto(input('confirm'), PASSWORDS.next);
        await click('Save');
        await eventually(() => {
            expect(toast.error).toHaveBeenCalledWith(
                'No connection. Check your internet and try again.',
                { description: 'Your password was saved.' },
            );
        });
        expect(toast.success).not.toHaveBeenCalled();
        expect(auth.changeEmail).not.toHaveBeenCalled();
        expect(input('current').value).toBe('');
        expect(input('name').value).toBe('Mia Renamed');
        expect(container.textContent).toContain('Unsaved changes');

        await click('Save');
        await eventually(() => {
            expect(toast.success).toHaveBeenCalledWith('Profile saved.');
        });
        expect(auth.changePassword).toHaveBeenCalledOnce();
        expect(auth.updateUser).toHaveBeenCalledTimes(2);
        expect(auth.changeEmail).toHaveBeenCalledOnce();
        expect(container.textContent).not.toContain('Unsaved changes');
    });

    it('asks for one approval only when the name is saved after a new email', async () => {
        await render(true);
        typeInto(input('email'), 'new@example.test');
        await click('Save');
        await eventually(() => {
            expect(toast.success).toHaveBeenCalledOnce();
        });
        typeInto(input('name'), 'Mia Renamed');
        await click('Save');
        await eventually(() => {
            expect(toast.success).toHaveBeenCalledTimes(2);
        });
        expect(auth.changeEmail).toHaveBeenCalledOnce();
    });

    it('names nothing as saved when the first part fails', async () => {
        await render(true);
        auth.changePassword.mockResolvedValueOnce({
            data: null,
            error: {
                code: AuthErrorCode.InvalidPassword,
                message: 'Invalid password',
            },
        });
        typeInto(input('name'), 'Mia Renamed');
        typeInto(input('current'), PASSWORDS.current);
        typeInto(input('password'), PASSWORDS.next);
        typeInto(input('confirm'), PASSWORDS.next);
        await click('Save');
        await eventually(() => {
            expect(toast.error).toHaveBeenCalledWith(
                'This password is not right.',
            );
        });
        expect(auth.updateUser).not.toHaveBeenCalled();
    });

    it('names every part that was saved before a later one failed', async () => {
        await render(true);
        auth.changeEmail.mockResolvedValueOnce({ data: null, error: {} });
        typeInto(input('name'), 'Mia Renamed');
        typeInto(input('email'), 'new@example.test');
        typeInto(input('current'), PASSWORDS.current);
        typeInto(input('password'), PASSWORDS.next);
        typeInto(input('confirm'), PASSWORDS.next);
        await click('Save');
        await eventually(() => {
            expect(toast.error).toHaveBeenCalledWith(
                'Could not change your email address.',
                { description: 'Your password and name were saved.' },
            );
        });
    });

    it('reads in Dutch on the Dutch site', async () => {
        await act(async () => {
            root.render(
                <QueryClientProvider client={new QueryClient()}>
                    {withPageMessages(
                        Locale.Dutch,
                        ['profile'],
                        <NavigationBlockerProvider>
                            <AccountDetailsForm
                                currentName={CURRENT.name}
                                email={CURRENT.email}
                                hasPassword
                            />
                        </NavigationBlockerProvider>,
                    )}
                </QueryClientProvider>,
            );
            await settle();
        });
        expect(container.textContent).toContain('Weergavenaam');
        expect(container.textContent).toContain(
            'Als je het wijzigt, word je op je andere apparaten uitgelogd.',
        );
        auth.changePassword.mockResolvedValueOnce({ data: null, error: {} });
        typeInto(input('current'), PASSWORDS.current);
        typeInto(input('password'), PASSWORDS.next);
        typeInto(input('confirm'), PASSWORDS.next);
        await click('Opslaan');
        await eventually(() => {
            expect(toast.error).toHaveBeenCalledWith(
                'Je wachtwoord kon niet worden gewijzigd.',
            );
        });
    });

    it('refuses passwords that do not match', async () => {
        await render(true);
        typeInto(input('current'), PASSWORDS.current);
        typeInto(input('password'), PASSWORDS.next);
        typeInto(input('confirm'), PASSWORDS.current);
        await click('Save');
        await eventually(() => {
            expect(container.textContent).toContain(
                'The passwords are not the same',
            );
        });
        expect(auth.changePassword).not.toHaveBeenCalled();
    });

    it('mails a set-password link to a user without a password', async () => {
        await render(false);
        expect(container.querySelector('input[type="password"]')).toBeNull();
        await click('Email me a link to set a password');
        await eventually(() => {
            expect(auth.requestPasswordReset).toHaveBeenCalledWith({
                email: CURRENT.email,
                redirectTo: `/en${routes.auth.resetPassword}`,
            });
        });
    });
});

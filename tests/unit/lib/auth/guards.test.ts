import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ROLE } from '~/lib/auth/roles';
import { routes } from '~/lib/site/routes';

const harness = vi.hoisted(() => ({ readSession: vi.fn() }));

vi.mock('~/lib/auth/session', () => ({ readSession: harness.readSession }));
vi.mock('~/lib/auth/server', () => ({}));
vi.mock('next/server', () => ({ connection: () => Promise.resolve() }));

const { requireAdminUser } = await import('~/lib/auth/guards');

const NOT_FOUND = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

function signInAs(role: null | string) {
    const user = { email: 'member@example.test', id: 'member', role };
    harness.readSession.mockResolvedValue({ user });
    return user;
}

describe('requireAdminUser', () => {
    beforeEach(() => {
        harness.readSession.mockReset();
    });

    it.each([ROLE.USER, null, 'unknown'])(
        'shows the not-found page to role %s',
        async (role) => {
            signInAs(role);
            await expect(requireAdminUser()).rejects.toMatchObject(NOT_FOUND);
        },
    );

    it.each([ROLE.ADMIN, ROLE.ROOT])('lets role %s in', async (role) => {
        const user = signInAs(role);
        await expect(requireAdminUser()).resolves.toBe(user);
    });

    it('sends a signed-out visitor to the login page', async () => {
        harness.readSession.mockResolvedValue(null);
        await expect(requireAdminUser()).rejects.toHaveProperty(
            'digest',
            `NEXT_REDIRECT;replace;${routes.auth.login};307;`,
        );
    });
});

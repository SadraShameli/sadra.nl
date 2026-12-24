import { describe, expect, it, vi } from 'vitest';

import { RedirectWhenSignedIn } from '~/app/[locale]/(auth)/_components/RedirectWhenSignedIn';
import { routes } from '~/lib/site/routes';

vi.mock('next/navigation', () => ({
    redirect: (target: string) => {
        throw new Error(`redirected to ${target}`);
    },
}));
vi.mock('~/lib/auth/session', () => ({
    readSession: () => Promise.resolve({ user: { id: 'member' } }),
}));

describe('a signed-in visitor on an account page', () => {
    it.each([
        { callbackUrl: undefined, target: routes.home },
        { callbackUrl: '/profile?tab=plans', target: '/profile?tab=plans' },
        { callbackUrl: '/nl/profile?tab=plans', target: '/profile?tab=plans' },
        { callbackUrl: '/login?success=reset', target: routes.home },
        { callbackUrl: '/nl/login', target: routes.home },
        { callbackUrl: '//evil.example', target: routes.home },
        { callbackUrl: '/nl//evil.example', target: routes.home },
        { callbackUrl: String.raw`/nl/\evil.example`, target: routes.home },
        { callbackUrl: 'https://evil.example', target: routes.home },
    ])('goes from $callbackUrl to $target', async ({ callbackUrl, target }) => {
        await expect(
            RedirectWhenSignedIn({
                searchParams: Promise.resolve({ callbackUrl }),
            }),
        ).rejects.toThrow(new Error(`redirected to ${target}`));
    });
});

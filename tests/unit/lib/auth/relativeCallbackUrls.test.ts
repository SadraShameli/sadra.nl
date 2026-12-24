import { betterAuth } from 'better-auth';
import { expect, it } from 'vitest';

import { withCallbackUrl } from '~/app/[locale]/(auth)/_components/callbackLinks';
import { routes } from '~/lib/site/routes';

const CALLBACK_URL = '/profile/prop-calculator/accounts/new?firm=apex';

const { $context } = betterAuth({
    baseURL: 'https://site.example',
    secret: 'a-test-secret-that-is-longer-than-32-characters',
});

it.each([
    { path: routes.auth.error, prefix: '' },
    { path: routes.auth.error, prefix: '/nl' },
    { path: routes.auth.resetPassword, prefix: '' },
    { path: routes.auth.resetPassword, prefix: '/nl' },
])(
    'lets better-auth send the visitor to $prefix$path with a callbackUrl',
    async ({ path, prefix }) => {
        const localUrl = withCallbackUrl(
            path,
            new URLSearchParams({ callbackUrl: CALLBACK_URL }),
        );
        const url = `${prefix}${localUrl}`;
        expect(url).toContain('callbackUrl=');
        const context = await $context;
        expect(context.isTrustedOrigin(url, { allowRelativePaths: true })).toBe(
            true,
        );
    },
);

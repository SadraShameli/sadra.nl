import { betterAuth } from 'better-auth';
import { expect, it } from 'vitest';

import { withCallbackUrl } from '~/app/(auth)/_components/callbackLinks';
import { routes } from '~/lib/site/routes';

const CALLBACK_URL = '/prop-calculator/accounts/new?firm=apex';

const { $context } = betterAuth({
    baseURL: 'https://site.example',
    secret: 'a-test-secret-that-is-longer-than-32-characters',
});

it.each([routes.auth.error, routes.auth.resetPassword])(
    'lets better-auth send the visitor to %s with a callbackUrl',
    async (path) => {
        const url = withCallbackUrl(
            path,
            new URLSearchParams({ callbackUrl: CALLBACK_URL }),
        );
        expect(url).toContain('callbackUrl=');
        const context = await $context;
        expect(context.isTrustedOrigin(url, { allowRelativePaths: true })).toBe(
            true,
        );
    },
);

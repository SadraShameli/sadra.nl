import {
    adminClient,
    emailOTPClient,
    magicLinkClient,
} from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

import { AuthErrorCode } from '~/lib/auth/AuthErrorCode';
import { ac, roles } from '~/lib/auth/permissions';
import { documentLocale } from '~/lib/i18n/documentLocale';
import { LOCALE_HEADER } from '~/lib/i18n/localeHeader';

export const authClient = createAuthClient({
    fetchOptions: {
        customFetchImpl: async (input, init) => {
            try {
                const headers = new Headers(init?.headers);
                headers.set(LOCALE_HEADER, documentLocale());
                return await fetch(input, { ...init, headers });
            } catch (error) {
                if (!(error instanceof TypeError)) throw error;
                return Response.json(
                    {
                        code: AuthErrorCode.ServerUnreachable,
                        message:
                            'Could not reach the server. Please try again.',
                    },
                    { status: 503 },
                );
            }
        },
    },
    plugins: [magicLinkClient(), emailOTPClient(), adminClient({ ac, roles })],
});

export const { signIn, signOut, signUp, useSession } = authClient;

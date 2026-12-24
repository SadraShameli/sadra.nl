import {
    adminClient,
    emailOTPClient,
    magicLinkClient,
} from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

import { ac, roles } from '~/lib/auth/permissions';

export const authClient = createAuthClient({
    fetchOptions: {
        customFetchImpl: async (input, init) => {
            try {
                return await fetch(input, init);
            } catch (error) {
                if (!(error instanceof TypeError)) throw error;
                return Response.json(
                    {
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

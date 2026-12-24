'use client';

import { type ReactNode, useTransition } from 'react';
import { toast } from 'sonner';

import { Button } from '~/components/ui/button';
import GithubIcon from '~/components/ui/icons/github';
import GoogleIcon from '~/components/ui/icons/google';
import { authClient } from '~/lib/auth/client';
import { currentCallbackUrl } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

import { withCurrentCallbackUrl } from './callbackLinks';
import { OAuthProvider } from './OAuthProvider';

const PROVIDER_VIEW: Readonly<
    Record<OAuthProvider, { readonly icon: ReactNode; readonly name: string }>
> = {
    [OAuthProvider.Github]: { icon: <GithubIcon colored />, name: 'GitHub' },
    [OAuthProvider.Google]: { icon: <GoogleIcon />, name: 'Google' },
};

export function OAuthButtons({
    providers,
}: {
    readonly providers: readonly OAuthProvider[];
}) {
    return providers.length === 0 ? null : (
        <div className="app-auth__providers">
            {providers.map((provider) => (
                <OAuthButton
                    isAlone={providers.length === 1}
                    key={provider}
                    provider={provider}
                />
            ))}
        </div>
    );
}

function OAuthButton({
    isAlone,
    provider,
}: {
    readonly isAlone: boolean;
    readonly provider: OAuthProvider;
}) {
    const [isPending, startTransition] = useTransition();
    const { icon, name } = PROVIDER_VIEW[provider];
    return (
        <Button
            disabled={isPending}
            onClick={() =>
                startTransition(async () => {
                    await signInWith(provider);
                })
            }
            type="button"
            variant="outline"
        >
            {icon}
            {isPending ? (
                'Redirecting…'
            ) : (
                <span>
                    <span className={isAlone ? undefined : 'sr-only'}>
                        Continue with{' '}
                    </span>
                    {name}
                </span>
            )}
        </Button>
    );
}

async function signInWith(provider: OAuthProvider): Promise<void> {
    const result = await authClient.signIn.social({
        callbackURL: currentCallbackUrl(),
        errorCallbackURL: withCurrentCallbackUrl(routes.auth.error),
        provider,
    });
    if (result.error) toast.error('Could not start sign-in. Please try again.');
}

'use client';

import { useTranslations } from 'next-intl';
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
    const t = useTranslations('auth.oauth');
    const [isPending, startTransition] = useTransition();
    const { icon, name } = PROVIDER_VIEW[provider];
    return (
        <Button
            disabled={isPending}
            onClick={() =>
                startTransition(async () => {
                    await signInWith(provider, t('failed'));
                })
            }
            type="button"
            variant="outline"
        >
            {icon}
            {isPending ? (
                t('redirecting')
            ) : (
                <span>
                    {t.rich('continueWith', {
                        prefix: (chunks) => (
                            <span className={isAlone ? undefined : 'sr-only'}>
                                {chunks}
                            </span>
                        ),
                        provider: name,
                    })}
                </span>
            )}
        </Button>
    );
}

async function signInWith(
    provider: OAuthProvider,
    failure: string,
): Promise<void> {
    const result = await authClient.signIn.social({
        callbackURL: currentCallbackUrl(),
        errorCallbackURL: withCurrentCallbackUrl(routes.auth.error),
        provider,
    });
    if (result.error) toast.error(failure);
}

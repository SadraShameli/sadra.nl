'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode, useTransition } from 'react';

import { Button } from '~/components/ui/button';
import GithubIcon from '~/components/ui/icons/github';
import GoogleIcon from '~/components/ui/icons/google';
import { Spinner } from '~/components/ui/spinner';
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

interface OAuthAttempt {
    readonly onFailure: (failure: string) => void;
    readonly onStart: () => void;
}

export function OAuthButtons({
    providers,
    ...attempt
}: OAuthAttempt & {
    readonly providers: readonly OAuthProvider[];
}) {
    return providers.length === 0 ? null : (
        <div className="app-auth__providers">
            {providers.map((provider) => (
                <OAuthButton
                    {...attempt}
                    isAlone={providers.length === 1}
                    key={provider}
                    provider={provider}
                />
            ))}
        </div>
    );
}

async function isLeavingFor(provider: OAuthProvider): Promise<boolean> {
    const result = await authClient.signIn.social({
        callbackURL: currentCallbackUrl(),
        errorCallbackURL: withCurrentCallbackUrl(routes.auth.error),
        provider,
    });
    return !result.error;
}

function OAuthButton({
    isAlone,
    onFailure,
    onStart,
    provider,
}: OAuthAttempt & {
    readonly isAlone: boolean;
    readonly provider: OAuthProvider;
}) {
    const t = useTranslations('auth.oauth');
    const [isPending, startTransition] = useTransition();
    const { icon, name } = PROVIDER_VIEW[provider];
    return (
        <Button
            disabled={isPending}
            onClick={() => {
                onStart();
                startTransition(async () => {
                    if (!(await isLeavingFor(provider))) onFailure(t('failed'));
                });
            }}
            type="button"
            variant="outline"
        >
            {isPending ? <Spinner aria-hidden /> : icon}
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

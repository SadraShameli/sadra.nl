import { getLocale } from 'next-intl/server';
import { Suspense } from 'react';

import { AuthPageFrame } from '~/app/[locale]/(auth)/_components/AuthPageFrame';
import { OAuthButtons } from '~/app/[locale]/(auth)/_components/OAuthButtons';
import { SignInMethodTabs } from '~/app/[locale]/(auth)/_components/SignInMethodTabs';
import { FlashToast } from '~/components/FlashToast';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { CardContent, CardFooter } from '~/components/ui/card';
import { environment } from '~/environment';
import { readSession } from '~/lib/auth/session';
import { Link, redirect } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { loginSearchSchema } from '~/lib/schemas/url';
import { readCallbackUrl } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

type LoginSearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function LoginPage({
    searchParams,
}: {
    searchParams: LoginSearchParams;
}) {
    const { t } = await serverText('auth');
    return (
        <AuthPageFrame title={t('login.title')}>
            <CardContent className="flex flex-col gap-3">
                <Suspense fallback={null}>
                    <RedirectWhenSignedIn searchParams={searchParams} />
                </Suspense>
                <Suspense fallback={null}>
                    <LoginNotices searchParams={searchParams} />
                </Suspense>
                <OAuthButtons
                    hasGithub={Boolean(
                        environment.AUTH_GITHUB_ID &&
                        environment.AUTH_GITHUB_SECRET,
                    )}
                    hasGoogle={Boolean(
                        environment.AUTH_GOOGLE_ID &&
                        environment.AUTH_GOOGLE_SECRET,
                    )}
                />
                <SignInMethodTabs />
                <div className="mt-1 text-right">
                    <Link
                        className="text-xs text-muted-foreground underline underline-offset-4 hover:opacity-70"
                        href={routes.auth.forgotPassword}
                    >
                        {t('login.forgotPassword')}
                    </Link>
                </div>
            </CardContent>
            <CardFooter className="mt-2 flex flex-col gap-3">
                <p className="text-center text-sm text-muted-foreground">
                    {t.rich('login.noAccount', {
                        link: (chunks) => (
                            <Link
                                className="text-foreground underline underline-offset-4 hover:opacity-70"
                                href={routes.auth.signup}
                            >
                                {chunks}
                            </Link>
                        ),
                    })}
                </p>
            </CardFooter>
        </AuthPageFrame>
    );
}

async function LoginNotices({
    searchParams,
}: {
    searchParams: LoginSearchParams;
}) {
    const { t } = await serverText('auth');
    const { error, success } = loginSearchSchema.parse(await searchParams);
    return (
        <>
            {success === 'reset' && (
                <FlashToast message={t('login.passwordReset')} />
            )}
            {success === 'created' && (
                <FlashToast message={t('login.created')} />
            )}
            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{t('login.failed')}</AlertDescription>
                </Alert>
            )}
        </>
    );
}

async function RedirectWhenSignedIn({
    searchParams,
}: {
    searchParams: LoginSearchParams;
}) {
    const session = await readSession();
    if (session?.user.id) {
        const { callbackUrl } = loginSearchSchema.parse(await searchParams);
        const destination = readCallbackUrl(
            new URLSearchParams(callbackUrl ? { callbackUrl } : {}),
        );
        redirect({
            href:
                destination.split(/[?#]/u, 1)[0] === routes.auth.login
                    ? routes.home
                    : destination,
            locale: await getLocale(),
        });
    }
    return null;
}

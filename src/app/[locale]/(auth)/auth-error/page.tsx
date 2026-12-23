import { Suspense } from 'react';

import { AuthPageFrame } from '~/app/[locale]/(auth)/_components/AuthPageFrame';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { CardContent, CardFooter } from '~/components/ui/card';
import { Skeleton } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { type MessageKey } from '~/lib/i18n/Translator';
import { authErrorSearchSchema } from '~/lib/schemas/url';
import { routes } from '~/lib/site/routes';

const ERROR_MESSAGES: ReadonlyMap<
    string,
    MessageKey<'auth.authError'>
> = new Map([
    ['AccessDenied', 'accessDenied'],
    ['Configuration', 'configuration'],
    ['CredentialsSignin', 'invalidCredentials'],
    ['email_send', 'emailNotSentRetry'],
    ['EmailSignInError', 'emailNotSent'],
    ['INVALID_TOKEN', 'expiredLink'],
    ['OAuthAccountNotLinked', 'notLinked'],
    ['OAuthCallbackError', 'callbackFailed'],
    ['OAuthSignInError', 'providerNotStarted'],
    ['rate_limited', 'rateLimited'],
    ['SessionRequired', 'signInRequired'],
    ['sign_in', 'signInFailed'],
    ['Verification', 'expiredLink'],
] as const);

type AuthErrorPageProperties = Pick<
    PageProps<'/[locale]/auth-error'>,
    'searchParams'
>;

export default async function AuthErrorPage({
    searchParams,
}: AuthErrorPageProperties) {
    const { t } = await serverText('auth.authError');
    return (
        <AuthPageFrame title={t('title')}>
            <CardContent>
                <Alert variant="destructive">
                    <AlertDescription>
                        <Suspense
                            fallback={<Skeleton className="h-5 w-full" />}
                        >
                            <AuthErrorMessage searchParams={searchParams} />
                        </Suspense>
                    </AlertDescription>
                </Alert>
            </CardContent>
            <CardFooter className="mt-2 flex flex-col gap-3">
                <p className="text-center text-sm text-muted-foreground">
                    <Link
                        className="text-foreground underline underline-offset-4 hover:opacity-70"
                        href={routes.auth.login}
                    >
                        {t('back')}
                    </Link>
                </p>
            </CardFooter>
        </AuthPageFrame>
    );
}

async function AuthErrorMessage({ searchParams }: AuthErrorPageProperties) {
    const { error } = authErrorSearchSchema.parse(await searchParams);
    const { t } = await serverText('auth.authError');
    return t(ERROR_MESSAGES.get(error ?? '') ?? 'fallback');
}

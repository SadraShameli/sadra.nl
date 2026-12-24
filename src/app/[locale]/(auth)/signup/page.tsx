import { getLocale } from 'next-intl/server';
import { Suspense } from 'react';

import { AuthPageFrame } from '~/app/[locale]/(auth)/_components/AuthPageFrame';
import { OAuthButtons } from '~/app/[locale]/(auth)/_components/OAuthButtons';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { CardContent, CardFooter } from '~/components/ui/card';
import { environment } from '~/environment';
import { readSession } from '~/lib/auth/session';
import { Link, redirect } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { signupSearchSchema } from '~/lib/schemas/url';
import { routes } from '~/lib/site/routes';

import { SignupForm } from './SignupForm';

const EMAIL_TAKEN = 'taken';

type SignupPageProperties = Pick<PageProps<'/[locale]/signup'>, 'searchParams'>;

export default async function SignupPage({
    searchParams,
}: SignupPageProperties) {
    const { t } = await serverText('auth');
    return (
        <AuthPageFrame title={t('signup.title')}>
            <CardContent className="flex flex-col gap-3">
                <Suspense fallback={null}>
                    <SignupNotices searchParams={searchParams} />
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
                <SignupForm />
            </CardContent>
            <CardFooter className="mt-2 flex flex-col gap-3">
                <p className="text-center text-sm text-muted-foreground">
                    {t.rich('signup.haveAccount', {
                        link: (chunks) => (
                            <Link
                                className="text-foreground underline underline-offset-4 hover:opacity-70"
                                href={routes.auth.login}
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

async function SignupNotices({ searchParams }: SignupPageProperties) {
    const session = await readSession();
    if (session?.user.id) {
        redirect({ href: routes.home, locale: await getLocale() });
    }

    const { error } = signupSearchSchema.parse(await searchParams);
    if (!error) return null;
    const { t } = await serverText('auth');

    return (
        <Alert variant="destructive">
            <AlertDescription>
                {t(error === EMAIL_TAKEN ? 'signup.taken' : 'signup.fallback')}
            </AlertDescription>
        </Alert>
    );
}

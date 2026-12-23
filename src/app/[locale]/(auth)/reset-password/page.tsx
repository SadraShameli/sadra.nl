import { getLocale } from 'next-intl/server';
import { Suspense } from 'react';

import { AuthPageFrame } from '~/app/[locale]/(auth)/_components/AuthPageFrame';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { CardContent } from '~/components/ui/card';
import { Link, redirect } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { resetPasswordSearchSchema } from '~/lib/schemas/url';
import { routes } from '~/lib/site/routes';

import { ResetPasswordForm } from './ResetPasswordForm';

type ResetPasswordPageProperties = Pick<
    PageProps<'/[locale]/reset-password'>,
    'searchParams'
>;

export default async function ResetPasswordPage({
    searchParams,
}: ResetPasswordPageProperties) {
    const { t } = await serverText('auth');
    return (
        <AuthPageFrame title={t('resetPassword.title')}>
            <Suspense
                fallback={
                    <CardContent>
                        <ResetPasswordForm token="" />
                    </CardContent>
                }
            >
                <ResetPasswordBody searchParams={searchParams} />
            </Suspense>
        </AuthPageFrame>
    );
}

async function ResetPasswordBody({
    searchParams,
}: ResetPasswordPageProperties) {
    const { t } = await serverText('auth');
    const { error, token } = resetPasswordSearchSchema.parse(
        await searchParams,
    );

    if (!token && !error) {
        redirect({
            href: routes.auth.forgotPassword,
            locale: await getLocale(),
        });
    }

    return error === 'expired' ? (
        <CardContent className="flex flex-col gap-4">
            <Alert variant="destructive">
                <AlertDescription>
                    {t('resetPassword.expired')}
                </AlertDescription>
            </Alert>
            <Link
                className="text-sm underline underline-offset-4 hover:opacity-70"
                href={routes.auth.forgotPassword}
            >
                {t('resetPassword.requestNew')}
            </Link>
        </CardContent>
    ) : (
        <CardContent>
            <ResetPasswordForm token={token ?? ''} />
        </CardContent>
    );
}

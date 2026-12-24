import { Suspense } from 'react';

import { AuthPageFrame } from '~/app/[locale]/(auth)/_components/AuthPageFrame';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { CardContent, CardFooter } from '~/components/ui/card';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { forgotPasswordSearchSchema } from '~/lib/schemas/url';
import { routes } from '~/lib/site/routes';

import { ForgotPasswordForm } from './ForgotPasswordForm';

type ForgotPasswordPageProperties = Pick<
    PageProps<'/[locale]/forgot-password'>,
    'searchParams'
>;

export default async function ForgotPasswordPage({
    searchParams,
}: ForgotPasswordPageProperties) {
    const { t } = await serverText('auth');
    return (
        <AuthPageFrame title={t('forgotPassword.title')}>
            <CardContent className="flex flex-col gap-3">
                <Suspense fallback={<ForgotPasswordIntro />}>
                    <ForgotPasswordNotice searchParams={searchParams} />
                </Suspense>
                <ForgotPasswordForm />
            </CardContent>
            <CardFooter className="mt-2 flex flex-col gap-3">
                <p className="text-center text-sm text-muted-foreground">
                    <Link
                        className="text-foreground underline underline-offset-4 hover:opacity-70"
                        href={routes.auth.login}
                    >
                        {t('forgotPassword.back')}
                    </Link>
                </p>
            </CardFooter>
        </AuthPageFrame>
    );
}

async function ForgotPasswordIntro() {
    const { t } = await serverText('auth');
    return (
        <p className="text-sm text-muted-foreground">
            {t('forgotPassword.intro')}
        </p>
    );
}

async function ForgotPasswordNotice({
    searchParams,
}: ForgotPasswordPageProperties) {
    const { t } = await serverText('auth');
    const { sent } = forgotPasswordSearchSchema.parse(await searchParams);
    return sent ? (
        <StatusRow title={t('forgotPassword.sent')} tone={StatusTone.Pass} />
    ) : (
        <ForgotPasswordIntro />
    );
}

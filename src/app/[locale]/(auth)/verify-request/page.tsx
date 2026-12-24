import { Suspense } from 'react';

import { AuthPageFrame } from '~/app/[locale]/(auth)/_components/AuthPageFrame';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { CardContent, CardFooter } from '~/components/ui/card';
import { emailLinkSentText } from '~/lib/auth/EmailLink';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { verifyRequestSearchSchema } from '~/lib/schemas/url';
import { routes } from '~/lib/site/routes';

export default async function VerifyRequestPage({
    searchParams,
}: Pick<PageProps<'/[locale]/verify-request'>, 'searchParams'>) {
    const { t } = await serverText('auth');
    return (
        <AuthPageFrame title={t('verifyRequest.title')}>
            <CardContent>
                <StatusRow
                    title={
                        <Suspense fallback={t('verifyRequest.sent')}>
                            <VerifyRequestNotice searchParams={searchParams} />
                        </Suspense>
                    }
                    tone={StatusTone.Pass}
                />
            </CardContent>
            <CardFooter>
                <p className="text-center text-sm text-muted-foreground">
                    {t.rich('verifyRequest.retry', {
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

async function VerifyRequestNotice({
    searchParams,
}: Pick<PageProps<'/[locale]/verify-request'>, 'searchParams'>) {
    const { link } = verifyRequestSearchSchema.parse(await searchParams);
    return emailLinkSentText(await serverText('common'), link);
}

import { type Metadata } from 'next';

import { serverText } from '~/lib/i18n/serverText';
import { forgotPasswordSearchSchema } from '~/lib/schemas/url';

import { ForgotPasswordScreen } from './ForgotPasswordScreen';

interface ForgotPasswordPageProperties {
    readonly searchParams: PageProps<'/[locale]/forgot-password'>['searchParams'];
}

export default function ForgotPasswordPage({
    searchParams,
}: ForgotPasswordPageProperties) {
    return <ForgotPasswordScreen isSent={wasLinkSent(searchParams)} />;
}

export async function generateMetadata({
    searchParams,
}: ForgotPasswordPageProperties): Promise<Metadata> {
    const { t } = await serverText('auth');
    return {
        title: t(
            (await wasLinkSent(searchParams))
                ? 'verifyRequest.title'
                : 'forgotPassword.title',
        ),
    };
}

async function wasLinkSent(
    searchParams: ForgotPasswordPageProperties['searchParams'],
): Promise<boolean> {
    const { sent } = forgotPasswordSearchSchema.parse(await searchParams);
    return Boolean(sent);
}

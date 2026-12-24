import { type Metadata } from 'next';

import { forgotPasswordSearchSchema } from '~/lib/schemas/url';

import { ForgotPasswordScreen } from './ForgotPasswordScreen';

interface ForgotPasswordPageProperties {
    readonly searchParams: PageProps<'/forgot-password'>['searchParams'];
}

export default function ForgotPasswordPage({
    searchParams,
}: ForgotPasswordPageProperties) {
    return <ForgotPasswordScreen isSent={wasLinkSent(searchParams)} />;
}

export async function generateMetadata({
    searchParams,
}: ForgotPasswordPageProperties): Promise<Metadata> {
    return {
        title: (await wasLinkSent(searchParams))
            ? 'Check your email'
            : 'Forgot password',
    };
}

async function wasLinkSent(
    searchParams: ForgotPasswordPageProperties['searchParams'],
): Promise<boolean> {
    const { sent } = forgotPasswordSearchSchema.parse(await searchParams);
    return Boolean(sent);
}

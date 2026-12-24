import { type Metadata } from 'next';

import { serverText } from '~/lib/i18n/serverText';
import { resetPasswordSearchSchema, usableResetToken } from '~/lib/schemas/url';

import { ResetPasswordScreen } from './ResetPasswordScreen';

interface ResetPasswordPageProperties {
    readonly searchParams: PageProps<'/[locale]/reset-password'>['searchParams'];
}

export async function generateMetadata({
    searchParams,
}: ResetPasswordPageProperties): Promise<Metadata> {
    const { t } = await serverText('auth.resetPassword');
    return {
        title: t(
            (await readToken(searchParams)) === null ? 'expiredTitle' : 'title',
        ),
    };
}

export default function ResetPasswordPage({
    searchParams,
}: ResetPasswordPageProperties) {
    return <ResetPasswordScreen token={readToken(searchParams)} />;
}

async function readToken(
    searchParams: ResetPasswordPageProperties['searchParams'],
): Promise<null | string> {
    return usableResetToken(
        resetPasswordSearchSchema.parse(await searchParams),
    );
}

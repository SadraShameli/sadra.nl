import { type Metadata } from 'next';

import { resetPasswordSearchSchema, usableResetToken } from '~/lib/schemas/url';

import { ResetPasswordScreen } from './ResetPasswordScreen';

interface ResetPasswordPageProperties {
    readonly searchParams: PageProps<'/reset-password'>['searchParams'];
}

export async function generateMetadata({
    searchParams,
}: ResetPasswordPageProperties): Promise<Metadata> {
    return {
        title:
            (await readToken(searchParams)) === null
                ? 'Link expired'
                : 'Set new password',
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

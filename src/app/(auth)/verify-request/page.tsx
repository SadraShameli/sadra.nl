import { type Metadata } from 'next';

import { EmailLink } from '~/lib/auth/EmailLink';
import { verifyRequestSearchSchema } from '~/lib/schemas/url';

import { LinkSent, type SentLink } from './LinkSent';

type SearchParams = PageProps<'/verify-request'>['searchParams'];

export const metadata: Metadata = { title: 'Check your email' };

export default function VerifyRequestPage({
    searchParams,
}: {
    readonly searchParams: SearchParams;
}) {
    return <LinkSent link={readSentLink(searchParams)} />;
}

async function readSentLink(searchParams: SearchParams): Promise<SentLink> {
    const { link } = verifyRequestSearchSchema.parse(await searchParams);
    return link === EmailLink.Verification
        ? EmailLink.Verification
        : EmailLink.SignIn;
}

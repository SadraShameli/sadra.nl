'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

import { withCurrentCallbackUrl } from '~/app/(auth)/_components/callbackLinks';
import { sendEmailLink } from '~/app/(auth)/_components/sendEmailLink';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Button } from '~/components/ui/button';
import { EmailLink } from '~/lib/auth/EmailLink';
import { routes } from '~/lib/site/routes';

export function UnverifiedNotice({
    email,
    onFailure,
    onSend,
}: {
    readonly email: string;
    readonly onFailure: (failure: string) => void;
    readonly onSend: () => void;
}) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const link = EmailLink.Verification;
    const send = () => {
        onSend();
        startTransition(async () => {
            const failure = await sendEmailLink(link, email);
            if (failure === null) {
                router.push(
                    withCurrentCallbackUrl(routes.auth.verifyRequest, { link }),
                );
            } else onFailure(failure);
        });
    };
    return (
        <ObjectCardNotice>
            Your email address is not verified yet.
            <Button
                disabled={isPending}
                onClick={send}
                type="button"
                variant="link"
            >
                {isPending ? 'Sending link…' : 'Send a new verification link'}
            </Button>
        </ObjectCardNotice>
    );
}

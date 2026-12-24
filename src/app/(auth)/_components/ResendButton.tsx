'use client';

import { secondsToMilliseconds } from 'date-fns';
import { RotateCw } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';

import { Button } from '~/components/ui/button';

import { type PendingEmail } from './pendingEmail';
import { sendEmailLink } from './sendEmailLink';

const RESEND_PAUSE_MS = secondsToMilliseconds(10);

export function ResendButton({
    onFailure,
    onSend,
    pendingEmail: { email, link },
    variant = 'outline',
}: {
    readonly onFailure: (failure: string) => void;
    readonly onSend: () => void;
    readonly pendingEmail: PendingEmail;
    readonly variant?: 'link' | 'outline';
}) {
    const [isPending, startTransition] = useTransition();
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (!isPaused) return;
        const timer = setTimeout(() => setIsPaused(false), RESEND_PAUSE_MS);
        return () => clearTimeout(timer);
    }, [isPaused]);

    const isWaiting = isPending || isPaused;
    const resend = () => {
        if (isWaiting) return;
        onSend();
        startTransition(async () => {
            const failure = await sendEmailLink(link, email);
            if (failure === null) setIsPaused(true);
            else onFailure(failure);
        });
    };
    return (
        <>
            <Button
                aria-disabled={isWaiting}
                className="app-auth__resend"
                onClick={resend}
                type="button"
                variant={variant}
            >
                <RotateCw aria-hidden />
                <span>{resendLabel(isPending, isPaused)}</span>
            </Button>
            <span className="sr-only" role="status">
                {isPaused ? 'The email was sent again.' : ''}
            </span>
        </>
    );
}

function resendLabel(isPending: boolean, isPaused: boolean): string {
    if (isPending) return 'Sending…';
    return isPaused ? 'Sent again' : 'Send it again';
}

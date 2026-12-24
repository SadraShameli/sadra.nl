'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { z } from 'zod';

import { EmailLink } from '~/lib/auth/EmailLink';
import { sessionStorageOrNull } from '~/lib/browserStorage';
import { emailSchema } from '~/lib/schemas/auth';

const PENDING_EMAIL_KEY = 'auth.pendingEmail.v1';

const pendingEmailSchema = z.object({
    email: emailSchema,
    link: z.enum([
        EmailLink.PasswordReset,
        EmailLink.SignIn,
        EmailLink.Verification,
    ]),
    sentAt: z.number().int().nonnegative(),
});

export type PendingEmail = z.infer<typeof pendingEmailSchema>;
export type PendingLink = PendingEmail['link'];

const listeners = new Set<() => void>();
const unstoredValues = new Map<string, string>();

export function savePendingEmail(pendingEmail: PendingEmail): void {
    const value = JSON.stringify(pendingEmail);
    if (isStored(value)) unstoredValues.delete(PENDING_EMAIL_KEY);
    else unstoredValues.set(PENDING_EMAIL_KEY, value);
    for (const notify of listeners) notify();
}

export function usePendingEmail(
    links: readonly PendingLink[],
): null | PendingEmail | undefined {
    const value = useSyncExternalStore(subscribe, storedValue, unknownOnServer);
    const pendingEmail = useMemo(
        () => (value === undefined ? undefined : parsePendingEmail(value)),
        [value],
    );
    return pendingEmail && !links.includes(pendingEmail.link)
        ? null
        : pendingEmail;
}

function isStored(value: string): boolean {
    const storage = sessionStorageOrNull();
    if (storage === null) return false;
    try {
        storage.setItem(PENDING_EMAIL_KEY, value);
        return true;
    } catch {
        return false;
    }
}

function parsePendingEmail(value: null | string): null | PendingEmail {
    if (value === null) return null;
    try {
        return pendingEmailSchema.safeParse(JSON.parse(value)).data ?? null;
    } catch {
        return null;
    }
}

function storedValue(): null | string {
    const unstoredValue = unstoredValues.get(PENDING_EMAIL_KEY);
    if (unstoredValue !== undefined) return unstoredValue;
    try {
        return sessionStorageOrNull()?.getItem(PENDING_EMAIL_KEY) ?? null;
    } catch {
        return null;
    }
}

function subscribe(onChange: () => void): () => void {
    listeners.add(onChange);
    return () => {
        listeners.delete(onChange);
    };
}

function unknownOnServer(): undefined {
    return;
}

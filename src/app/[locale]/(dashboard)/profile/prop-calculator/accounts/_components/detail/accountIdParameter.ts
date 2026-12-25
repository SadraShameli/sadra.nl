import { notFound } from 'next/navigation';
import { cache } from 'react';
import 'server-only';
import { z } from 'zod';

import { requireSessionUser } from '~/lib/auth/guards';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { loadOrNotFound } from '~/trpc/loadOrNotFound';
import { caller } from '~/trpc/server';

export interface AccountPageSession {
    readonly id: string;
    readonly userId: string;
}

const accountIdParameterSchema = z.uuid();

const loadAccount = cache((id: string) =>
    loadOrNotFound(() => caller.propAccounts.account.get({ id })),
);

export async function accountLabelOf(
    params: Promise<{ id: string }>,
    pageOf: (id: string) => string,
): Promise<string> {
    const { id } = await openAccountPage(params, pageOf);
    const { label } = await loadAccount(id);
    return label;
}

export async function openAccountPage(
    params: Promise<{ id: string }>,
    pageOf: (id: string) => string,
): Promise<AccountPageSession> {
    const { id: rawId } = await params;
    const parsedId = accountIdParameterSchema.safeParse(rawId);
    if (!parsedId.success) notFound();
    const id = parsedId.data.toLowerCase();
    const user = await requireSessionUser(loginRedirectFor(pageOf(id)));
    return { id, userId: user.id };
}

import { notFound } from 'next/navigation';
import 'server-only';
import { z } from 'zod';

import { requireSessionUser } from '~/lib/auth/guards';
import { loginRedirectFor } from '~/lib/site/privateRoutes';

export interface AccountPageSession {
    readonly id: string;
    readonly userId: string;
}

const accountIdParameterSchema = z.uuid();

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

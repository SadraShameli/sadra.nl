import 'server-only';
import { cache } from 'react';

import { loadOrNotFound } from '~/trpc/loadOrNotFound';
import { caller } from '~/trpc/server';

export const loadProgram = cache(async (slug: string) =>
    loadOrNotFound(() => caller.lifting.program.get({ slug })),
);

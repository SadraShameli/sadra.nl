import { z } from 'zod';

import {
    CredentialKind,
    CredentialRegistry,
    CredentialRole,
} from '~/lib/accounting/credentials/registry';

const metaSchema = z.object({});

CredentialRegistry.instance.register({
    description:
        'Books Plane.com payouts for any firm that pays through Plane. The export has no firm column, so you pick the paying firm each time you upload a CSV.',
    id: CredentialKind.Plane,
    label: 'Plane.com (CSV)',
    metaFields: [],
    metaSchema,
    requiresPayer: true,
    requiresSecret: false,
    role: CredentialRole.Transactions,
    transactionSourceId: 'plane-csv',
    transactionSourceKind: 'file',
});

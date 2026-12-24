import { z } from 'zod';

import {
    CredentialKind,
    CredentialRegistry,
    CredentialRole,
} from '~/lib/accounting/credentials/registry';

const metaSchema = z.object({});

CredentialRegistry.instance.register({
    descriptionKey: 'planeDescription',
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

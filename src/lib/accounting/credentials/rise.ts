import { z } from 'zod';

import {
    CredentialKind,
    CredentialRegistry,
    CredentialRole,
} from '~/lib/accounting/credentials/registry';

const metaSchema = z.object({}).strict();

CredentialRegistry.instance.register({
    description:
        'Books payouts when they are paid into your Rise balance. A matching incoming Wise transfer (same amount and currency within 3 days) is skipped when you import both, and the log lists each one skipped.',
    id: CredentialKind.Rise,
    label: 'Rise (CSV)',
    metaFields: [],
    metaSchema,
    requiresSecret: false,
    role: CredentialRole.Transactions,
    transactionSourceId: 'rise-csv',
    transactionSourceKind: 'file',
});

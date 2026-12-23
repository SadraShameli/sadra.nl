import { z } from 'zod';

import {
    CredentialKind,
    CredentialRegistry,
    CredentialRole,
    MetaFieldType,
} from '~/lib/accounting/credentials/registry';

const metaSchema = z
    .object({
        administrationId: z.string().min(1),
    })
    .strict();

CredentialRegistry.instance.register({
    accountingProviderId: 'moneybird',
    id: CredentialKind.Moneybird,
    label: 'Moneybird',
    metaFields: [
        {
            key: 'administrationId',
            labelKey: 'moneybirdAdministration',
            required: true,
            type: MetaFieldType.Select,
        },
    ],
    metaSchema,
    role: CredentialRole.Accounting,
    secret: {
        labelKey: 'moneybirdSecret',
        minLength: 16,
        placeholder: 'eyJxxx…',
    },
});

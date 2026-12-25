import { z } from 'zod';

import {
    CredentialKind,
    CredentialRegistry,
    CredentialRole,
    MetaFieldType,
} from '~/lib/accounting/credentials/registry';

const metaSchema = z
    .object({
        source: z.string().min(1).max(32).optional(),
    })
    .strict();

CredentialRegistry.instance.register({
    accountingProviderId: 'eboekhouden',
    id: CredentialKind.EBoekhouden,
    label: 'eBoekhouden',
    metaFields: [
        {
            defaultValue: 'sadranl',
            descriptionKey: 'eboekhoudenSourceDescription',
            key: 'source',
            labelKey: 'eboekhoudenSource',
            placeholder: 'sadranl',
            type: MetaFieldType.Text,
        },
    ],
    metaSchema,
    role: CredentialRole.Accounting,
    secret: {
        labelKey: 'eboekhoudenSecret',
        minLength: 16,
        placeholder: 'eyJxxx…',
    },
});

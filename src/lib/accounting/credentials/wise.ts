import { z } from 'zod';

import {
    CredentialKind,
    CredentialRegistry,
    CredentialRole,
    MetaFieldType,
} from '~/lib/accounting/credentials/registry';

const metaSchema = z
    .object({
        includeIncoming: z.boolean().optional(),
        profileId: z.coerce.number().int().positive(),
        sandbox: z.boolean().optional(),
    })
    .strict();

CredentialRegistry.instance.register({
    id: CredentialKind.Wise,
    label: 'Wise',
    metaFields: [
        {
            defaultValue: false,
            descriptionKey: 'wiseIncomingDescription',
            key: 'includeIncoming',
            labelKey: 'wiseIncoming',
            type: MetaFieldType.Boolean,
        },
        {
            defaultValue: false,
            key: 'sandbox',
            labelKey: 'wiseSandbox',
            type: MetaFieldType.Boolean,
        },
        {
            key: 'profileId',
            labelKey: 'wiseProfile',
            required: true,
            type: MetaFieldType.Select,
        },
    ],
    metaSchema,
    role: CredentialRole.Transactions,
    secret: {
        labelKey: 'wiseSecret',
        minLength: 16,
        placeholder: 'wise-…',
    },
    transactionSourceId: 'wise-api',
});

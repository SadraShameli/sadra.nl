import { describe, expect, it } from 'vitest';

import { CredentialKind } from '~/lib/accounting/credentials/index';
import {
    credentialCreateSchema,
    credentialMetaProblems,
} from '~/lib/schemas/accounting';

describe('credential settings', () => {
    it('are refused with the label of the missing field', () => {
        const parsed = credentialCreateSchema.safeParse({
            kind: CredentialKind.Wise,
            label: 'Main',
            meta: { sandbox: false },
            secret: 'a-long-enough-token',
        });
        expect(parsed.error?.issues).toEqual([
            expect.objectContaining({
                message: 'Profile is required',
                path: ['meta', 'profileId'],
            }),
        ]);
    });

    it('are accepted when complete', () => {
        expect(
            credentialMetaProblems(CredentialKind.Wise, { profileId: '12' }),
        ).toEqual([]);
        expect(credentialMetaProblems(CredentialKind.Moneybird, {})).toEqual([
            {
                message: 'Administration is required',
                path: ['administrationId'],
            },
        ]);
    });
});

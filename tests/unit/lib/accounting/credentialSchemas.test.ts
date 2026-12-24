import { describe, expect, it } from 'vitest';

import { CredentialKind } from '~/lib/accounting/credentials/index';
import { errorText } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import {
    credentialCreateSchema,
    credentialMetaProblems,
} from '~/lib/schemas/accounting';

function required(field: string): string {
    return errorText('accounting.metaFieldRequired', { field });
}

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
                message: required('wiseProfile'),
                path: ['meta', 'profileId'],
            }),
        ]);
    });

    it('name the missing field in the language of the reader', () => {
        const inEnglish = errorTextIn(Locale.English);
        const inDutch = errorTextIn(Locale.Dutch);
        expect(inEnglish(required('wiseProfile'))).toBe('Profile is required');
        expect(inEnglish(required('moneybirdAdministration'))).toBe(
            'Administration is required',
        );
        expect(inDutch(required('wiseProfile'))).toBe('Profiel is verplicht');
        expect(inDutch(required('moneybirdAdministration'))).toBe(
            'Administratie is verplicht',
        );
    });

    it('are accepted when complete', () => {
        expect(
            credentialMetaProblems(CredentialKind.Wise, { profileId: '12' }),
        ).toEqual([]);
        expect(credentialMetaProblems(CredentialKind.Moneybird, {})).toEqual([
            {
                message: required('moneybirdAdministration'),
                path: ['administrationId'],
            },
        ]);
    });
});

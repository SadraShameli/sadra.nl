import { TRPCError } from '@trpc/server';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { englishErrorMessage } from '~/cli/englishErrorMessage';
import { errorText } from '~/lib/i18n/ErrorText';

function refusalOf(message: string): z.ZodError {
    const parsed = z.string().min(1, message).safeParse('');
    if (parsed.success) throw new Error('an empty text was accepted');
    return parsed.error;
}

describe('englishErrorMessage', () => {
    it('writes a router message in English', () => {
        const error = new TRPCError({
            code: 'CONFLICT',
            message: errorText('propAccounts.database.roundLabelTaken'),
        });
        expect(englishErrorMessage(error)).toBe(
            'You already have a round with this name',
        );
    });

    it('prints a refused input exactly as Zod prints it with an English message', () => {
        const error = new TRPCError({
            cause: refusalOf(errorText('propAccounts.accountField.empty')),
            code: 'BAD_REQUEST',
        });
        expect(englishErrorMessage(error)).toBe(
            refusalOf('must not be empty').message,
        );
    });

    it('leaves plain text alone', () => {
        expect(englishErrorMessage(new Error('--user-email is required'))).toBe(
            '--user-email is required',
        );
    });
});

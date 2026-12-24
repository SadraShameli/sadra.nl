import { expect, it } from 'vitest';
import { z } from 'zod';

import { failureText } from '~/cli/commands/prop/engineText';
import { errorText } from '~/lib/i18n/ErrorText';

it('prints the English sentence of a refused schema, never its code', () => {
    const { error } = z
        .number({ error: errorText('propEngine.policy.wholeCents') })
        .safeParse('x');

    expect(failureText(error)).toContain('must be a whole number of cents');
    expect(failureText(error)).not.toContain('error-text:');
});

import { expect, it } from 'vitest';

import { accountNameFor } from '~/lib/auth/accountName';

it.each([
    ['Ada Lovelace', 'ada@example.test', 'Ada Lovelace'],
    [' Ada ', 'ada@example.test', 'Ada'],
    ['', 'ada.lovelace@example.test', 'ada.lovelace'],
    [' '.repeat(3), '"a@b"@example.test', '"a@b"'],
])('names %j with %s %j', (name, email, expected) => {
    expect(accountNameFor({ email, name })).toBe(expected);
});

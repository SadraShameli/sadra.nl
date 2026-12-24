import { describe, expect, it } from 'vitest';

import { ownerIsoDate } from '~/lib/prop-accounts/server/OwnerDay';

describe('the server reads today in the time zone of the owner', () => {
    it.each([
        ['in summer', '2026-07-01T22:30:00Z', '2026-07-02'],
        ['in winter', '2026-01-01T23:30:00Z', '2026-01-02'],
        ['before Dutch midnight', '2026-07-01T21:30:00Z', '2026-07-01'],
    ])('%s', (_name, now, day) => {
        expect(ownerIsoDate(new Date(now))).toBe(day);
    });
});

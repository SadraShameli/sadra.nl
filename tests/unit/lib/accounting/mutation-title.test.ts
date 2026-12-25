import { describe, expect, it } from 'vitest';

import { mutationTitle } from '~/lib/accounting/core/BookingDescription';

describe('mutationTitle', () => {
    it.each([
        ['card-1 | TransIP | 1020 Wise', 'card-1', 'TransIP'],
        ['card-1', 'card-1', 'card-1'],
        ['Invoice F-1 | Client', 'F-1', 'Invoice F-1 | Client'],
        ['card-1 | TransIP', null, 'card-1 | TransIP'],
        [null, 'card-1', null],
    ])('reads %s with reference %s as %s', (description, reference, title) => {
        expect(
            mutationTitle({ description, paymentReference: reference }),
        ).toBe(title);
    });
});

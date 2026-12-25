import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { useDisplayDateTime } from '~/components/useDisplayDateTime';

import { withEnglishMessages } from '../../stubs/withMessages';

function Started({ value }: { readonly value: string }) {
    return useDisplayDateTime()(value);
}

describe('a time in the first paint', () => {
    it('is the time in the Netherlands, not the time of the server', () => {
        const winter = <Started value="2026-12-24T08:42:00.000Z" />;
        const summer = <Started value="2026-07-01T22:30:00.000Z" />;
        expect(renderToString(withEnglishMessages(winter))).toBe(
            '24 Dec 2026, 09:42',
        );
        expect(renderToString(withEnglishMessages(summer))).toBe(
            '2 Jul 2026, 00:30',
        );
    });
});

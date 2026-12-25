import { describe, expect, it } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import {
    unreadLinkFields,
    unreadLinkText,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/unreadLinkFields';
import { encodeState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/urlState';
import { ALL_FIRMS } from '~/lib/prop-calculator';

import { TOOLS_TEXT } from '../../../stubs/toolsText';

function unread(query: string) {
    return unreadLinkFields(new URLSearchParams(query), ALL_FIRMS);
}

describe('unreadLinkFields', () => {
    it('finds nothing in a link the calculator wrote itself', () => {
        const own = encodeState(defaultCalculatorState());
        expect(unread(own.toString())).toEqual([]);
        expect(unread('')).toEqual([]);
    });

    it('names an unknown firm and a win rate outside the limits', () => {
        const fields = unread('firm=nonsense&wr=9&rr=2');
        expect(fields).toEqual(['firm', 'wr']);
        expect(unreadLinkText(TOOLS_TEXT, fields)).toBe(
            'Part of this link could not be read: Firm and Win rate. The standard values are filled in there.',
        );
    });

    it('names a plan the firm does not sell', () => {
        expect(unread('firm=apex&plan=nonsense')).toEqual(['plan']);
    });

    it('names every value of a link without a firm, because none is used', () => {
        expect(unread('wr=0.5&tpd=2')).toEqual(['tpd', 'wr']);
    });
});

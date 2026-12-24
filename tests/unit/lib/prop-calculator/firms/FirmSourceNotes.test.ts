import { describe, expect, it } from 'vitest';

import { FirmId } from '~/lib/prop-calculator/core';
import { findFirm } from '~/lib/prop-calculator/firms';

function noteOf(firmId: FirmId, text: string): string {
    const note = findFirm(firmId)?.notes.find((candidate) =>
        candidate.includes(text),
    );
    if (note === undefined) throw new Error(`no ${firmId} note with "${text}"`);
    return note;
}

describe('firm notes cite the page that states the rule today', () => {
    it('cites the live E8 inactivity article, not the removed one (PT-35)', () => {
        const note = noteOf(FirmId.E8Futures, 'inactivity-rule');

        expect(note).toContain('9453425-is-there-any-inactivity-rule');
        expect(note).not.toContain('10253631');
    });

    it('limits the doubled Topstep payout cap to a daily loss limit bought with the Combine', () => {
        const note = noteOf(FirmId.TopStep, 'doubles the Max Payout per Cycle');

        expect(note).toContain(
            "Adding it at the XFA stage doesn't unlock the higher cap",
        );
        expect(note).toContain('8284233');
    });
});

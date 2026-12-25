import { describe, expect, it } from 'vitest';

import { describeUnscorableLadderRun } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderUnscorable';
import { formatPercent } from '~/lib/format';
import { LADDER_EVAL_PASS_FLOOR } from '~/lib/prop-calculator';

import { TOOLS_TEXT } from '../../../stubs/toolsText';

describe('describeUnscorableLadderRun (Ladder Lab explains empty or thinned rankings)', () => {
    const floor = formatPercent(LADDER_EVAL_PASS_FLOOR, 0);

    it('says nothing when every ladder was scorable', () => {
        expect(
            describeUnscorableLadderRun(TOOLS_TEXT, {
                laddersScored: 12,
                unscorableCount: 0,
            }),
        ).toBeNull();
    });

    it('explains an empty ranking when no ladder reached the eval pass floor, naming web controls only', () => {
        const note = describeUnscorableLadderRun(TOOLS_TEXT, {
            laddersScored: 12,
            unscorableCount: 12,
        });
        expect(note).toBe(
            `All 12 ladders pass the eval in fewer than ${floor} of the simulations. Check your win rate, reward to risk, stop and risks.`,
        );
        expect(note).not.toContain('--');
    });

    it('counts the ladders left out when only some fell below the floor', () => {
        expect(
            describeUnscorableLadderRun(TOOLS_TEXT, {
                laddersScored: 12,
                unscorableCount: 5,
            }),
        ).toBe(
            `5 of 12 ladders pass the eval in fewer than ${floor} of the simulations and are left out.`,
        );
    });
});

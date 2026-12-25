import { describe, expect, it } from 'vitest';

import { describeUnscorableLadderRun } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderUnscorable';
import { formatPercent } from '~/lib/format';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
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

    it('writes about one ladder in the singular', () => {
        const run = { laddersScored: 4680, unscorableCount: 1 };
        expect(describeUnscorableLadderRun(TOOLS_TEXT, run)).toBe(
            `1 of 4,680 ladders passes the eval in fewer than ${floor} of the simulations and is left out.`,
        );
        expect(
            describeUnscorableLadderRun(textIn(Locale.Dutch, 'propTools'), run),
        ).toBe(
            '1 van 4.680 ladders haalt de eval in minder dan 2% van de simulaties en is weggelaten.',
        );
    });
});

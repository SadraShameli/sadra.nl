import { describe, expect, it } from 'vitest';

import { describeLadderIgnoredInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderIgnoredInputs';
import { LadderIgnoredInput, SIM_DEFAULTS } from '~/lib/prop-calculator';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { TOOLS_TEXT } from '../../../stubs/toolsText';

describe('describeLadderIgnoredInputs (WP15 handoff: Ladder Lab says what it ignores)', () => {
    it('says nothing when every ignored input sits at its neutral value', () => {
        expect(
            describeLadderIgnoredInputs(TOOLS_TEXT, ENGINE_TEXT, {
                idleDayProbability: 0,
                maxAttempts: 1,
                rebuyLagDays: 0,
            }),
        ).toBeNull();
        expect(
            describeLadderIgnoredInputs(TOOLS_TEXT, ENGINE_TEXT, {}),
        ).toBeNull();
        expect(
            describeLadderIgnoredInputs(TOOLS_TEXT, ENGINE_TEXT, {
                idleDayProbability: SIM_DEFAULTS.idleDayProbability,
                maxAttempts: SIM_DEFAULTS.maxAttempts,
                rebuyLagDays: SIM_DEFAULTS.rebuyLagDays,
            }),
        ).toBeNull();
    });

    it.each([
        [LadderIgnoredInput.IdleDays, { idleDayProbability: 0.1 }],
        [LadderIgnoredInput.MaxAttempts, { maxAttempts: 2 }],
        [LadderIgnoredInput.RebuyLag, { rebuyLagDays: 1 }],
    ])(
        'reads the %s reason from the shared prop-calculator table',
        (input, inputs) => {
            expect(
                describeLadderIgnoredInputs(TOOLS_TEXT, ENGINE_TEXT, inputs),
            ).toContain(
                `it ${ENGINE_TEXT.t(`core.ladderIgnoredInput.${input}`)}.`,
            );
        },
    );

    it('names the idle-day probability it ignores', () => {
        expect(
            describeLadderIgnoredInputs(TOOLS_TEXT, ENGINE_TEXT, {
                idleDayProbability: 0.2,
            }),
        ).toBe(
            'Not used here: the 20% chance of a day without a trade. it this trades every day. The other pages do use this.',
        );
    });

    it('names the max reset attempts it ignores', () => {
        expect(
            describeLadderIgnoredInputs(TOOLS_TEXT, ENGINE_TEXT, {
                maxAttempts: 3,
            }),
        ).toBe(
            'Not used here: the maximum of 3 attempts. it this counts attempts without a limit. The other pages do use this.',
        );
    });

    it('names a one-day rebuy lag in the singular', () => {
        expect(
            describeLadderIgnoredInputs(TOOLS_TEXT, ENGINE_TEXT, {
                rebuyLagDays: 1,
            }),
        ).toBe(
            'Not used here: the 1 day until a rebuy. it this does not count the days between attempts. The other pages do use this.',
        );
    });

    it('lists every ignored input in one note', () => {
        expect(
            describeLadderIgnoredInputs(TOOLS_TEXT, ENGINE_TEXT, {
                idleDayProbability: 0.05,
                maxAttempts: 2,
                rebuyLagDays: 2.5,
            }),
        ).toBe(
            'Not used here: the 5% chance of a day without a trade, the maximum of 2 attempts and the 2.5 days until a rebuy. it this trades every day, it this counts attempts without a limit and it this does not count the days between attempts. The other pages do use this.',
        );
    });

    it('never contains an em dash', () => {
        expect(
            describeLadderIgnoredInputs(TOOLS_TEXT, ENGINE_TEXT, {
                idleDayProbability: 0.5,
                maxAttempts: 4,
                rebuyLagDays: 3,
            }),
        ).not.toContain('\u{2014}');
    });
});

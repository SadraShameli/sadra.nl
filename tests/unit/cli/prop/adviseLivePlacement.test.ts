import { parseArgs } from 'citty';
import { describe, expect, it } from 'vitest';

import {
    adviceReportLines,
    type AdviseArguments,
    adviseArguments,
    readAdviseInputs,
} from '~/cli/commands/prop/advise/command';
import {
    AccountReconstruction,
    createSizingAdvisor,
    DayStopReason,
    DEFAULT_RULEBOOK,
    NO_PENDING_PAYOUT_COUNTS,
} from '~/lib/prop-calculator/advisor';

import { ENGINE_TEXT } from '../../../stubs/engineText';

const LIVE_APEX_EOD = [
    '--firm',
    'apex',
    '--variant',
    'eod',
    '--stage',
    'live',
    '--balance',
    '50000',
    '--highest-eod',
    '50000',
    '--trading-days',
    '5',
    '--payouts',
    '0',
    '--trials',
    '10',
];

const NQ_AT_300_POINTS = ['--instrument', 'NQ', '--stop-points', '300'];
const MNQ_AT_1_POINT = ['--instrument', 'MNQ', '--stop-points', '1'];

function parseAdvise(argv: string[]): AdviseArguments {
    return parseArgs<typeof adviseArguments>(argv, adviseArguments);
}

function reportLinesFor(argv: string[]): string[] {
    const { options, plan, snapshot } = readAdviseInputs(parseAdvise(argv));
    const advisor = createSizingAdvisor(
        AccountReconstruction.rebuild(
            snapshot,
            plan,
            null,
            NO_PENDING_PAYOUT_COUNTS,
            DEFAULT_RULEBOOK.live.cushionPercent,
        ),
        options,
    );
    return adviceReportLines(
        advisor.assemble([]),
        options.positionSizing?.stopPoints ?? null,
        options.positionSizing?.instrument ?? null,
    );
}

describe('prop advise places a live rung at the entered instrument and stop (PT-73c addendum B, N-94)', () => {
    it('offers no live rung and says the day is stopped when one contract at the entered stop risks more than any rung (PT-104 step 8)', () => {
        const lines = reportLinesFor([...LIVE_APEX_EOD, ...NQ_AT_300_POINTS]);

        expect(lines.filter((line) => line.startsWith('rung '))).toEqual([]);
        expect(lines).toContain(
            ENGINE_TEXT.t(
                `advisor.sizing.dayStopReason.${DayStopReason.NoLossRoom}`,
            ),
        );
    });

    it('says nothing when one live contract fits inside the rung', () => {
        const lines = reportLinesFor([...LIVE_APEX_EOD, ...MNQ_AT_1_POINT]);

        expect(lines.some((line) => line.startsWith('rung '))).toBe(true);
        expect(lines.join('\n')).not.toContain('cannot be placed');
    });

    it('says nothing while no stop is entered on a live account', () => {
        const lines = reportLinesFor(LIVE_APEX_EOD);

        expect(lines.join('\n')).not.toContain('cannot be placed');
    });
});

import { parseArgs } from 'citty';
import { describe, expect, it } from 'vitest';

import {
    dpArguments,
    dpPayoutSettingsLine,
    readDpInputs,
} from '~/cli/commands/prop/optimize/dp/command';
import {
    findFirm,
    FirmId,
    MffuVariant,
    minimumPayoutRequest,
    type Plan,
} from '~/lib/prop-calculator';

function mffProPlan(): Plan {
    const plan = findFirm(FirmId.Mffu)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Mffu,
        variant: MffuVariant.Pro,
    });
    if (!plan) throw new Error('MFF Pro 50K plan not found');
    return plan;
}

function settingsLine(requestSize: string): string {
    return dpPayoutSettingsLine(
        mffProPlan(),
        readDpInputs(
            parseArgs<typeof dpArguments>(
                [`--request-size=${requestSize}`],
                dpArguments,
            ),
        ),
    );
}

describe('dpPayoutSettingsLine says when the plan minimum raised the request (PT-12)', () => {
    it('names the entered request beside the raised one', () => {
        expect(minimumPayoutRequest(mffProPlan())).toBe(1000);
        expect(settingsLine('500')).toContain(
            'payout request $1,000 (raised to the plan minimum from --request-size $500)',
        );
    });

    it('says nothing about a raise when the request meets the minimum', () => {
        expect(settingsLine('1000')).toMatch(/payout request \$1,000$/);
    });
});

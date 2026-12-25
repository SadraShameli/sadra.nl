import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { englishMessages } from '~/lib/i18n/messages/en';
import {
    personalPayoutOverrideWarningText,
    RetainedCushionBasis,
    StartBasis,
} from '~/lib/prop-calculator/advisor';

import { ENGINE_TEXT } from '../../../../stubs/engineText';

const RETAINED_CUSHION_BASIS_TEXT =
    englishMessages.propEngine.advisor.sizing.retainedCushionBasis;

const SOURCE_ROOT = path.join(process.cwd(), 'src');

function sourceOf(...segments: string[]): string {
    return readFileSync(path.join(SOURCE_ROOT, ...segments), 'utf8');
}

function warningOf(
    overrides: Partial<Parameters<typeof personalPayoutOverrideWarningText>[1]>,
): string {
    return personalPayoutOverrideWarningText(ENGINE_TEXT, {
        horizonDays: 252,
        optimumBustProbability: 0.12,
        optimumMonthlyNet: 4321,
        optimumRequestSize: 2000,
        overrideBustProbability: 0.34,
        overrideMonthlyNet: 1234,
        overrideRequestSize: 750,
        retainedCushion: 2750,
        retainedCushionBasis: RetainedCushionBasis.RulebookSize,
        startBasis: StartBasis.Fresh,
        trials: 2000,
        ...overrides,
    });
}

describe('one retained-cushion basis wording for the planner, the value chain and the warning (PT-19i LOW a)', () => {
    it('words every basis so it reads after "from" and inside parentheses', () => {
        expect(RETAINED_CUSHION_BASIS_TEXT).toEqual({
            [RetainedCushionBasis.HardRule2Default]: 'the standard cushion',
            [RetainedCushionBasis.LiveOneDrawdown]:
                'the drawdown of the live account',
            [RetainedCushionBasis.PersonalOverride]: 'your own choice',
            [RetainedCushionBasis.RulebookSize]: 'from your rulebook',
        });
        for (const text of Object.values(RETAINED_CUSHION_BASIS_TEXT)) {
            expect(text).not.toContain('\u{2014}');
            expect(text).toBe(text.trim());
        }
    });

    it('keeps no second basis table in the value chain', () => {
        const source = sourceOf(
            'lib',
            'prop-calculator',
            'advisor',
            'value',
            'ValueChain.ts',
        );

        expect(source).not.toMatch(/const RETAINED_CUSHION_BASIS_TEXT/);
        expect(source).toContain('documentedRetainedCushionResolution');
    });

    it('keeps no second basis table in the payout planner view', () => {
        const source = sourceOf(
            'app',
            '[locale]',
            '(dashboard)',
            'profile',
            'prop-calculator',
            '(tools)',
            'payout-planner',
            'PayoutPlannerView.tsx',
        );

        expect(source).not.toMatch(/const RETAINED_CUSHION_BASIS_TEXT/);
    });
});

describe('the payout override warning names its monthly net as the credit-inclusive figure (PT-19i LOW c)', () => {
    it('says credit-inclusive monthly net, the figure the sweep ranks by', () => {
        const text = personalPayoutOverrideWarningText(ENGINE_TEXT, {
            horizonDays: 252,
            optimumBustProbability: 0.12,
            optimumMonthlyNet: 4321,
            optimumRequestSize: 2000,
            overrideBustProbability: 0.34,
            overrideMonthlyNet: 1234,
            overrideRequestSize: 750,
            retainedCushion: 2750,
            retainedCushionBasis: RetainedCushionBasis.RulebookSize,
            startBasis: StartBasis.Fresh,
            trials: 2000,
        });

        expect(text).toContain('. Net per month:');
        expect(text).toContain(
            '$1,234 with payouts of $750, $4,321 with $2,000; chance to lose the account 34% and 12%; $2,750 stays in the account (from your rulebook).',
        );
    });

    it('says the request underperforms only when its monthly net is lower', () => {
        expect(warningOf({})).toContain(
            'your payout amount earns less than the best one',
        );
    });

    it('says the bust probability is higher, not that it underperforms, when the override earns more', () => {
        const text = warningOf({
            overrideBustProbability: 0.4,
            overrideMonthlyNet: 5000,
            trials: 2000,
        });

        expect(text).not.toContain('underperforms');
        expect(text).toContain('earns more');
        expect(text).toContain(
            'your payout amount earns more than the best one found, but loses the account more often',
        );
    });

    it('says the sweep best row is not the best size when the override earns more beyond the band at no worse bust', () => {
        const text = warningOf({
            overrideBustProbability: 0.1,
            overrideMonthlyNet: 5000,
            trials: 2000,
        });

        expect(text).not.toContain('underperforms');
        expect(text).not.toContain(
            'your payout amount earns more than the best one found, but loses the account more often',
        );
        expect(text).toContain(
            'your payout amount earns more than the best one found',
        );
    });
});

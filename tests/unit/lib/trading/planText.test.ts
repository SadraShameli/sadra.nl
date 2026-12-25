import { describe, expect, it } from 'vitest';

import { Locale, LOCALES } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { DEFAULT_PLAN, DEFAULT_PLAN_NAME } from '~/lib/trading/defaults';
import {
    shownPlan,
    shownPlanConfig,
    storedPlanConfig,
    storedPlanName,
} from '~/lib/trading/planText';

const DUTCH = textIn(Locale.Dutch, 'tradeChecklist');
const ENGLISH = textIn(Locale.English, 'tradeChecklist');

function labels({ windows }: typeof DEFAULT_PLAN): string[] {
    return windows.map(({ label }) => label);
}

describe('the texts of a trading plan', () => {
    it('shows the standard names in the language of the reader', () => {
        const plan = shownPlan(DUTCH, {
            config: DEFAULT_PLAN,
            name: DEFAULT_PLAN_NAME,
        });

        expect(plan.name).toBe('Mijn tradingplan');
        expect(labels(plan.config)).toEqual([
            'Ochtend, eerste',
            'Ochtend, tweede',
            'Middag, eerste',
            'Middag, tweede',
        ]);
    });

    it('keeps the names the trader chose', () => {
        const [first, ...others] = DEFAULT_PLAN.windows;
        if (first === undefined) throw new Error('A plan needs a window');
        const config = {
            ...DEFAULT_PLAN,
            windows: [{ ...first, label: 'Silver bullet' }, ...others],
        };
        const plan = { config, name: 'London' };

        expect(shownPlan(DUTCH, plan).name).toBe('London');
        expect(labels(shownPlanConfig(DUTCH, config))[0]).toBe('Silver bullet');
        expect(storedPlanConfig(DUTCH, config)).toEqual(config);
    });

    it.each(LOCALES)('stores what a %s reader saves in English', (locale) => {
        const text = textIn(locale, 'tradeChecklist');
        const shown = shownPlan(text, {
            config: DEFAULT_PLAN,
            name: DEFAULT_PLAN_NAME,
        });

        expect(storedPlanConfig(text, shown.config)).toEqual(DEFAULT_PLAN);
        expect(storedPlanName(text, shown.name)).toBe(DEFAULT_PLAN_NAME);
    });

    it('leaves the stored English as it is for an English reader', () => {
        const plan = { config: DEFAULT_PLAN, name: DEFAULT_PLAN_NAME };

        expect(
            shownPlan(ENGLISH, plan).config.windows.map(({ label }) => label),
        ).toEqual([
            'First of the morning',
            'Second of the morning',
            'First of the afternoon',
            'Second of the afternoon',
        ]);
    });
});

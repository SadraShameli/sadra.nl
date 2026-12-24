import { describe, expect, it } from 'vitest';

import { buildDefaultLabScenarios } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import {
    labScenarioLabel,
    storedLabScenarioLabel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/labScenarioLabel';
import { Locale, LOCALES } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

const DUTCH = textIn(Locale.Dutch, 'propTools');

describe('the names of the lab scenarios', () => {
    const labels = buildDefaultLabScenarios().map(({ label }) => label);

    it('are stored in English and shown in the language of the reader', () => {
        expect(labels).toEqual([
            'Risk-scale',
            'Frequency-scale',
            'Group-split',
        ]);
        expect(labels.map((label) => labScenarioLabel(DUTCH, label))).toEqual([
            'Meer risico',
            'Meer trades',
            'Groepssplit',
        ]);
    });

    it.each(LOCALES)('come back unchanged from the %s form', (locale) => {
        const text = textIn(locale, 'propTools');
        for (const label of [...labels, 'New scenario', 'My own idea']) {
            expect(
                storedLabScenarioLabel(text, labScenarioLabel(text, label)),
            ).toBe(label);
        }
    });
});

import { describe, expect, it } from 'vitest';

import { RuleSource } from '~/lib/prop-calculator/advisor';

import { ENGINE_TEXT } from '../../../../stubs/engineText';

describe('RULE_SOURCE_LABEL', () => {
    it.each(Object.values(RuleSource))(
        'names %s by what the rule says, never by its Hard Rule number',
        (source) => {
            expect(
                ENGINE_TEXT.t(`advisor.rulebook.ruleSource.${source}`),
            ).not.toMatch(/hard rule/i);
        },
    );

    it('gives every source its own label', () => {
        const labels = Object.values(RuleSource).map((source) =>
            ENGINE_TEXT.t(`advisor.rulebook.ruleSource.${source}`),
        );
        expect(new Set(labels).size).toBe(labels.length);
    });
});

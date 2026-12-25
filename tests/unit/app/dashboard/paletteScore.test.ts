import { describe, expect, it } from 'vitest';

import { paletteScore } from '~/app/[locale]/(dashboard)/_components/paletteScore';

const PAGES: readonly (readonly [string, string])[] = [
    ['Payout planner', 'Prop calculator'],
    ['Multi-firm planner', 'Prop calculator'],
    ['Trading plans', 'Trade checklist'],
    ['Plan rules', 'Prop calculator'],
    ['Analysis', 'Prop calculator'],
    ['Oefeningen', 'Krachttraining'],
];

function found(search: string): string[] {
    return PAGES.map(([name, tool]) => ({
        name,
        score: paletteScore('', search, [name, tool]),
    }))
        .filter(({ score }) => score > 0)
        .toSorted((one, other) => other.score - one.score)
        .map(({ name }) => name);
}

describe('paletteScore', () => {
    it('puts names that start with the word first and drops the rest', () => {
        expect(found('plan')).toEqual([
            'Plan rules',
            'Trading plans',
            'Payout planner',
            'Multi-firm planner',
        ]);
        expect(found('pay')).toEqual(['Payout planner']);
    });

    it('finds a word inside a joined Dutch word, after the names that start with it', () => {
        const names = ['Payoutplanner', 'Planregels', 'Tradingplannen'];
        const scores = names.map((name) =>
            paletteScore('', 'plan', [name, 'Prop-calculator']),
        );
        expect(scores.every((score) => score > 0)).toBe(true);
        expect(Math.max(...scores)).toBe(scores[1]);
        expect(paletteScore('', 'an', ['Planregels', 'Regels'])).toBe(0);
    });

    it('finds the pages of a tool by the name of the tool', () => {
        expect(found('kracht oef')).toEqual(['Oefeningen']);
        expect(found('checklist')).toEqual(['Trading plans']);
    });
});

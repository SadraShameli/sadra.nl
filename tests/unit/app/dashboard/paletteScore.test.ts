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

    it('finds the pages of a tool by the name of the tool', () => {
        expect(found('kracht oef')).toEqual(['Oefeningen']);
        expect(found('checklist')).toEqual(['Trading plans']);
    });
});

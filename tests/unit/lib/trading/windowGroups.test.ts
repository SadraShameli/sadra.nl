import { describe, expect, it } from 'vitest';

import { type WindowGroup, windowGroupNames } from '~/lib/trading/windowGroups';

const PLANS = [
    { id: 'one', name: 'Morning plan' },
    { id: 'two', name: 'Evaluation' },
];

function group(key: string, label: string, planId: string): WindowGroup {
    return { key, label, planIds: [planId], start: '10:45' };
}

describe('windowGroupNames', () => {
    it('says the plan only for a name that occurs twice', () => {
        const names = windowGroupNames(
            [
                group('a', 'Late morning', 'one'),
                group('b', 'Late morning', 'two'),
                group('c', 'Afternoon', 'two'),
            ],
            PLANS,
        );
        expect([...names.values()]).toEqual([
            'Late morning (Morning plan)',
            'Late morning (Evaluation)',
            'Afternoon',
        ]);
    });

    it('adds the start when one plan moved its window', () => {
        const names = windowGroupNames(
            [
                group('a', 'Late morning', 'one'),
                { ...group('b', 'Late morning', 'one'), start: '11:00' },
            ],
            PLANS,
        );
        expect([...names.values()]).toEqual([
            'Late morning (Morning plan), 10:45',
            'Late morning (Morning plan), 11:00',
        ]);
    });
});

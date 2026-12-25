import { expect, it } from 'vitest';

import { distinctNames } from '~/app/[locale]/(dashboard)/profile/_components/sensor-hub/distinctNames';

it('adds the number only to names that occur more than once', () => {
    const names = distinctNames(
        [
            { id: 1, name: 'Rotterdam', number: 10_002 },
            { id: 2, name: 'Delft', number: 10_003 },
            { id: 3, name: 'Rotterdam', number: 10_006 },
        ],
        ({ number }) => number,
    );
    expect(names.values().toArray()).toEqual([
        'Rotterdam (#10002)',
        'Delft',
        'Rotterdam (#10006)',
    ]);
});

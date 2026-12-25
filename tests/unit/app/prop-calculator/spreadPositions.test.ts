import { expect, it } from 'vitest';

import { spreadPositions } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/spreadPositions';

it('leaves labels at their own point when they have room', () => {
    expect(spreadPositions([0, 54, 100], 20)).toEqual([0, 54, 100]);
});

it('moves close labels just far enough apart and keeps their order', () => {
    expect(spreadPositions([40, 45], 20)).toEqual([40, 60]);
    expect(spreadPositions([0, 92, 100], 20)).toEqual([0, 80, 100]);
});

it('spreads equal points and stays on the track', () => {
    expect(spreadPositions([0, 0, 0], 20)).toEqual([0, 20, 40]);
    expect(spreadPositions([100, 100, 100], 20)).toEqual([60, 80, 100]);
});

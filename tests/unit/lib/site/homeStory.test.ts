import { describe, expect, it } from 'vitest';

import { activeMetricAt } from '~/app/(app)/_components/home/sensor/sensorProgress';

describe('activeMetricAt', () => {
    it('walks through temperature, humidity and loudness', () => {
        expect([0, 0.41, 0.42, 0.65, 0.66, 1].map(activeMetricAt)).toEqual([
            0, 0, 1, 1, 2, 2,
        ]);
    });
});

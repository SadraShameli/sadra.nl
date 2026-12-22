import { describe, expect, it } from 'vitest';

import {
    createMovementTrain,
    gearOutline,
    MOVEMENT_GEAR_MODULE,
    pitchRadius,
} from '~/lib/site/stage/GearTrain';

const TINY_TURN = 0.001;

describe('GearTrain', () => {
    const train = createMovementTrain();
    const pairs = train.arbors
        .slice(1)
        .map((arbor, index) => ({ arbor, driver: train.arbors[index] }));

    it('places every pinion where its pitch circle touches the driving wheel', () => {
        for (const { arbor, driver } of pairs) {
            expect(driver).toBeDefined();
            if (driver === undefined) continue;
            expect(
                Math.hypot(arbor.x - driver.x, arbor.y - driver.y),
            ).toBeCloseTo(
                pitchRadius(MOVEMENT_GEAR_MODULE, driver.wheelTeeth) +
                    pitchRadius(MOVEMENT_GEAR_MODULE, arbor.pinionTeeth),
            );
        }
    });

    it('turns meshing arbors in opposite directions at the ratio of their teeth', () => {
        const before = train.angles(0);
        const after = train.angles(TINY_TURN);
        const turns = after.map((angle, index) => angle - (before[index] ?? 0));
        for (const [index, { arbor, driver }] of pairs.entries()) {
            const ratio = (turns[index + 1] ?? 0) / (turns[index] ?? 0);
            expect(ratio).toBeCloseTo(
                -(driver?.wheelTeeth ?? 0) / arbor.pinionTeeth,
            );
        }
    });

    it('draws one closed tooth profile per tooth', () => {
        const teeth = 24;
        const outline = gearOutline(MOVEMENT_GEAR_MODULE, teeth);
        const tip = Math.max(...outline.map(([x, y]) => Math.hypot(x, y)));
        expect(outline).toHaveLength(teeth * 6);
        expect(tip).toBeCloseTo(
            pitchRadius(MOVEMENT_GEAR_MODULE, teeth) + MOVEMENT_GEAR_MODULE,
        );
    });
});

import { describe, expect, it } from 'vitest';

import { GearDrive } from '~/lib/site/stage/GearDrive';
import { createMovementTrain } from '~/lib/site/stage/GearTrain';

const FRAME_SECONDS = 1 / 60;
const FULL_TURN = Math.PI * 2;

describe('GearDrive', () => {
    const train = createMovementTrain();
    const travels = [0, 0.02, -0.02, 0.4, -0.4, 0, -0.001];

    function turnsPerFrame(): number[][] {
        const drive = new GearDrive(train);
        let before = drive.angles();
        return travels.map((travel) => {
            const after = drive.advance(FRAME_SECONDS, travel);
            const turns = after.map(
                (angle, index) => angle - (before[index] ?? 0),
            );
            before = after;
            return turns;
        });
    }

    it('keeps every wheel turning its own way when the page scrolls back', () => {
        for (const turns of turnsPerFrame())
            expect(turns.map((turn) => Math.sign(turn))).toEqual([
                1, -1, 1, -1, 1,
            ]);
    });

    it('never skips half a tooth in one frame, which would look like reversing', () => {
        for (const turns of turnsPerFrame())
            for (const [index, turn] of turns.entries()) {
                const teeth = train.arbors[index]?.wheelTeeth ?? 0;
                expect((Math.abs(turn) * teeth) / FULL_TURN).toBeLessThan(0.5);
            }
    });
});

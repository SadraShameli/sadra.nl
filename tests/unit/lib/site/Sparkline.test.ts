import { describe, expect, it } from 'vitest';

import { EmptySparklineError, Sparkline } from '~/lib/site/Sparkline';

describe('Sparkline', () => {
    const line = new Sparkline('0,10 50,20 100,0', 100, 20);

    it('reads the height of the line between its points', () => {
        expect(line.heightShareAt(0)).toBe(0.5);
        expect(line.heightShareAt(0.25)).toBe(0.75);
        expect(line.heightShareAt(0.5)).toBe(1);
        expect(line.heightShareAt(1)).toBe(0);
    });

    it('stays on the line for a pointer outside the chart', () => {
        expect(line.heightShareAt(-3)).toBe(0.5);
        expect(line.heightShareAt(3)).toBe(0);
    });

    it('closes the area along the bottom edge', () => {
        expect(line.areaPoints).toBe('0,10 50,20 100,0 100,20 0,20');
    });

    it('rejects a line without points', () => {
        expect(() => new Sparkline('', 100, 20)).toThrow(EmptySparklineError);
    });
});

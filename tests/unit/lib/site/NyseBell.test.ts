import { describe, expect, it } from 'vitest';

import { MarketStatus, NyseBell } from '~/lib/site/NyseBell';

function statusAt(moment: string): MarketStatus {
    return new NyseBell(new Date(moment)).status;
}

describe('NyseBell', () => {
    it('reads New York time and opens during the session', () => {
        const bell = new NyseBell(new Date('2026-10-16T14:00:00Z'));

        expect([bell.hour, bell.minute, bell.second]).toEqual([10, 0, 0]);
        expect(bell.status).toBe(MarketStatus.Open);
    });

    it('stays closed before the opening bell on a weekday', () => {
        expect(statusAt('2026-10-19T13:29:59Z')).toBe(MarketStatus.Closed);
        expect(statusAt('2026-10-19T13:30:00Z')).toBe(MarketStatus.Open);
    });

    it('stays closed over the weekend', () => {
        expect(statusAt('2026-10-17T15:00:00Z')).toBe(MarketStatus.Closed);
        expect(statusAt('2026-10-18T15:00:00Z')).toBe(MarketStatus.Closed);
    });

    it('turns the hands to the New York time', () => {
        const bell = new NyseBell(new Date('2026-10-14T19:45:30Z'));

        expect(bell.hourHandDegrees).toBe(112.5);
        expect(bell.minuteHandDegrees).toBe(273);
        expect(bell.secondHandDegrees).toBe(180);
    });

    it('treats the closing bell itself as closed', () => {
        expect(statusAt('2026-10-14T19:59:59Z')).toBe(MarketStatus.Open);
        expect(statusAt('2026-10-14T20:00:00Z')).toBe(MarketStatus.Closed);
    });
});

import { motionValue } from 'framer-motion';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { HeroWatchFallback } from '~/app/[locale]/(app)/_components/home/hero/HeroWatchFallback';

class CurrentTimeReadDuringPrerenderError extends Error {
    constructor() {
        super('The current time was read while prerendering');
        this.name = 'CurrentTimeReadDuringPrerenderError';
    }
}

const RealDate = Date;

class PrerenderDate extends RealDate {
    static override now(): number {
        throw new CurrentTimeReadDuringPrerenderError();
    }

    constructor(...parts: [] | [Date | number | string]) {
        if (parts.length === 0) throw new CurrentTimeReadDuringPrerenderError();
        super(parts[0]);
    }
}

describe('HeroWatchFallback', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('never reads the current time while prerendering, so the homepage stays static', () => {
        vi.stubGlobal('Date', PrerenderDate);

        const html = renderToString(
            <HeroWatchFallback progress={motionValue(0)} />,
        );

        expect(html).toMatch(/NYSE (<!-- -->)?CLOSED/);
    });
});

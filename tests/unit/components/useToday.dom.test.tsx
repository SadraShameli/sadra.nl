import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { useToday } from '~/components/useToday';
import { localIsoDate } from '~/lib/localDate';

const seen: (Date | undefined)[] = [];

function Probe() {
    seen.push(useToday());
    return null;
}

it('moves on to the next day while the page stays open', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.useFakeTimers({ now: new Date(2026, 11, 24, 23, 57) });
    const root = createRoot(document.createElement('div'));
    act(() => root.render(<Probe />));
    const evening = seen.at(-1);
    act(() => {
        vi.advanceTimersByTime(2 * 60_000);
    });
    expect(seen.at(-1)).toBe(evening);
    act(() => {
        vi.advanceTimersByTime(2 * 60_000);
    });
    expect(seen.at(-1) && localIsoDate(seen.at(-1) ?? new Date(0))).toBe(
        '2026-12-25',
    );
    act(() => root.unmount());
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

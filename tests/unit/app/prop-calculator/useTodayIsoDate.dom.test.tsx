import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { PendingPage } from '~/components/PendingPage';

const MS_PER_MINUTE = 60_000;

function Harness({ seen }: { readonly seen: string[] }) {
    seen.push(useTodayIsoDate());
    return null;
}

function visibility(state: 'hidden' | 'visible') {
    Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => state,
    });
}

describe('useTodayIsoDate', () => {
    let root: Root;
    let container: HTMLElement;
    let seen: string[];

    function openAt(now: string) {
        vi.setSystemTime(new Date(now));
        act(() => {
            root.unmount();
        });
        root = createRoot(container);
        seen = [];
        act(() => {
            root.render(<Harness seen={seen} />);
        });
    }

    beforeEach(() => {
        vi.useFakeTimers({ now: new Date('2026-09-26T23:30:00Z') });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        visibility('visible');
        seen = [];
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<Harness seen={seen} />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.useRealTimers();
        vi.unstubAllGlobals();
        Reflect.deleteProperty(document, 'visibilityState');
    });

    it('starts on the current day', () => {
        expect(seen.at(-1)).toBe('2026-09-26');
    });

    it('moves to the next day at midnight without a remount', () => {
        act(() => {
            vi.advanceTimersByTime(31 * MS_PER_MINUTE);
        });
        expect(seen.at(-1)).toBe('2026-09-27');
    });

    it('keeps the day within the same day', () => {
        act(() => {
            vi.advanceTimersByTime(10 * MS_PER_MINUTE);
        });
        expect(new Set(seen)).toEqual(new Set(['2026-09-26']));
    });

    it('rolls over again at the next midnight', () => {
        act(() => {
            vi.advanceTimersByTime(31 * MS_PER_MINUTE);
        });
        act(() => {
            vi.advanceTimersByTime(24 * 60 * MS_PER_MINUTE);
        });
        expect(seen.at(-1)).toBe('2026-09-28');
    });

    it('resyncs when the tab becomes visible after the clock moved on', () => {
        vi.setSystemTime(new Date('2026-09-29T08:00:00Z'));
        act(() => {
            document.dispatchEvent(new Event('visibilitychange'));
        });
        expect(seen.at(-1)).toBe('2026-09-29');
    });

    it('resyncs when the window regains focus', () => {
        vi.setSystemTime(new Date('2026-09-29T08:00:00Z'));
        act(() => {
            window.dispatchEvent(new Event('focus'));
        });
        expect(seen.at(-1)).toBe('2026-09-29');
    });

    it('does not resync while the tab is hidden', () => {
        visibility('hidden');
        vi.setSystemTime(new Date('2026-09-29T08:00:00Z'));
        act(() => {
            document.dispatchEvent(new Event('visibilitychange'));
        });
        expect(seen.at(-1)).toBe('2026-09-26');
    });

    describe('in the Netherlands', () => {
        beforeEach(() => {
            vi.stubEnv('TZ', 'Europe/Amsterdam');
        });

        afterEach(() => {
            vi.unstubAllEnvs();
        });

        it('shows the Dutch day between Dutch midnight and midnight UTC', () => {
            openAt('2026-07-01T22:30:00Z');
            expect(seen.at(-1)).toBe('2026-07-02');
        });

        it('moves to the next day at Dutch midnight, also over a clock change', () => {
            openAt('2026-10-24T22:30:00Z');
            expect(seen.at(-1)).toBe('2026-10-25');
            act(() => {
                vi.advanceTimersByTime(24 * 60 * MS_PER_MINUTE);
            });
            expect(seen.at(-1)).toBe('2026-10-25');
            act(() => {
                vi.advanceTimersByTime(31 * MS_PER_MINUTE);
            });
            expect(seen.at(-1)).toBe('2026-10-26');
        });
    });

    it('reads no day inside a page that is held back', () => {
        const held: string[] = [];
        act(() => {
            root.render(
                <QueryClientProvider client={new QueryClient()}>
                    <PendingPage>
                        <Harness seen={held} />
                    </PendingPage>
                    <Harness seen={seen} />
                </QueryClientProvider>,
            );
        });
        act(() => {
            vi.advanceTimersByTime(31 * MS_PER_MINUTE);
        });
        expect(new Set(held)).toEqual(new Set(['']));
        expect(seen.at(-1)).toBe('2026-09-27');
    });

    it('stops listening after unmount', () => {
        const removed = vi.spyOn(window, 'removeEventListener');
        act(() => {
            root.unmount();
        });
        expect(removed).toHaveBeenCalledWith('focus', expect.any(Function));
        root = createRoot(container);
    });
});

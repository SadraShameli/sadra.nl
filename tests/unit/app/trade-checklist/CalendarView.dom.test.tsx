import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CalendarView } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/CalendarView';
import { type LightAssessment } from '~/lib/trading/analytics';

const TODAY = '2026-12-24';

function graded(
    createdAt: string,
    outcome: LightAssessment['outcome'],
    outcomeR: null | number = null,
): LightAssessment {
    return {
        createdAt,
        grade: 'B-',
        id: `${createdAt}-${String(outcome)}`,
        outcome,
        outcomeR,
        planId: 'plan',
        score: 66,
    };
}

const ROWS = [
    graded('2026-12-02T15:00:00Z', 'loss', -1),
    graded('2026-12-02T16:00:00Z', null),
    graded('2026-12-11T15:00:00Z', null),
    graded('2026-12-13T23:30:00Z', 'win', 2),
    graded('2026-11-05T15:00:00Z', 'win', 1),
];

describe('the trade calendar', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function render(month: string, assessments = ROWS): void {
        act(() => {
            root.render(
                <CalendarView
                    assessments={assessments}
                    month={month}
                    today={TODAY}
                />,
            );
        });
    }

    function day(date: string): Element | null {
        return container.querySelector(`a[href$="date=${CSS.escape(date)}"]`);
    }

    function arrow(name: string): Element | null {
        return container.querySelector(`[aria-label="${CSS.escape(name)}"]`);
    }

    it('names every trade of a day, also the open ones', () => {
        render('2026-12');
        expect(day('2026-12-02')?.textContent).toContain('1 loss, 1 open');
        expect(day('2026-12-02')?.getAttribute('aria-label')).toBe(
            '2 Dec 2026: 2 trades, 1 loss, 1 open, -1R, best grade B\u{2212}',
        );
        expect(day('2026-12-11')?.textContent).toContain('1 open');
        expect(day('2026-12-11')?.textContent).not.toContain('0R');
    });

    it('says on the phone that a day with a result still has an open trade', () => {
        render('2026-12');
        expect(
            day('2026-12-02')?.querySelector('[data-slot="day-open"]')
                ?.textContent,
        ).toBe('1 open');
        expect(
            day('2026-12-11')?.querySelector('[data-slot="day-open"]'),
        ).toBeNull();
    });

    it('keeps a trade of the weekend reachable from its week', () => {
        render('2026-12');
        expect(day('2026-12-13')?.textContent).toBe('Sun 13');
        expect(container.textContent).toContain('4 trades \u{B7} +1R in total');
    });

    it('marks today', () => {
        render('2026-12');
        expect(
            container.querySelector('[aria-current="date"]')?.textContent,
        ).toBe('24');
    });

    it('stops at the first month with trades and at this month', () => {
        render('2026-12');
        expect(arrow('Next month')?.matches(':disabled')).toBe(true);
        expect(arrow('Previous month')?.getAttribute('href')).toContain(
            'month=2026-11',
        );
        expect(container.textContent).not.toContain('Today');
        render('2026-11');
        expect(arrow('Previous month')?.matches(':disabled')).toBe(true);
        expect(arrow('Next month')?.getAttribute('href')).toContain(
            'month=2026-12',
        );
        expect(container.textContent).toContain('Today');
    });

    it('says that a month has no trades', () => {
        render('2026-12', [graded('2026-10-05T15:00:00Z', 'win', 1)]);
        expect(container.textContent).toContain('No trades this month.');
    });

    it('offers the checklist instead of zeros before the first trade', () => {
        render('2026-12', []);
        expect(container.querySelector('a')?.textContent).toBe(
            'Start the checklist',
        );
        expect(container.textContent).not.toContain('streak');
    });
});

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnalyticsDashboard } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AnalyticsDashboard';
import { DashboardPage } from '~/components/dashboard';
import { type LightAssessment } from '~/lib/trading/analytics';

const PLANS = [
    { id: 'one', name: 'One' },
    { id: 'two', name: 'Two' },
];

function graded(outcome: LightAssessment['outcome']): LightAssessment {
    return {
        createdAt: '2026-09-10T14:00:00Z',
        grade: 'A',
        id: String(outcome),
        outcome,
        outcomeR: null,
        planId: 'one',
        score: 90,
    };
}

describe('the trade analytics', () => {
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

    function render(
        assessments: LightAssessment[],
        plans: { id: string; name: string }[],
    ): string {
        act(() => {
            root.render(
                <DashboardPage
                    areActionsBesideTitle
                    description="Lead"
                    title="Analytics"
                >
                    <AnalyticsDashboard
                        assessments={assessments}
                        plans={plans}
                        unreadableCount={0}
                    />
                </DashboardPage>,
            );
        });
        return container.textContent;
    }

    it('offers the plan filter beside the title only with more than one plan', () => {
        expect(render([graded('win')], PLANS.slice(0, 1))).not.toContain(
            'All plans',
        );
        render([graded('win')], PLANS);
        expect(
            container.querySelector(':scope header [data-slot="page-actions"]')
                ?.textContent,
        ).toBe('All plans');
    });

    it('gives one message instead of empty charts while no trade has a result', () => {
        expect(render([graded(null)], PLANS)).toContain('No results yet');
        expect(container.querySelectorAll('[data-slot="empty"]')).toHaveLength(
            1,
        );
        expect(container.querySelector('.app-stat-strip')).toBeNull();
    });

    it('keeps every deviation within reach behind the five most common ones', () => {
        const deviations = [
            'entered-late',
            'chased-entry',
            'sized-up',
            'sized-down',
            'moved-stop-early',
            'moved-stop-to-be',
        ];
        const text = render(
            deviations.map((_, index) => ({
                ...graded('win'),
                executionDeviations: deviations.slice(0, index + 1),
                id: `trade-${String(index)}`,
            })),
            PLANS,
        );
        expect(text).not.toContain('Moved the stop to break-even');
        const showAll = [...container.querySelectorAll('button')].find(
            (button) => button.textContent === 'Show all 6',
        );
        act(() => showAll?.click());
        expect(container.textContent).toContain('Moved the stop to break-even');
    });
});

import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { ExecutionImpactPanel } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/analytics/ExecutionImpactPanel';
import { type LightAssessment } from '~/lib/trading/analytics';

function losses(
    hasFollowedPlan: boolean,
    outcomeR: null | number,
): LightAssessment[] {
    return Array.from({ length: 3 }, (_, index) => ({
        createdAt: new Date('2026-12-22T15:00:00Z'),
        followedPlan: hasFollowedPlan,
        grade: 'B',
        id: String(index),
        outcome: 'loss',
        outcomeR,
        planId: null,
        score: 75,
    }));
}

it('leaves the average out when no result has an R', () => {
    const markup = renderToStaticMarkup(
        <ExecutionImpactPanel
            assessments={[...losses(true, null), ...losses(false, -1)]}
        />,
    );
    expect(markup).toContain('3 trades');
    expect(markup).toContain('-1R on average');
    expect(markup).not.toMatch(/[^-1]0(?:\.00)?R on average/u);
});

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import {
    AnalyticsDashboard,
    PendingAnalytics,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AnalyticsDashboard';
import { PendingCalendar } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/CalendarView';
import { PendingChecklist } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/ChecklistShell';
import { PendingJournal } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/JournalView';
import { PendingPrep } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/PrepView';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { type LightAssessment } from '~/lib/trading/analytics';

import { assessment } from './assessmentFixture';

vi.mock('~/lib/trading/actions', () => ({}));
vi.mock('next/navigation', () => ({
    useRouter: () => ({ refresh: vi.fn() }),
}));

const ANALYZED: LightAssessment = {
    actualRiskTaken: null,
    componentScores: assessment().result.componentScores,
    createdAt: new Date('2026-09-10T14:00:00Z'),
    executionDeviations: null,
    followedPlan: null,
    grade: 'A',
    id: 'analyzed',
    outcome: 'win',
    outcomeR: 1,
    planId: 'plan',
    planSnapshotWindows: [],
    score: 90,
    setupType: null,
    windowId: null,
};

function firstPaint(screen: ReactNode): HTMLElement {
    const page = document.createElement('div');
    page.innerHTML = renderToString(
        <NavigationBlockerProvider>
            <QueryClientProvider client={new QueryClient()}>
                {screen}
            </QueryClientProvider>
        </NavigationBlockerProvider>,
    );
    return page;
}

describe('the checklist screens before their data', () => {
    it.each([
        {
            name: 'checklist',
            screen: <PendingChecklist />,
            texts: [
                'Active plan',
                'Edit plan',
                'Step 1 of 9',
                'State of mind',
                'Next',
                'Recent',
                'Newest',
                'Delete all',
            ],
        },
        {
            name: 'journal',
            screen: <PendingJournal />,
            texts: ['Assessments', 'All windows', 'All plans', 'Score'],
        },
        {
            name: 'prep',
            screen: <PendingPrep />,
            texts: [
                'Today’s prep',
                'Done today',
                'Key price levels marked',
                'Notes',
                'Save prep',
            ],
        },
        {
            name: 'calendar',
            screen: <PendingCalendar />,
            texts: ['Trading days', 'Mon', 'Sun'],
        },
        {
            name: 'analytics',
            screen: <PendingAnalytics />,
            texts: [
                'All plans',
                'Trades graded',
                'Total result over time (R)',
                'Wins, losses and break-even',
                'Win rate per grade',
                'Followed plan',
            ],
        },
    ])('shows the real frame of the $name screen', ({ screen, texts }) => {
        const page = firstPaint(screen);
        for (const text of texts) expect(page.textContent).toContain(text);
        expect(
            page.querySelectorAll('[data-slot="skeleton"]').length,
        ).toBeGreaterThan(0);
        expect(page.querySelector('[data-slot="empty"]')).toBeNull();
    });

    it('claims no score, count or month that is not known yet', () => {
        expect(firstPaint(<PendingPrep />).textContent).not.toContain('0 / 7');
        const checklist = firstPaint(<PendingChecklist />);
        for (const reserved of checklist.querySelectorAll('.invisible'))
            reserved.remove();
        expect(checklist.textContent).not.toContain('0 assessments');
        const calendar = firstPaint(<PendingCalendar />).textContent;
        expect(calendar).not.toMatch(/\d/u);
        expect(calendar).not.toContain('Invalid');
    });

    it('keeps the line of the history limit free without showing it', () => {
        const reserved = firstPaint(<PendingChecklist />).querySelector(
            ':scope .app-trade-checklist__history .invisible',
        );
        expect(reserved?.textContent).toContain('newest 50 assessments');
    });

    it('gives a placeholder its own line inside a flex row, so the row is as high as with a value', () => {
        const rows = firstPaint(<PendingAnalytics />).querySelectorAll(
            ':scope .app-trade-checklist__outcome-distribution li > div:first-child, :scope .app-trade-checklist__deviations-list li',
        );
        expect(rows.length).toBeGreaterThan(0);
        for (const row of rows)
            expect(
                row.querySelector(':scope > [data-slot="skeleton"]'),
            ).toBeNull();
    });

    it('keeps the plan filter that was there while loading when there is only one plan', () => {
        const page = firstPaint(
            <AnalyticsDashboard
                assessments={[ANALYZED]}
                plans={[{ id: 'plan', name: 'Only plan' }]}
                unreadableCount={0}
            />,
        );
        expect(page.textContent).toContain('All plans');
    });

    it('paints the first step at once instead of fading it in', () => {
        const step = firstPaint(<PendingChecklist />).querySelector(
            '#mental-hesitation',
        );
        expect(step).not.toBeNull();
        expect(step?.closest('[style*="opacity:0"]')).toBeNull();
    });
});

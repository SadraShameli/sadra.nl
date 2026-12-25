import { act } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    OverviewView,
    PendingOverview,
} from '~/app/[locale]/(dashboard)/profile/_components/overview/OverviewView';
import { AttentionKind, type ProfileOverview } from '~/lib/dashboard';
import { Locale } from '~/lib/i18n/Locale';
import { usdCents } from '~/lib/prop-accounts/core';

import { withPageMessages } from '../../../../stubs/withMessages';
import {
    assessment,
    record,
    workout,
} from '../../../lib/dashboard/overviewFixtures';

const NOW = new Date(2026, 11, 23, 14, 0);

const router = vi.hoisted(() => ({ refresh: vi.fn<() => void>() }));

vi.mock('next/navigation', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useRouter: () => router,
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/lifting/_components/StartWorkoutButton',
    () => ({
        StartWorkoutButton: () => <button type="button">Start workout</button>,
    }),
);

vi.mock(
    '~/components/PendingPage',
    () => import('../../../../stubs/pendingPage'),
);

const PREP = {
    date: '2026-12-23',
    openChecks: [
        'keyLevelsMarked',
        'economicEventsChecked',
        'mentalCheckIn',
        'setupPlanWritten',
    ],
    totalChecks: 7,
} satisfies ProfileOverview['prep'];

const FULL: ProfileOverview = {
    assessments: [
        assessment({ createdAt: new Date(2026, 11, 23, 9, 35), id: 'win' }),
        assessment({
            createdAt: new Date(2026, 11, 22, 9, 45),
            executionDeviations: ['entered-late'],
            followedPlan: false,
            grade: 'B',
            id: 'loss',
            outcome: 'loss',
            outcomeR: -1,
        }),
    ],
    attention: [
        {
            at: new Date(2026, 11, 22, 16, 5),
            count: 2,
            grade: 'B+',
            kind: AttentionKind.MissingOutcome,
        },
    ],
    isPlanToReview: false,
    payouts: [
        {
            accountLabel: 'Funded 50K',
            cents: usdCents(135_000),
            paidOn: '2026-12-22',
        },
    ],
    prep: PREP,
    program: { day: 3, name: '5/3/1 BBB', week: 5 },
    propAccounts: { active: 1, stages: '1 Funded' },
    record: record(),
    unitWeight: 'kg',
    workouts: [
        workout({
            endedAt: new Date(2026, 11, 23, 8, 20),
            startedAt: new Date(2026, 11, 23, 7, 5),
        }),
    ],
};

const EMPTY: ProfileOverview = {
    assessments: [],
    attention: [],
    isPlanToReview: true,
    payouts: [],
    prep: null,
    program: null,
    propAccounts: { active: 0, stages: '' },
    record: null,
    unitWeight: 'kg',
    workouts: [],
};

function skeletons(within: ParentNode): number {
    return within.querySelectorAll('[data-slot="skeleton"]').length;
}

describe('OverviewView', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.useFakeTimers({ now: NOW });
        router.refresh.mockClear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    function show(overview: ProfileOverview): string {
        act(() => root.render(<OverviewView overview={overview} />));
        return container.textContent;
    }

    function showInDutch(overview: ProfileOverview): string {
        act(() =>
            root.render(
                withPageMessages(
                    Locale.Dutch,
                    ['profile', 'tradeChecklist'],
                    <OverviewView overview={overview} />,
                ),
            ),
        );
        return container.textContent;
    }

    function chooseChart(label: string): string {
        const control = [
            ...container.querySelectorAll<HTMLElement>('[role="radio"]'),
        ].find((element) => element.textContent === label);
        if (control === undefined) throw new Error(`No chart "${label}"`);
        act(() => control.click());
        return container.textContent;
    }

    it('keeps the title and headings on screen while the data loads', () => {
        act(() => root.render(<PendingOverview />));
        for (const expected of [
            'Overview',
            'Last 28 days',
            'Win rate',
            'Paid out',
            'To do',
            'Lifting',
            'Result per day',
            'Latest trades',
        ]) {
            expect(container.textContent).toContain(expected);
        }
        expect(skeletons(container)).toBeGreaterThan(0);
        for (const wrong of ['$0', 'Nothing to do', 'No trades yet', '1970']) {
            expect(container.textContent).not.toContain(wrong);
        }
    });

    it('leaves every local time out of the server HTML', () => {
        const html = renderToString(<OverviewView overview={FULL} />);
        expect(html).toContain('Result per day');
        expect(html).not.toContain('23 Dec');
        expect(html).not.toContain('09:35');
    });

    it('hydrates the server HTML without a mismatch', () => {
        const view = <OverviewView overview={FULL} />;
        const host = document.createElement('div');
        host.innerHTML = renderToString(view);
        const onRecoverableError = vi.fn();
        act(() => {
            root.unmount();
            root = hydrateRoot(host, view, { onRecoverableError });
        });
        expect(onRecoverableError).not.toHaveBeenCalled();
        expect(host.textContent).toContain('Wednesday 23 Dec 2026');
    });

    it('shows the numbers of the period', () => {
        const text = show(FULL);
        for (const expected of [
            '+1R2 trades',
            '50%1 of 2 trades',
            '11 Funded',
            '$1,350Last one on 22 Dec from Funded 50K',
            '120 sets',
        ]) {
            expect(text).toContain(expected);
        }
    });

    it('lists what needs doing and what was lifted', () => {
        const text = show(FULL);
        expect(text).toContain('3 of 7 doneToday');
        expect(text).toContain('Record 2 outcomes');
        expect(text).toContain('Week 5, day 3');
        expect(text).toContain('20 sets, 1 h 15 min');
        expect(text).toContain('92.5 kg for 5 reps');
    });

    it('links a traded day to its trades', () => {
        show(FULL);
        const day = container.querySelector('a[aria-label="22 Dec: -1R"]');
        expect(day?.getAttribute('href')).toBe(
            '/profile/trade-checklist/journal?date=2026-12-22',
        );
    });

    it('opens a day whose trades have no result in R yet', () => {
        show({
            ...FULL,
            assessments: [
                assessment({
                    createdAt: new Date('2026-12-22T15:00:00Z'),
                    outcome: null,
                    outcomeR: null,
                }),
            ],
        });
        const day = container.querySelector(
            'a[aria-label="22 Dec: 1 trade without a result in R"]',
        );
        expect(day?.getAttribute('href')).toBe(
            '/profile/trade-checklist/journal?date=2026-12-22',
        );
    });

    it('writes the time of a trade in New York time, like the checklist', () => {
        const text = show({
            ...FULL,
            assessments: [
                assessment({ createdAt: new Date('2026-12-23T02:30:00Z') }),
            ],
        });
        expect(text).toContain('22 Dec, 21:30 ET');
        expect(text).toContain('Latest: B+ trade at 11:05 ET');
    });

    it('names an older prep day and asks for the new one', () => {
        show(FULL);
        expect(router.refresh).not.toHaveBeenCalled();
        const text = show({ ...FULL, prep: { ...PREP, date: '2026-12-22' } });
        expect(text).toContain('3 of 7 done22 Dec');
        expect(router.refresh).toHaveBeenCalledTimes(1);
    });

    it('drops finished prep from the list', () => {
        const text = show({
            ...FULL,
            attention: [],
            prep: { ...PREP, openChecks: [] },
        });
        expect(text).not.toContain('Finish your preparation');
        expect(text).toContain('Nothing to do');
    });

    it('switches the chart', () => {
        expect(show(FULL)).toContain('R is your risk per trade.');
        expect(chooseChart('Plan followed')).toContain(
            'Most common deviation: Entered late.',
        );
        expect(chooseChart('Workouts')).toContain('20 sets in this period.');
    });

    it('reads in Dutch on the Dutch site', () => {
        const text = showInDutch(FULL);
        for (const expected of [
            'Woensdag 23 dec 2026: je trading en training.',
            '3 van 7 gedaan',
            '92,5 kg voor 5 herhalingen',
        ]) {
            expect(text).toContain(expected);
        }
    });

    it('gives a new account its first steps and no figures', () => {
        const text = show(EMPTY);
        for (const expected of [
            'Welcome. Start with the first step under To do.',
            'Review your starter plan',
            'No workouts yetYour workouts and records appear here.Start workout',
            'No trades yet',
            'Start checklist',
        ]) {
            expect(text).toContain(expected);
        }
        for (const wrong of [
            'NaN',
            'Win rate',
            'Paid out',
            'Result per day',
            'Progress',
            'Last 28 days',
        ]) {
            expect(text).not.toContain(wrong);
        }
        expect(skeletons(container)).toBe(0);
    });

    it('shows the figures and charts of lifting only when there are no trades', () => {
        const text = show({
            ...EMPTY,
            workouts: FULL.workouts,
        });
        expect(text).toContain('Progress');
        expect(text).toContain('Workouts');
        expect(text).not.toContain('Win rate');
        expect(text).not.toContain('Result per day');
        expect(container.querySelector('[role="radio"]')).toBeNull();
    });

    it('asks to look at the starter plan next to the preparation', () => {
        expect(show(FULL)).not.toContain('Review your starter plan');
        const text = show({ ...FULL, isPlanToReview: true });
        expect(text).toContain('Review your starter plan');
        expect(text).toContain('Finish your preparation');
        expect(
            container.querySelector('a[href="/profile/trading-plans"]'),
        ).not.toBeNull();
    });
});

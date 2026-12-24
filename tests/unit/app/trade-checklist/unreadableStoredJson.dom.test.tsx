import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import { chooseRowAction } from '../../components/rowActionsMenu';
import { type FakeRow, readTable } from '../../server/fakeDatabase';
import { resolveServerTree } from '../resolveServerTree';
import { assessment } from './assessmentFixture';

const USER_ID = 'trader';
const NOW = new Date('2026-09-15T14:00:00Z');
const DETAILS_UNREADABLE = 'Some details could not be read';

const fake = vi.hoisted(() => ({
    assessments: [] as Record<string, unknown>[],
    plans: [] as Record<string, unknown>[],
    preparations: [] as Record<string, unknown>[],
}));

vi.mock('framer-motion', async () => {
    const { motionStub } = await import('../motionStub');
    return motionStub;
});
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('next/navigation', () => ({
    unstable_rethrow: vi.fn(),
    usePathname: () => '/profile/trade-checklist',
    useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));
vi.mock('~/lib/auth/guards', () => ({
    requireSessionUser: () => Promise.resolve({ id: USER_ID }),
}));
vi.mock('~/lib/trading/loadGradeTallies', () => ({
    loadGradeTallies: () => Promise.resolve({}),
}));
vi.mock('~/lib/trading/actions', () => ({}));
vi.mock('~/server/db', async () => {
    const { createFakeDatabase } = await import('../../server/fakeDatabase');
    const trading = await import('~/server/db/schemas/trading');
    const { database } = createFakeDatabase((query) => {
        const table = readTable(query) ?? '';
        if (table.endsWith('trade_assessment')) return fake.assessments;
        return table.endsWith('trading_plan') ? fake.plans : fake.preparations;
    });
    return { ...trading, db: database };
});

const { default: AnalyticsPage } =
    await import('~/app/[locale]/(dashboard)/profile/trade-checklist/analytics/page');
const { default: CalendarPage } =
    await import('~/app/[locale]/(dashboard)/profile/trade-checklist/calendar/page');
const { default: JournalPage } =
    await import('~/app/[locale]/(dashboard)/profile/trade-checklist/journal/page');
const { default: ChecklistPage } =
    await import('~/app/[locale]/(dashboard)/profile/trade-checklist/page');
const { default: PrepPage } =
    await import('~/app/[locale]/(dashboard)/profile/trade-checklist/prep/page');

function assessmentRow(id: string, overrides: FakeRow = {}): FakeRow {
    const row = assessment();
    return {
        actual_risk_taken: null,
        answers: row.answers,
        created_at: '2026-09-10T14:00:00.000Z',
        execution_deviations: null,
        followed_plan: true,
        grade: 'A',
        id,
        outcome: 'win',
        outcome_notes: null,
        outcome_r: 2,
        outcome_recorded_at: null,
        plan_id: null,
        plan_snapshot: row.planSnapshot,
        recommendation: row.recommendation,
        result: row.result,
        score: 91,
        user_id: USER_ID,
        ...overrides,
    };
}

function planRow(overrides: FakeRow = {}): FakeRow {
    return {
        config: DEFAULT_PLAN,
        created_at: '2026-09-01T08:00:00.000Z',
        id: '00000000-0000-4000-8000-000000000001',
        is_active: true,
        name: 'Funded',
        sort_order: 0,
        updated_at: '2026-09-02T08:00:00.000Z',
        user_id: USER_ID,
        ...overrides,
    };
}

function preparationRow(checks: unknown): FakeRow {
    return {
        checks,
        created_at: '2026-09-15T08:00:00.000Z',
        date: '2026-09-15',
        id: '00000000-0000-4000-8000-000000000009',
        notes: 'Watch the open',
        plan_id: null,
        score: 100,
        updated_at: '2026-09-15T08:00:00.000Z',
        user_id: USER_ID,
    };
}

const { state: _state, ...ANSWERS_WITHOUT_STATE } = assessment().answers;

const BAD_ROWS: readonly [string, FakeRow][] = [
    ['empty answers', { answers: {} }],
    ['answers that are null', { answers: null }],
    ['older answers', { answers: ANSWERS_WITHOUT_STATE }],
    ['an empty result', { result: {} }],
    ['an empty plan snapshot', { plan_snapshot: {} }],
    ['an unknown deviation', { execution_deviations: ['from-2024'] }],
];

describe('trade checklist pages with one unreadable stored row', () => {
    let container: HTMLDivElement;
    let root: Root;

    async function render(page: ReactNode) {
        const tree = await resolveServerTree(page);
        act(() => {
            root.render(
                <NavigationBlockerProvider>{tree}</NavigationBlockerProvider>,
            );
        });
    }

    beforeEach(() => {
        vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        fake.assessments = [];
        fake.plans = [planRow()];
        fake.preparations = [];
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
        vi.useRealTimers();
    });

    describe.each(BAD_ROWS)('%s', (_name, bad) => {
        beforeEach(() => {
            fake.assessments = [
                assessmentRow('good-row'),
                assessmentRow('bad-row', {
                    grade: 'C',
                    outcome: 'loss',
                    outcome_r: -1,
                    score: 55,
                    ...bad,
                }),
            ];
        });

        it('counts in the calendar', async () => {
            await render(
                CalendarPage({
                    params: Promise.resolve({ locale: 'en' }),
                    searchParams: Promise.resolve({ month: '2026-09' }),
                }),
            );
            expect(container.textContent).toContain('2 trades');
        });

        it('is listed in the journal and opens with a notice', async () => {
            await render(JournalPage());
            expect(container.textContent).toContain('2 of 2 assessments');
            const menus = container.querySelectorAll(
                ':scope tbody [aria-haspopup="menu"]',
            );
            expect(menus).toHaveLength(2);
            const label = menus[1]
                ?.getAttribute('aria-label')
                ?.replace(/^Actions for /, '');
            chooseRowAction(label ?? '', 'View');
            const dialog = document.querySelector('[role="dialog"]');
            expect(dialog?.textContent).toContain(DETAILS_UNREADABLE);
            expect(dialog?.textContent).not.toContain('Not scored');
        });

        it('counts in the analytics, which say what is missing', async () => {
            await render(AnalyticsPage());
            expect(container.textContent).toContain('50%');
            expect(container.textContent).toContain(
                'The stored details of 1 assessment could not be read in full',
            );
        });

        it('is listed on the checklist page and opens with a notice', async () => {
            await render(ChecklistPage());
            const rows = container.querySelectorAll<HTMLButtonElement>(
                '.app-trade-checklist__history-item',
            );
            expect(rows).toHaveLength(2);
            act(() => {
                rows[1]?.click();
            });
            expect(
                document.querySelector('[role="dialog"]')?.textContent,
            ).toContain(DETAILS_UNREADABLE);
            expect(
                document.querySelector('[role="dialog"]')?.textContent,
            ).toContain('Edit outcome');
        });
    });

    it('opens the calendar on the month in the time zone of the plan', async () => {
        vi.setSystemTime(new Date('2026-10-01T02:00:00Z'));
        await render(
            CalendarPage({
                params: Promise.resolve({ locale: 'en' }),
                searchParams: Promise.resolve({}),
            }),
        );
        expect(container.textContent).toContain('Sep 2026');
    });

    it('says when older assessments are left out of the recent list', async () => {
        fake.assessments = Array.from({ length: 50 }, (_, index) =>
            assessmentRow(`row-${index}`),
        );
        await render(ChecklistPage());
        expect(container.textContent).toContain(
            'Only the newest 50 assessments are listed.',
        );
        fake.assessments = fake.assessments.slice(1);
        await render(ChecklistPage());
        expect(container.textContent).not.toContain('are listed.');
    });

    it('opens the checklist with a plan whose settings are incomplete and says so', async () => {
        const { windows: _windows, ...config } = DEFAULT_PLAN;
        fake.plans = [planRow({ config })];
        await render(ChecklistPage());
        expect(container.textContent).toContain('Funded');
        expect(container.textContent).toContain(
            'The default time windows are used instead',
        );
    });

    it.each([
        ['null', null],
        ['older', { htfBiasConfirmed: true }],
    ])(
        'opens the prep page with %s checks and says so',
        async (_name, checks) => {
            fake.preparations = [preparationRow(checks)];
            await render(PrepPage());
            expect(container.querySelector('textarea')?.value).toBe(
                'Watch the open',
            );
            expect(container.textContent).toContain(
                'Some checks of this day could not be read',
            );
        },
    );
});

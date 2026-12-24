import { act } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OverviewView } from '~/app/[locale]/(dashboard)/profile/_components/overview/OverviewView';
import {
    ActivityKind,
    AttentionKind,
    type OverviewAssessment,
    type OverviewWorkout,
    type ProfileOverview,
} from '~/lib/dashboard';
import { Locale } from '~/lib/i18n/Locale';

import { withPageMessages } from '../../../../stubs/withMessages';

const NOW = new Date(2026, 11, 23, 14, 0);

const router = vi.hoisted(() => ({ refresh: vi.fn<() => void>() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

const FOLLOWED: OverviewAssessment = {
    createdAt: new Date(2026, 11, 23, 9, 35),
    executionDeviations: [],
    followedPlan: true,
    grade: 'A-',
    id: 'followed',
    outcome: 'win',
};

const DEVIATED: OverviewAssessment = {
    createdAt: new Date(2026, 11, 22, 9, 45),
    executionDeviations: ['entered-late'],
    followedPlan: false,
    grade: 'B',
    id: 'deviated',
    outcome: 'loss',
};

const LEG_DAY: OverviewWorkout = {
    endedAt: new Date(2026, 11, 23, 8, 20),
    id: 'leg-day',
    name: 'Leg day',
    setCount: 20,
    startedAt: new Date(2026, 11, 23, 7, 5),
};

const RECORD = {
    achievedAt: new Date(2026, 11, 21, 18),
    exerciseName: 'Bench press',
    exerciseSlug: 'bench-press',
    id: 'record',
    reps: 5,
    weightKg: 92.5,
};

const FULL: ProfileOverview = {
    activity: [
        {
            assessment: FOLLOWED,
            at: FOLLOWED.createdAt,
            kind: ActivityKind.Assessment,
        },
    ],
    assessments: [FOLLOWED, DEVIATED],
    attention: [
        {
            at: new Date(2026, 11, 22, 16, 5),
            count: 2,
            grade: 'B+',
            kind: AttentionKind.MissingOutcome,
        },
    ],
    prep: {
        date: '2026-12-23',
        openChecks: [
            'keyLevelsMarked',
            'economicEventsChecked',
            'mentalCheckIn',
            'setupPlanWritten',
        ],
        planName: 'Funded plan',
        totalChecks: 7,
    },
    records: [RECORD],
    totals: {
        devices: 3,
        propAccounts: 4,
        sessions: 1,
        tradingPlans: 3,
        workouts: 148,
    },
    unitWeight: 'kg',
    workouts: [LEG_DAY],
};

const EMPTY: ProfileOverview = {
    activity: [],
    assessments: [],
    attention: [],
    prep: null,
    records: [],
    totals: {
        devices: null,
        propAccounts: 0,
        sessions: 1,
        tradingPlans: 0,
        workouts: 0,
    },
    unitWeight: 'kg',
    workouts: [],
};

describe('OverviewView', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.useFakeTimers({ now: NOW });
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

    function showInDutch(overview: ProfileOverview): string {
        act(() =>
            root.render(
                withPageMessages(
                    Locale.Dutch,
                    ['profile', 'tradeChecklist'],
                    <OverviewView
                        isAdmin
                        name="Ada Lovelace"
                        overview={overview}
                    />,
                ),
            ),
        );
        return container.textContent;
    }

    function show(overview: ProfileOverview, isAdmin = true): string {
        act(() =>
            root.render(
                <OverviewView
                    isAdmin={isAdmin}
                    name="Ada Lovelace"
                    overview={overview}
                />,
            ),
        );
        return container.textContent;
    }

    function choose(role: string, label: string): string {
        const control = [
            ...container.querySelectorAll<HTMLElement>(
                `[role="${CSS.escape(role)}"]`,
            ),
        ].find((element) => element.textContent === label);
        if (control === undefined) throw new Error(`No ${role} "${label}"`);
        act(() => {
            control.dispatchEvent(
                new MouseEvent('mousedown', { bubbles: true, button: 0 }),
            );
            control.click();
        });
        return container.textContent;
    }

    it('leaves every local time out of the server HTML', () => {
        const html = renderToString(
            <OverviewView isAdmin name="Ada" overview={FULL} />,
        );
        expect(html).toContain('Loading your overview');
        expect(html).not.toContain('Good ');
        expect(html).not.toContain('23 Dec');
    });

    it('hydrates the server HTML without a mismatch', () => {
        const view = <OverviewView isAdmin name="Ada" overview={FULL} />;
        const host = document.createElement('div');
        host.innerHTML = renderToString(view);
        const onRecoverableError = vi.fn();
        act(() => {
            root.unmount();
            root = hydrateRoot(host, view, { onRecoverableError });
        });
        expect(onRecoverableError).not.toHaveBeenCalled();
        expect(host.textContent).toContain('Good afternoon, Ada');
    });

    it('greets, then follows the clock', () => {
        expect(show(FULL)).toContain('Good afternoon, Ada');
        act(() => {
            vi.setSystemTime(new Date(2026, 11, 23, 18, 0));
            vi.advanceTimersByTime(5000);
        });
        expect(container.textContent).toContain('Good evening, Ada');
    });

    it('shows at most three open checks and the right counts', () => {
        const text = show(FULL);
        expect(text).toContain('4 checks left');
        expect(text).toContain('3 of 7 done today.');
        expect(text).toContain('Mental check-in');
        expect(text).not.toContain('Setup plan written');
        expect(text).toContain('Record 2 outcomes');
        expect(text).toContain('1 active session');
    });

    it('names an older prep day and asks for the new one', () => {
        router.refresh.mockClear();
        show(FULL);
        expect(router.refresh).not.toHaveBeenCalled();
        const { prep } = FULL;
        if (prep === null) throw new TypeError('the sample has a prep');
        const text = show({ ...FULL, prep: { ...prep, date: '2026-12-22' } });
        expect(text).toContain('3 of 7 done for 22 Dec.');
        expect(router.refresh).toHaveBeenCalledTimes(1);
    });

    it('shows finished prep', () => {
        const text = show({
            ...FULL,
            prep: {
                date: '2026-12-23',
                openChecks: [],
                planName: 'Funded plan',
                totalChecks: 7,
            },
        });
        expect(text).toContain('Ready for the open');
        expect(text).toContain('7 of 7 done today.');
        expect(text).toContain('View prep');
    });

    it('switches day and filter', () => {
        const today = show(FULL);
        expect(today).toContain('1 trade assessed, 1 workout');
        expect(choose('radio', 'Lifting')).not.toContain('Assessment, 09:35');
        const hidden = choose('tab', 'Tue 22');
        expect(hidden).toContain('No workouts this day');
        expect(hidden).toContain('Hidden by the filter: 1 trade assessed.');
        expect(hidden).not.toContain('Nothing logged');
        expect(choose('tab', 'Mon 21')).toContain('Choose another day.');
        choose('tab', 'Tue 22');
        expect(choose('radio', 'All')).toContain('Assessment, 09:45');
    });

    it('switches activity to PRs', () => {
        show(FULL);
        expect(choose('radio', 'PRs')).toContain('92.5 kg for 5 reps');
    });

    it('describes the bars in text and lists deviations', () => {
        const text = show(FULL);
        expect(text).toContain('50%');
        expect(text).toContain('Tue 22: 0 of 1 followed the plan');
        expect(text).toContain('Mon 21: no trades');
        expect(text).toContain('Entered late1 trade');
        expect(choose('radio', '28 days')).toContain('Week from 17 Dec');
    });

    it('reads in Dutch on the Dutch site', () => {
        const text = showInDutch(FULL);
        for (const expected of [
            'Goedemiddag, Ada',
            'woensdag 23 dec. 2026',
            'Nog 4 checks',
            'Vandaag 3 van de 7 gedaan.',
            'Belangrijke niveaus gemarkeerd',
            '2 resultaten vastleggen',
            'Laatste: beoordeling B+ om 16:05',
            'Beoordeling met cijfer A-',
            '1 trade beoordeeld, 1 training',
            'Bij 1 van de 2 trades het plan gevolgd',
            'di 22: bij 0 van de 1 het plan gevolgd',
            'ma 21: geen trades',
            'Te laat ingestapt1 trade',
            '1 actieve sessie',
        ]) {
            expect(text).toContain(expected);
        }
        expect(choose('radio', 'PR’s')).toContain('92,5 kg voor 5 reps');
        expect(choose('radio', '28 dagen')).toContain('Week vanaf 17 dec.');
        const hidden = choose('tab', 'di 22');
        expect(hidden).toContain('di 22');
        expect(choose('radio', 'Krachttraining')).toContain(
            'Verborgen door het filter: 1 trade beoordeeld.',
        );
    });

    it('shows calm empty states in Dutch', () => {
        const text = showInDutch(EMPTY);
        for (const expected of [
            'Nog geen tradingplan',
            'Alles bijgewerkt',
            'Niets gelogd',
            'Nog geen activiteit',
            'Geen trades in deze periode',
        ]) {
            expect(text).toContain(expected);
        }
    });

    it('shows calm empty states without a division by zero', () => {
        const text = show(EMPTY, false);
        for (const expected of [
            'No trading plan yet',
            'All caught up',
            'Nothing logged',
            'No activity yet',
            'No trades in this range',
        ]) {
            expect(text).toContain(expected);
        }
        expect(text).not.toContain('NaN');
        expect(text).not.toContain('Devices');
        expect(text).not.toContain('Email subscriptions');
        expect(choose('radio', 'PRs')).toContain('No PRs yet');
    });
});

import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { DailyPreparationRow } from '~/lib/schemas/tradingRows';
import type { TradingPlanRow } from '~/lib/trading/types';

import { ChecklistShell } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/ChecklistShell';
import { PrepView } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/PrepView';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { DEFAULT_PLAN, DEFAULT_WINDOWS } from '~/lib/trading/defaults';

import { typeInto } from '../../components/formDialog';
import { assessment } from './assessmentFixture';

const actions = vi.hoisted(() => ({
    setActiveTradingPlan: vi.fn(() => Promise.resolve()),
}));

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));

vi.mock('framer-motion', async () => {
    const { motionStub } = await import('../motionStub');
    return motionStub;
});
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('next/navigation', () => ({
    unstable_rethrow: vi.fn(),
    useRouter: () => router,
}));
vi.mock('~/lib/trading/actions', () => actions);

const AT = new Date('2026-10-01T00:00:00Z');
const TODAY = '2026-10-15';
const PAST_PREP: DailyPreparationRow = {
    checks: {
        accountRiskReset: true,
        economicEventsChecked: true,
        htfBiasConfirmed: true,
        journalReviewed: false,
        keyLevelsMarked: true,
        mentalCheckIn: false,
        setupPlanWritten: false,
    },
    createdAt: AT,
    date: '2026-10-14',
    id: 'prep',
    notes: 'Stay out until the open',
    planId: 'one',
    score: 57.142857,
    updatedAt: AT,
    userId: 'trader',
};

function answer(label: string) {
    act(() => {
        [
            ...document.querySelectorAll<HTMLButtonElement>(
                '[role="alertdialog"] button',
            ),
        ]
            .find((button) => button.textContent === label)
            ?.click();
    });
}

function chooseOtherPlan() {
    const trigger = [...document.querySelectorAll('button')].find((button) =>
        button.textContent.includes('Switch plan'),
    );
    act(() => {
        trigger?.focus();
        trigger?.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
        );
    });
    click('.app-trade-checklist__plan-switch-item', 'Scalping');
}

function click(selector: string, text = '') {
    const target = [...document.querySelectorAll<HTMLElement>(selector)].find(
        (element) => element.textContent.includes(text),
    );
    if (target === undefined) throw new Error(`no ${selector} ${text}`);
    act(() => {
        target.click();
    });
}

function dayNamed(name: string): string {
    return `.app-trade-checklist__prep-history-day[aria-label^="${name}"]`;
}

function isAsking(): boolean {
    return document.querySelector('[role="alertdialog"]') !== null;
}

function plan(id: string, name: string): TradingPlanRow {
    return {
        config: DEFAULT_PLAN,
        createdAt: AT,
        id,
        isActive: id === 'one',
        name,
        sortOrder: 0,
        updatedAt: AT,
        userId: 'trader',
    };
}

describe('switching what a changed checklist form belongs to', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(view: ReactNode) {
        act(() => {
            root.render(
                <NavigationBlockerProvider>{view}</NavigationBlockerProvider>,
            );
        });
    }

    function renderChecklist() {
        render(
            <ChecklistShell
                activePlan={plan('one', 'Funded')}
                gradeTallies={{}}
                history={[assessment()]}
                historyTotal={1}
                plans={[plan('one', 'Funded'), plan('two', 'Scalping')]}
            />,
        );
    }

    beforeEach(() => {
        vi.useFakeTimers({
            now: new Date(`${TODAY}T14:00:00Z`),
            toFake: ['Date'],
        });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        actions.setActiveTradingPlan.mockClear();
        router.refresh.mockClear();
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

    it('asks before another prep day drops the notes of today', () => {
        render(
            <PrepView
                activePlanId="one"
                history={[PAST_PREP]}
                today={TODAY}
                windows={DEFAULT_WINDOWS}
            />,
        );
        const notes = container.querySelector('textarea');
        if (notes === null) throw new Error('no notes');
        typeInto(notes, 'Watch the open');
        const otherDay =
            '.app-trade-checklist__prep-history-day[data-state="idle"]';
        click(otherDay);
        expect(isAsking()).toBe(true);
        expect(container.textContent).toContain('Today’s preparation');
        answer('Discard');
        expect(container.textContent).toContain('Preparation for');
        click(otherDay);
        expect(isAsking()).toBe(false);
    });

    it('starts a new preparation when the New York day changes', () => {
        const prepOf = (today: string) => (
            <PrepView
                activePlanId="one"
                history={[PAST_PREP]}
                today={today}
                windows={DEFAULT_WINDOWS}
            />
        );
        vi.setSystemTime(new Date('2026-10-15T02:00:00Z'));
        render(prepOf(PAST_PREP.date));
        expect(container.textContent).toContain('4 of 7 done');
        expect(router.refresh).not.toHaveBeenCalled();
        act(() => root.unmount());
        root = createRoot(container);
        vi.setSystemTime(new Date('2026-10-15T14:00:00Z'));
        render(prepOf(PAST_PREP.date));
        expect(router.refresh).toHaveBeenCalledOnce();
        render(prepOf(TODAY));
        expect(container.textContent).toContain('Today’s preparation');
        expect(container.textContent).toContain('0 of 7 done');
    });

    it('keeps typed notes on their own day until the user starts today', () => {
        const prepOf = (today: string) => (
            <PrepView
                activePlanId="one"
                history={[PAST_PREP]}
                today={today}
                windows={DEFAULT_WINDOWS}
            />
        );
        const notes = () => container.querySelector('textarea')?.value;
        const save = () =>
            [...container.querySelectorAll('button')].find(
                ({ textContent }) => textContent === 'Save',
            );
        render(prepOf(PAST_PREP.date));
        const field = container.querySelector('textarea');
        if (field === null) throw new Error('no notes');
        typeInto(field, 'Typed before midnight');
        render(prepOf(TODAY));
        expect(notes()).toBe('Typed before midnight');
        expect(container.textContent).toContain('Preparation for 14 Oct 2026');
        expect(container.textContent).toContain('A new day has started');
        expect(save()?.disabled).toBe(true);
        click('button', 'Start today’s preparation');
        expect(isAsking()).toBe(true);
        answer('Keep editing');
        expect(notes()).toBe('Typed before midnight');
        click('button', 'Start today’s preparation');
        answer('Discard');
        expect(notes()).toBe('');
        expect(container.textContent).toContain('Today’s preparation');
        expect(container.textContent).not.toContain('A new day has started');
    });

    it('asks before another plan restarts a started checklist', () => {
        renderChecklist();
        click('[role="switch"]');
        chooseOtherPlan();
        expect(isAsking()).toBe(true);
        answer('Cancel');
        expect(actions.setActiveTradingPlan).not.toHaveBeenCalled();
        chooseOtherPlan();
        answer('Discard');
        expect(actions.setActiveTradingPlan).toHaveBeenCalledOnce();
    });

    it('keeps a started checklist while a past assessment is open', () => {
        renderChecklist();
        click('[role="switch"]');
        click('.app-trade-checklist__history-item');
        expect(isAsking()).toBe(false);
        expect(document.querySelector('[role="dialog"]')).not.toBeNull();
        expect(
            container
                .querySelector('[role="switch"]')
                ?.getAttribute('aria-checked'),
        ).toBe('true');
    });

    it('shows a past day as it was, without a form, and leads back to today', () => {
        render(
            <PrepView
                activePlanId="one"
                history={[PAST_PREP]}
                today={TODAY}
                windows={DEFAULT_WINDOWS}
            />,
        );
        click(dayNamed('14 Oct 2026'));
        expect(container.textContent).toContain('4 of 7 done');
        expect(container.textContent).toContain('Stay out until the open');
        expect(container.querySelector('form')).toBeNull();
        click(dayNamed('13 Oct 2026'));
        expect(container.textContent).toContain(
            'No preparation on 13 Oct 2026',
        );
        click('button', 'Back to today');
        expect(container.textContent).toContain('Today’s preparation');
    });
});

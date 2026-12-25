import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TradingPlanRow } from '~/lib/trading/types';

import { ChecklistShell } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/ChecklistShell';
import { PrepView } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/PrepView';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import { typeInto } from '../../components/formDialog';
import { assessment } from './assessmentFixture';

const actions = vi.hoisted(() => ({
    setActiveTradingPlan: vi.fn(() => Promise.resolve()),
}));

vi.mock('framer-motion', async () => {
    const { motionStub } = await import('../motionStub');
    return motionStub;
});
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('next/navigation', () => ({
    unstable_rethrow: vi.fn(),
    useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
vi.mock('~/lib/trading/actions', () => actions);

const AT = new Date('2026-10-01T00:00:00Z');
const TODAY = '2026-10-15';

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

function click(selector: string, text = '') {
    const target = [...document.querySelectorAll<HTMLElement>(selector)].find(
        (element) => element.textContent.includes(text),
    );
    if (target === undefined) throw new Error(`no ${selector} ${text}`);
    act(() => {
        target.click();
    });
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
        render(<PrepView activePlanId="one" history={[]} today={TODAY} />);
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

    it('asks before another plan restarts a started checklist', () => {
        renderChecklist();
        click('[role="switch"]');
        click('button', 'Switch plan');
        click('.app-trade-checklist__plan-switch-item', 'Scalping');
        expect(isAsking()).toBe(true);
        answer('Cancel');
        expect(actions.setActiveTradingPlan).not.toHaveBeenCalled();
        click('button', 'Switch plan');
        click('.app-trade-checklist__plan-switch-item', 'Scalping');
        answer('Discard');
        expect(actions.setActiveTradingPlan).toHaveBeenCalledOnce();
    });

    it('asks before a past assessment replaces a started checklist', () => {
        renderChecklist();
        click('.app-trade-checklist__history-item');
        expect(isAsking()).toBe(false);
        expect(container.textContent).toContain('· Risk on this account:');
        act(() => {
            root.render(null);
        });
        renderChecklist();
        click('[role="switch"]');
        click('.app-trade-checklist__history-item');
        expect(isAsking()).toBe(true);
        answer('Discard');
        expect(container.textContent).toContain('· Risk on this account:');
    });
});

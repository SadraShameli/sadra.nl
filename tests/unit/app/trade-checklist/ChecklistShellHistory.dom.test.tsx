import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TradeAssessmentRow, TradingPlanRow } from '~/lib/trading/types';

import { assessmentLabel } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AssessmentBadges';
import { ChecklistShell } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/ChecklistShell';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import {
    chooseRowAction,
    confirmButton,
} from '../../components/rowActionsMenu';
import { assessment, ASSESSMENT_ID } from './assessmentFixture';

const actions = vi.hoisted(() => ({
    deleteAllAssessments: vi.fn(() => Promise.resolve()),
    deleteAssessment: vi.fn(() => Promise.resolve()),
    recordAssessmentOutcome: vi.fn((_input: unknown) => Promise.resolve()),
    saveAssessment: vi.fn(() => Promise.resolve({ id: 'saved' })),
    setActiveTradingPlan: vi.fn(() => Promise.resolve()),
}));

vi.mock('~/lib/trading/actions', () => actions);
vi.mock('framer-motion', () => ({
    AnimatePresence: ({ children }: { children: ReactNode }) => children,
    motion: {
        div: ({
            children,
            className,
        }: {
            children?: ReactNode;
            className?: string;
        }) => <div className={className}>{children}</div>,
    },
}));
vi.mock('next/link', () => ({
    default: ({ children }: { children: unknown }) => children,
}));
vi.mock('next/navigation', () => ({
    useRouter: () => ({ refresh: vi.fn() }),
}));

const ACTIVE_PLAN: TradingPlanRow = {
    config: {
        ...DEFAULT_PLAN,
        risk: { ...DEFAULT_PLAN.risk, evalDollars: 500 },
    },
    createdAt: new Date('2026-09-01T00:00:00Z'),
    id: 'current-plan',
    isActive: true,
    name: 'Current plan',
    sortOrder: 0,
    updatedAt: new Date('2026-09-01T00:00:00Z'),
    userId: 'trader',
};

function buttonNamed(name: string): HTMLButtonElement {
    const button = [...document.body.querySelectorAll('button')].find(
        (candidate) => candidate.textContent.trim() === name,
    );
    if (button === undefined) throw new TypeError(`no ${name} button`);
    return button;
}

describe('ChecklistShell history', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        actions.deleteAssessment.mockClear();
        actions.recordAssessmentOutcome.mockClear();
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
        history: TradeAssessmentRow[],
        historyTotal = history.length,
    ): void {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <ChecklistShell
                        activePlan={ACTIVE_PLAN}
                        gradeTallies={{}}
                        history={history}
                        historyTotal={historyTotal}
                        plans={[ACTIVE_PLAN]}
                    />
                </NavigationBlockerProvider>,
            );
        });
    }

    function selectFirst(): void {
        const item = container.querySelector(
            '.app-trade-checklist__history-item',
        );
        if (!(item instanceof HTMLElement)) throw new TypeError('no item');
        act(() => {
            item.click();
        });
    }

    it('says how many of all assessments the list shows', () => {
        render(
            Array.from({ length: 5 }, (_, index) =>
                assessment({ id: `row-${String(index)}` }),
            ),
            71,
        );
        expect(container.textContent).toContain('Newest 5 of 71');
        expect(container.textContent).not.toContain('5 assessments');
    });

    it('opens a past assessment as the saved trade, with its plan and result, not as fresh advice', () => {
        render([assessment({ outcome: 'loss', outcomeR: -1.2 })]);
        selectFirst();
        const dialog = document.body.querySelector('[role="dialog"]');
        expect(dialog?.textContent).toContain('10 Sep 2026');
        expect(dialog?.textContent).toContain('Loss');
        expect(dialog?.textContent).toContain(
            'Plan at the time of this assessment',
        );
        expect(document.body.textContent).not.toContain('Take this trade');
        expect(container.textContent).toContain('Step 1 of 9');
    });

    it('opens the outcome of a saved loss as that loss, not a blank win', async () => {
        render([
            assessment({
                outcome: 'loss',
                outcomeNotes: 'stopped out',
                outcomeR: -1,
            }),
        ]);
        selectFirst();
        act(() => {
            buttonNamed('Edit result').click();
        });
        const form = document.body.querySelector(
            ':scope .app-trade-checklist__outcome-dialog form',
        );
        if (!(form instanceof HTMLFormElement)) {
            throw new TypeError('no outcome form');
        }
        await act(async () => {
            form.dispatchEvent(
                new Event('submit', { bubbles: true, cancelable: true }),
            );
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(actions.recordAssessmentOutcome).toHaveBeenCalledWith(
            expect.objectContaining({
                id: ASSESSMENT_ID,
                notes: 'stopped out',
                outcome: 'loss',
                outcomeR: -1,
            }),
        );
    });

    it('deletes a past assessment only after confirming in its row menu', async () => {
        const row = assessment();
        render([row]);
        chooseRowAction(
            assessmentLabel(
                textIn(Locale.English, 'tradeChecklist'),
                row,
                () => '10 Sep 2026, 10:00 ET',
            ),
            'Delete',
        );
        expect(actions.deleteAssessment).not.toHaveBeenCalled();
        expect(document.body.textContent).toContain(
            'Delete the assessment of 10 Sep 2026, 10:00 ET?',
        );
        await act(async () => {
            confirmButton('Delete').click();
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(actions.deleteAssessment).toHaveBeenCalledWith({
            id: ASSESSMENT_ID,
        });
    });
});

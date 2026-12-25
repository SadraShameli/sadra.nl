import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TradingPlanTab } from '~/app/[locale]/(dashboard)/profile/_components/TradingPlanTab';
import { AnalysisReport } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AnalysisReport';
import { assessmentLabel } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AssessmentBadges';
import { ChecklistShell } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/ChecklistShell';
import { OutcomeDialog } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/OutcomeDialog';
import { PrepChecklist } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/prep/PrepChecklist';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { outcomeTally } from '~/lib/trading/analytics';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import {
    chooseRowAction,
    confirmButton,
} from '../../components/rowActionsMenu';
import { assessment } from './assessmentFixture';

const toasts = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }));

vi.mock('framer-motion', async () => {
    const { motionStub } = await import('../motionStub');
    return motionStub;
});
vi.mock('sonner', () => ({ toast: toasts }));
vi.mock('next/navigation', () => ({
    unstable_rethrow: vi.fn(),
    usePathname: () => '/profile/trading-plans',
    useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));
vi.mock('~/lib/trading/actions', () => {
    const refuse = () => Promise.reject(new Error('down'));
    return {
        cloneTradingPlan: refuse,
        createTradingPlan: refuse,
        deleteAllAssessments: refuse,
        deleteAssessment: refuse,
        deletePrep: refuse,
        deleteTradingPlan: refuse,
        recordAssessmentOutcome: refuse,
        reorderTradingPlans: refuse,
        saveAssessment: refuse,
        savePrep: refuse,
        setActiveTradingPlan: refuse,
    };
});

const ROW = assessment();
const PLAN = {
    config: DEFAULT_PLAN,
    createdAt: new Date('2026-10-01T00:00:00Z'),
    id: 'plan',
    isActive: true,
    name: 'Funded',
    sortOrder: 0,
    updatedAt: new Date('2026-10-01T00:00:00Z'),
    userId: 'trader',
};
const CHECKS = {
    accountRiskReset: false,
    economicEventsChecked: false,
    htfBiasConfirmed: false,
    journalReviewed: false,
    keyLevelsMarked: false,
    mentalCheckIn: false,
    setupPlanWritten: false,
};

function press(label: string) {
    const button = [...document.querySelectorAll('button')].find(
        (candidate) => candidate.textContent.trim() === label,
    );
    if (button === undefined) throw new Error(`no ${label} button`);
    act(() => {
        button.click();
    });
}

function tick(label: string) {
    const target = [...document.querySelectorAll('label')].find((candidate) =>
        candidate.textContent.includes(label),
    );
    act(() => target?.click());
}

const CASES: readonly {
    readonly fail: () => void;
    readonly message: string;
    readonly view: ReactNode;
}[] = [
    {
        fail: () => {
            chooseRowAction('Funded', 'Duplicate');
        },
        message: 'The plan could not be duplicated.',
        view: (
            <TradingPlanTab
                description=""
                plans={[PLAN]}
                title="Trading plans"
            />
        ),
    },
    {
        fail: () => {
            tick('Journal read');
            press('Save');
        },
        message:
            'The preparation could not be saved. Your changes are still here.',
        view: (
            <PrepChecklist
                date="2026-10-15"
                initialChecks={CHECKS}
                initialNotes=""
                isDayOver={false}
                isSaved={false}
                onUnsavedChange={vi.fn()}
                planId={null}
            />
        ),
    },
    {
        fail: () => {
            press('Win');
            press('Save');
        },
        message: 'The result could not be saved. Your changes are still here.',
        view: (
            <OutcomeDialog
                assessmentId={ROW.id}
                onOpenChange={vi.fn()}
                open
                saved={null}
            />
        ),
    },
    {
        fail: () => {
            press('Save');
        },
        message: 'The trade could not be saved.',
        view: (
            <AnalysisReport
                answers={ROW.answers}
                comparable={outcomeTally([])}
                history={[]}
                onChangeAnswers={vi.fn()}
                onRestart={vi.fn()}
                onSaved={vi.fn()}
                plan={{ config: ROW.planSnapshot, id: 'plan', name: 'Plan' }}
                result={ROW.result}
                savedId={null}
            />
        ),
    },
    {
        fail: () => {
            chooseRowAction(
                assessmentLabel(
                    textIn(Locale.English, 'tradeChecklist'),
                    ROW,
                    () => '10 Sep 2026, 10:00 ET',
                ),
                'Delete',
            );
            act(() => {
                confirmButton('Delete').click();
            });
        },
        message: 'The trade could not be deleted.',
        view: (
            <ChecklistShell
                activePlan={PLAN}
                gradeTallies={{}}
                history={[ROW]}
                historyTotal={1}
                plans={[PLAN]}
            />
        ),
    },
];

describe('a trading action that fails', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        toasts.error.mockClear();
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

    it.each(CASES)('says "$message" and keeps the page', async (failing) => {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    {failing.view}
                </NavigationBlockerProvider>,
            );
        });
        failing.fail();
        await act(async () => {
            await vi.waitFor(() => {
                expect(toasts.error).toHaveBeenCalledWith(failing.message);
            });
        });
        expect(document.body.textContent).not.toBe('');
    });
});

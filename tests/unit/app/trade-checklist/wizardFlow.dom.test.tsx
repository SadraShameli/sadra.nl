import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Answers, TradingPlanRow } from '~/lib/trading/types';

import { OutcomeDialog } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/OutcomeDialog';
import {
    emptyWizard,
    wizardSchema,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/wizardForm';
import { WizardStepper } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/WizardStepper';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import { dialogButton, dialogTitled } from '../../components/formDialog';
import { ANSWERS } from './assessmentFixture';

const actions = vi.hoisted(() => ({
    recordAssessmentOutcome: vi.fn((_input: unknown) => Promise.resolve()),
}));

vi.mock('framer-motion', async () => {
    const { motionStub } = await import('../motionStub');
    return motionStub;
});
vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
vi.mock('~/lib/trading/actions', () => actions);

const AT = new Date('2026-10-01T00:00:00Z');

const PLAN: TradingPlanRow = {
    config: DEFAULT_PLAN,
    createdAt: AT,
    id: 'plan',
    isActive: true,
    name: 'Funded',
    sortOrder: 0,
    updatedAt: AT,
    userId: 'trader',
};

async function press(name: string) {
    const button = [...document.querySelectorAll('button')].find(
        (candidate) => candidate.textContent.trim() === name,
    );
    if (button === undefined) throw new Error(`no ${name} button`);
    await act(async () => {
        button.click();
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
    });
}

describe('the answers of the checklist', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(
        initialAnswers: Answers | null,
        onSubmit: (answers: Answers) => void = vi.fn(),
    ) {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <WizardStepper
                        initialAnswers={initialAnswers}
                        onSubmit={onSubmit}
                        plan={PLAN}
                    />
                </NavigationBlockerProvider>,
            );
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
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

    it('stay unanswered until they are given', () => {
        const parsed = wizardSchema.safeParse(emptyWizard('w1'));
        expect(parsed.success).toBe(false);
        expect(
            new Set(parsed.error?.issues.map(({ path }) => path.join('.'))),
        ).toEqual(
            new Set([
                'bias.daily',
                'bias.fourHour',
                'bias.weekly',
                'context.accountType',
                'dol.distanceR',
                'dol.type',
                'rr.targetR',
                'state.dayType',
                'state.displacement',
                'state.setupType',
            ]),
        );
    });

    it('take an empty slippage as none and refuse a distance of 0', () => {
        const filled = {
            ...ANSWERS,
            rr: { slippageR: NaN, targetR: 3 },
        };
        expect(wizardSchema.parse(filled).rr.slippageR).toBe(0);
        expect(
            wizardSchema.safeParse({
                ...ANSWERS,
                dol: { ...ANSWERS.dol, distanceR: 0 },
            }).success,
        ).toBe(false);
    });

    it('hold the step until its question is answered', async () => {
        render(null);
        await press('Next');
        await press('Next');
        expect(container.textContent).toContain('Step 2 of 9');
        expect(container.textContent).toContain('Pick one.');
    });

    it('come back complete to correct one of them', async () => {
        const onSubmit = vi.fn();
        render(ANSWERS, onSubmit);
        for (let step = 1; step < 9; step += 1) await press('Next');
        await press('Grade this setup');
        expect(onSubmit.mock.calls[0]?.[0]).toEqual(ANSWERS);
    });

    it('record no deviations when the plan was followed', async () => {
        act(() => {
            root.render(
                <OutcomeDialog
                    assessmentId="trade"
                    onOpenChange={vi.fn()}
                    open
                    saved={{
                        actualRiskTaken: 250,
                        executionDeviations: ['entered-late'],
                        followedPlan: false,
                        outcome: 'win',
                        outcomeNotes: null,
                        outcomeR: 2,
                    }}
                />,
            );
        });
        expect(dialogTitled('Edit result').textContent).toContain(
            'Entered late',
        );
        await press('Yes');
        expect(document.body.textContent).not.toContain('Entered late');
        await press('Save result');
        expect(actions.recordAssessmentOutcome).toHaveBeenCalledWith(
            expect.objectContaining({
                executionDeviations: null,
                followedPlan: true,
            }),
        );
    });

    it('ask for the result instead of assuming a win', async () => {
        act(() => {
            root.render(
                <OutcomeDialog
                    assessmentId="trade"
                    onOpenChange={vi.fn()}
                    open
                    saved={null}
                />,
            );
        });
        expect(dialogTitled('Record result')).not.toBeNull();
        expect(dialogButton('Win').getAttribute('aria-checked')).toBe('false');
        await press('Save result');
        expect(actions.recordAssessmentOutcome).not.toHaveBeenCalled();
        expect(document.body.textContent).toContain('Pick one.');
    });
});

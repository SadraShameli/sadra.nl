import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Answers, TradingPlanRow } from '~/lib/trading/types';

import { OutcomeDialog } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/OutcomeDialog';
import {
    answeredWizard,
    emptyWizard,
    wizardSchema,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/wizardForm';
import { WizardStepper } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/WizardStepper';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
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

const TARGETED: Answers = {
    ...ANSWERS,
    dol: { ...ANSWERS.dol, type: 'REH/REL' },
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
        plan = PLAN,
    ) {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <WizardStepper
                        initialAnswers={initialAnswers}
                        onSubmit={onSubmit}
                        plan={plan}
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

    it('name what is still to choose, in both languages', () => {
        const parsed = wizardSchema.safeParse(emptyWizard('w1'));
        const messageOf = (locale: Locale, asked: string) =>
            errorTextIn(locale)(
                parsed.error?.issues.find(
                    ({ path }) => path.join('.') === asked,
                )?.message ?? '',
            );
        const named = [
            ['bias.weekly', 'Choose a direction', 'Kies een richting'],
            [
                'context.accountType',
                'Choose an account type',
                'Kies een soort account',
            ],
            [
                'dol.type',
                'Choose a kind of price target',
                'Kies een soort koersdoel',
            ],
            ['state.dayType', 'Choose a kind of day', 'Kies een soort dag'],
            [
                'state.displacement',
                'Choose the last strong move',
                'Kies de laatste sterke beweging',
            ],
            ['state.setupType', 'Choose a setup type', 'Kies een soort setup'],
        ] as const;
        for (const [asked, english, dutch] of named) {
            expect(messageOf(Locale.English, asked)).toBe(english);
            expect(messageOf(Locale.Dutch, asked)).toBe(dutch);
        }
    });

    it('take an empty slippage as none and refuse a distance of 0', () => {
        const filled = {
            ...ANSWERS,
            rr: { slippageR: NaN, targetR: 3 },
        };
        expect(wizardSchema.parse(filled).rr.slippageR).toBe(0);
        expect(
            wizardSchema.safeParse({
                ...TARGETED,
                dol: { ...TARGETED.dol, distanceR: 0 },
            }).success,
        ).toBe(false);
    });

    it('ask for no distance when there is no price target', () => {
        const parsed = wizardSchema.parse({
            ...ANSWERS,
            dol: { ...ANSWERS.dol, distanceR: NaN, type: 'None' },
        });
        expect(parsed.dol.distanceR).toBe(0);
    });

    it('leave the distance open again when a target is chosen after all', () => {
        const none = wizardSchema.parse({
            ...ANSWERS,
            dol: { ...ANSWERS.dol, type: 'None' },
        });
        expect(answeredWizard(none, DEFAULT_PLAN).dol.distanceR).toBeNaN();
        expect(answeredWizard(TARGETED, DEFAULT_PLAN)).toEqual(TARGETED);
    });

    it('drop the choices another plan does not have, and ask them again', async () => {
        const [firstWindow] = DEFAULT_PLAN.windows;
        if (firstWindow === undefined) throw new Error('no window');
        render(
            {
                ...TARGETED,
                context: { ...TARGETED.context, windowId: firstWindow.id },
                entry: { ...TARGETED.entry, confluences: ['FVG', 'BB'] },
            },
            vi.fn(),
            {
                ...PLAN,
                config: {
                    ...DEFAULT_PLAN,
                    setup: {
                        ...DEFAULT_PLAN.setup,
                        allowedConfluences: ['BB'],
                        allowedDolTypes: ['None'],
                    },
                    windows: [{ ...firstWindow, id: 'other' }],
                },
            },
        );
        expect(
            Number(
                container
                    .querySelector('[role="progressbar"]')
                    ?.getAttribute('aria-valuenow'),
            ),
        ).toBeCloseTo((6 / 9) * 100);
        await press('Next');
        expect(container.textContent).toContain('Outside');
        expect(container.querySelector('[aria-checked="true"]')).not.toBeNull();
        await press('Next');
        await press('Next');
        await press('Next');
        expect(container.textContent).toContain(
            'Choose a kind of price target.',
        );
    });

    it('hold the step until its question is answered', async () => {
        render(null);
        await press('Next');
        await press('Next');
        expect(container.textContent).toContain('Step 2 of 9');
        expect(container.textContent).toContain('Choose an account type.');
    });

    it('come back complete to correct one of them', async () => {
        const onSubmit = vi.fn();
        render(TARGETED, onSubmit);
        for (let step = 1; step < 9; step += 1) await press('Next');
        await press('Grade this setup');
        expect(onSubmit.mock.calls[0]?.[0]).toEqual(TARGETED);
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
        await press('Save');
        expect(actions.recordAssessmentOutcome).toHaveBeenCalledWith(
            expect.objectContaining({
                executionDeviations: null,
                followedPlan: true,
            }),
        );
    });

    function openResult(
        saved: Partial<ComponentProps<typeof OutcomeDialog>['saved']>,
    ) {
        act(() => {
            root.render(
                <OutcomeDialog
                    assessmentId="trade"
                    onOpenChange={vi.fn()}
                    open
                    saved={{
                        actualRiskTaken: null,
                        executionDeviations: null,
                        followedPlan: null,
                        outcome: null,
                        outcomeNotes: null,
                        outcomeR: null,
                        ...saved,
                    }}
                />,
            );
        });
    }

    it('refuse a loss with a positive result and a negative risk, both at once', async () => {
        openResult({ actualRiskTaken: -50, outcome: 'loss', outcomeR: 2 });
        await press('Save');
        expect(actions.recordAssessmentOutcome).not.toHaveBeenCalled();
        expect(document.body.textContent).toContain(
            'A loss needs 0 or a negative number, such as -1.',
        );
        expect(document.body.textContent).toContain(
            'Enter the risk without a minus sign.',
        );
    });

    it('stop refusing the result once the outcome fits it', async () => {
        openResult({ outcome: 'loss', outcomeR: 2 });
        await press('Save');
        await press('Win');
        expect(document.body.textContent).not.toContain('A loss needs');
        await press('Save');
        expect(actions.recordAssessmentOutcome).toHaveBeenCalledWith(
            expect.objectContaining({ outcome: 'win', outcomeR: 2 }),
        );
    });

    it('refuse a win with a negative result', async () => {
        openResult({ outcome: 'win', outcomeR: -1 });
        await press('Save');
        expect(actions.recordAssessmentOutcome).not.toHaveBeenCalled();
        expect(document.body.textContent).toContain(
            'A win needs 0 or a positive number, such as 2.',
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
        await press('Save');
        expect(actions.recordAssessmentOutcome).not.toHaveBeenCalled();
        expect(document.body.textContent).toContain('Choose a result.');
    });
});

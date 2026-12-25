import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Recommendation, TradeAssessmentRow } from '~/lib/trading/types';

import { AnalysisReport } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AnalysisReport';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { outcomeTally } from '~/lib/trading/analytics';
import { scoreAssessment } from '~/lib/trading/scoring';

import {
    statStripLabels,
    statStripValue,
} from '../prop-calculator/statStripValue';
import { assessment } from './assessmentFixture';

vi.mock('~/lib/trading/actions', () => ({
    recordAssessmentOutcome: vi.fn(() => Promise.resolve()),
    saveAssessment: vi.fn(() => Promise.resolve({ id: 'saved' })),
}));
vi.mock('framer-motion', () => ({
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
vi.mock('next/navigation', () => ({
    useRouter: () => ({ refresh: vi.fn() }),
}));

const saved = vi.fn();

describe('the analysis report', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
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

    function render({
        evalDollars,
        history = [],
        recommendation,
        suggestedSizeMultiplier,
    }: {
        evalDollars: number;
        history?: TradeAssessmentRow[];
        recommendation: Recommendation;
        suggestedSizeMultiplier: number;
    }) {
        const row = assessment();
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <AnalysisReport
                        answers={row.answers}
                        comparable={outcomeTally(history)}
                        history={history}
                        onChangeAnswers={vi.fn()}
                        onRestart={vi.fn()}
                        onSaved={saved}
                        plan={{
                            config: {
                                ...row.planSnapshot,
                                risk: { ...row.planSnapshot.risk, evalDollars },
                            },
                            id: 'plan',
                            name: 'Plan',
                        }}
                        result={{
                            ...row.result,
                            recommendation,
                            suggestedSizeMultiplier,
                        }}
                        savedId={null}
                    />
                </NavigationBlockerProvider>,
            );
        });
    }

    it('states the plan risk and the full size grouped in thousands', () => {
        render({
            evalDollars: 1500,
            recommendation: 'take',
            suggestedSizeMultiplier: 1,
        });
        expect(container.textContent).toContain('Normal risk: $1,500');
        expect(container.textContent).toContain('Take this trade ($1,500).');
    });

    it('keeps the cents of a plan risk that is not whole dollars and rounds the reduced size', () => {
        render({
            evalDollars: 187.5,
            recommendation: 'marginal',
            suggestedSizeMultiplier: 0.5,
        });
        expect(container.textContent).toContain('Normal risk: $187.50');
        expect(container.textContent).toContain(
            'Doubtful setup: risk $94 instead of $187.50.',
        );
    });

    it('shows the hindsight expectancy once, over the outcomes with R like the KPI strip', () => {
        render({
            evalDollars: 100,
            history: [
                assessment({ id: 'a', outcome: 'win', outcomeR: 2 }),
                assessment({ id: 'b', outcome: 'loss', outcomeR: -1 }),
                assessment({ id: 'c', outcome: 'win', outcomeR: null }),
            ],
            recommendation: 'take',
            suggestedSizeMultiplier: 1,
        });
        const labels = statStripLabels(container);
        expect(labels).not.toContain('Avg R');
        expect(
            labels.filter((label) => label === 'Average per trade'),
        ).toHaveLength(1);
        expect(
            statStripValue(container, 'Average per trade')?.textContent,
        ).toBe('+0.5R');
        expect(container.textContent).toContain(
            '3 trades with this grade, 2 with a result in R.',
        );
    });

    it('says the advice once and leaves out the empty parts after a knockout', () => {
        const row = assessment();
        const answers = {
            ...row.answers,
            mental: { ...row.answers.mental, distracted: true },
        };
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <AnalysisReport
                        answers={answers}
                        comparable={outcomeTally([])}
                        history={[]}
                        onChangeAnswers={vi.fn()}
                        onRestart={vi.fn()}
                        onSaved={vi.fn()}
                        plan={{
                            config: row.planSnapshot,
                            id: 'plan',
                            name: 'Plan',
                        }}
                        result={scoreAssessment(row.planSnapshot, answers)}
                        savedId={null}
                    />
                </NavigationBlockerProvider>,
            );
        });
        const text = container.textContent;
        expect(text.split('Do not take this trade.')).toHaveLength(2);
        expect(text).toContain('You are distracted: do not trade.');
        for (const empty of [
            'Not scored',
            'Score per part',
            'Why to take it',
            'Why to skip it',
        ])
            expect(text).not.toContain(empty);
    });

    it('saves and opens the result window in one go', async () => {
        render({
            evalDollars: 100,
            recommendation: 'take',
            suggestedSizeMultiplier: 1,
        });
        const names = [...container.querySelectorAll('button')].map((button) =>
            button.textContent.trim(),
        );
        for (const name of [
            'Change answers',
            'Start again',
            'Save',
            'Save and add result',
        ])
            expect(names).toContain(name);
        const button = [...container.querySelectorAll('button')].find(
            ({ textContent }) => textContent === 'Save and add result',
        );
        await act(async () => {
            button?.click();
            await new Promise((resolve) => {
                setTimeout(resolve, 0);
            });
        });
        expect(saved).toHaveBeenCalledWith('saved');
    });

    it('says when too few trades with this grade have a result', () => {
        render({
            evalDollars: 100,
            history: [assessment({ id: 'a', outcome: 'win', outcomeR: 2 })],
            recommendation: 'take',
            suggestedSizeMultiplier: 1,
        });
        expect(container.textContent).toContain(
            'Only 1 trade with this grade has a result. From 3 on you see how they ended.',
        );
    });
});

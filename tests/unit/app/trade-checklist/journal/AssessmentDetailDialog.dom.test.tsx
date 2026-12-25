import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TradeAssessmentRow } from '~/lib/trading/types';

import { AssessmentDetailDialog } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/journal/AssessmentDetailDialog';
import { scoreAssessment } from '~/lib/trading/scoring';

import { assessment } from '../assessmentFixture';

function knockedOut(): TradeAssessmentRow {
    const base = assessment();
    const answers = {
        ...base.answers,
        finals: { ...base.answers.finals, dolAlreadyTaken: true },
    };
    const result = scoreAssessment(base.planSnapshot, answers);
    return assessment({
        answers,
        grade: result.grade,
        recommendation: result.recommendation,
        result,
        score: result.score,
    });
}

function mentalUnweighted(): TradeAssessmentRow {
    const base = assessment();
    const { weights } = base.planSnapshot;
    const planSnapshot = {
        ...base.planSnapshot,
        weights: {
            ...weights,
            context: weights.context + weights.mental,
            mental: 0,
        },
    };
    const result = scoreAssessment(planSnapshot, base.answers);
    return assessment({
        grade: result.grade,
        planSnapshot,
        recommendation: result.recommendation,
        result,
        score: result.score,
    });
}

vi.mock('~/lib/trading/actions', () => ({}));

describe('the assessment detail dialog', () => {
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

    function renderRow(row: TradeAssessmentRow): string {
        act(() => {
            root.render(<AssessmentDetailDialog onClose={vi.fn()} row={row} />);
        });
        return (
            document.body.querySelector(':scope [role="dialog"]')
                ?.textContent ?? ''
        );
    }

    function renderLoss(actualRiskTaken: number): string {
        return renderRow(
            assessment({
                actualRiskTaken,
                outcome: 'loss',
                outcomeR: -1,
            }),
        );
    }

    it('states the risk actually taken in whole dollars, grouped in thousands', () => {
        expect(renderLoss(1250)).toContain('Risked $1,250');
    });

    it('keeps the cents of a risk that was not a whole dollar amount', () => {
        expect(renderLoss(187.5)).toContain('Risked $187.50');
    });

    it('says once why a trade was ruled out, without scores that were never given', () => {
        const row = knockedOut();
        expect(row.recommendation).toBe('hard-skip');
        const text = renderRow(row);
        expect(text).toContain('Warnings');
        expect(text).not.toContain('Not scored');
        expect(text).not.toContain('Weaknesses');
        expect(text).not.toContain('0/0');
    });

    it('names the state of mind of a trade that was ruled out', () => {
        const row = knockedOut();
        const mental = { ...row.answers.mental, hesitation: true };
        expect(
            renderRow({ ...row, answers: { ...row.answers, mental } }),
        ).toContain('State of mindHesitation');
        expect(renderRow(row)).not.toContain('State of mind');
    });

    it('marks a component the plan weights at zero as not weighted instead of skipped', () => {
        const row = mentalUnweighted();
        expect(row.recommendation).not.toBe('hard-skip');
        const text = renderRow(row);
        expect(text).toContain('State of mindDoes not count');
        expect(text).not.toContain('Skipped');
        expect(text).not.toContain('Not scored');
    });

    it('shows the note before the scores, the New York time and the plan', () => {
        const { answers } = assessment();
        act(() => {
            root.render(
                <AssessmentDetailDialog
                    onClose={vi.fn()}
                    planName="Funded plan"
                    row={assessment({
                        answers: {
                            ...answers,
                            finals: { ...answers.finals, notes: 'My own note' },
                        },
                    })}
                />,
            );
        });
        const text = document.body.textContent;
        expect(text).toContain('10 Sep 2026, 10:00 ET');
        expect(text).toContain('Funded plan');
        expect(text).toContain('Open');
        expect(text.indexOf('My own note')).toBeLessThan(
            text.indexOf('Scores per part'),
        );
    });

    it('shows the risk of the plan as it was then, by the type of account', () => {
        const { answers, planSnapshot } = assessment();
        const snapshot = {
            ...planSnapshot,
            risk: { ...planSnapshot.risk, evalDollars: 120, fundedDollars: 80 },
        };
        expect(renderRow(assessment({ planSnapshot: snapshot }))).toContain(
            'Normal risk: $120',
        );
        expect(
            renderRow(
                assessment({
                    answers: {
                        ...answers,
                        context: { ...answers.context, accountType: 'funded' },
                    },
                    planSnapshot: snapshot,
                }),
            ),
        ).toContain('Normal risk: $80');
    });

    it('explains every score and says how the setup could have been better', () => {
        const text = renderRow(knockedOut());
        expect(text).toContain('How to make this setup better');
        expect(renderRow(assessment())).toContain('Clear head');
    });

    it('states whether the plan was followed with an icon instead of a text glyph', () => {
        const text = renderRow(
            assessment({ followedPlan: true, outcome: 'win', outcomeR: 2 }),
        );
        expect(text).toContain('Followed plan');
        expect(text).not.toContain('✓');
    });
});

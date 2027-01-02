import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { readAssessmentText } from '~/lib/trading/AssessmentText';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';
import { findCurrentWindow, scoreAssessment } from '~/lib/trading/scoring';
import type { Answers } from '~/lib/trading/types';

const cleanMental: Answers['mental'] = {
    boredomHunt: false,
    distracted: false,
    hesitation: false,
    revengeOrFomo: false,
};

const cleanDol: Answers['dol'] = {
    bothSided: false,
    distanceR: 3,
    singular: true,
    type: 'None',
};

function inEnglish(stored: readonly string[]): string[] {
    const text = textIn(Locale.English, 'tradeChecklist');
    return stored.map((reason) => readAssessmentText(text, reason));
}

function makeAnswers(overrides: Partial<Answers> = {}): Answers {
    return {
        bias: {
            conviction: 8,
            daily: 'bullish',
            fifteenMin: 'bullish',
            fourHour: 'bullish',
            oneHour: 'bullish',
            weekly: 'bullish',
        },
        context: {
            accountType: 'eval',
            windowId: DEFAULT_PLAN.windows[0]?.id ?? null,
            windowQuotaUsed: false,
        },
        dol: cleanDol,
        entry: { confluences: [], onFvg: true },
        finals: { dolAlreadyTaken: false, notes: '', overExtended: false },
        mental: cleanMental,
        rr: { slippageR: 0, targetR: 3 },
        sl: { bb: true, ob: true, swing: true },
        state: {
            dayType: 'imbalanced',
            displacement: 'toward',
            opposingSweep: true,
            setupType: 'continuation',
        },
        ...overrides,
    };
}

function noteOf(
    part: 'bias' | 'context' | 'dol' | 'state',
    overrides: Partial<Answers> = {},
): string | undefined {
    const { componentScores } = scoreAssessment(
        {
            ...DEFAULT_PLAN,
            knockouts: { ...DEFAULT_PLAN.knockouts, outsideMacroWindow: false },
        },
        makeAnswers(overrides),
    );
    return inEnglish([componentScores[part].note])[0];
}

function nyDateAt(hhmm: string): Date {
    return new Date(`2025-01-15T${hhmm}:00-05:00`);
}

describe('findCurrentWindow', () => {
    it('returns the matching window id when inside its start–end range', () => {
        const win = DEFAULT_PLAN.windows[0];
        if (!win) throw new Error('DEFAULT_PLAN must define a first window');
        expect(findCurrentWindow(DEFAULT_PLAN, nyDateAt(win.start))).toBe(
            win.id,
        );
    });

    it('reads midnight as 00:00, inside a window that starts the day', () => {
        const [window] = DEFAULT_PLAN.windows;
        if (!window) throw new Error('DEFAULT_PLAN must define a first window');
        const plan = {
            ...DEFAULT_PLAN,
            windows: [{ ...window, end: '01:00', start: '00:00' }],
        };
        expect(findCurrentWindow(plan, nyDateAt('00:00'))).toBe(window.id);
    });

    it('returns null when the time is between two windows', () => {
        const first = DEFAULT_PLAN.windows[0];
        const second = DEFAULT_PLAN.windows[1];
        if (!first || !second) {
            throw new Error('DEFAULT_PLAN must define two windows');
        }
        const [endH = 0, endM = 0] = first.end.split(':').map(Number);
        const gap = `${String(endH).padStart(2, '0')}:${String(endM + 15).padStart(2, '0')}`;
        expect(findCurrentWindow(DEFAULT_PLAN, nyDateAt(gap))).toBeNull();
    });

    it('returns null when the plan defines no windows', () => {
        const empty = { ...DEFAULT_PLAN, windows: [] };
        expect(findCurrentWindow(empty, new Date())).toBeNull();
    });
});

describe('scoreAssessment knockouts', () => {
    it('mental.distracted produces a knockout result', () => {
        const result = scoreAssessment(
            DEFAULT_PLAN,
            makeAnswers({ mental: { ...cleanMental, distracted: true } }),
        );
        expect(result.redFlags.length).toBeGreaterThan(0);
        expect(['skip', 'hard-skip']).toContain(result.recommendation);
        expect(result.score).toBe(0);
    });

    it('revenge / FOMO impulse produces a knockout flag', () => {
        const result = scoreAssessment(
            DEFAULT_PLAN,
            makeAnswers({ mental: { ...cleanMental, revengeOrFomo: true } }),
        );
        expect(
            inEnglish(result.redFlags).some((f) =>
                /win back|miss|revenge/i.test(f),
            ),
        ).toBe(true);
    });

    it('both-sided DOL produces a knockout flag', () => {
        const result = scoreAssessment(
            DEFAULT_PLAN,
            makeAnswers({ dol: { ...cleanDol, bothSided: true } }),
        );
        expect(
            inEnglish(result.redFlags).some((f) => /both sides/i.test(f)),
        ).toBe(true);
    });
});

describe('scoreAssessment with a window the plan does not have', () => {
    const { context } = makeAnswers();
    const answers = (windowId: null | string) =>
        makeAnswers({ context: { ...context, windowId } });

    it.each([true, false])(
        'grades it like a trade outside the hours (rule on: %s)',
        (outsideMacroWindow) => {
            const plan = {
                ...DEFAULT_PLAN,
                knockouts: { ...DEFAULT_PLAN.knockouts, outsideMacroWindow },
            };
            expect(scoreAssessment(plan, answers('w1700000000000'))).toEqual(
                scoreAssessment(plan, answers(null)),
            );
        },
    );
});

describe('scoreAssessment grading', () => {
    it('returns no red flags and a positive score on clean inputs', () => {
        const result = scoreAssessment(DEFAULT_PLAN, makeAnswers());
        expect(result.redFlags).toEqual([]);
        expect(result.score).toBeGreaterThan(0);
        expect([
            'strong-take',
            'take',
            'marginal',
            'skip',
            'hard-skip',
        ]).toContain(result.recommendation);
    });

    it('produces a score no higher than clean when stop protection drops', () => {
        const clean = scoreAssessment(DEFAULT_PLAN, makeAnswers());
        const weakened = scoreAssessment(
            DEFAULT_PLAN,
            makeAnswers({ sl: { bb: false, ob: false, swing: true } }),
        );
        expect(weakened.score).toBeLessThanOrEqual(clean.score);
    });
});

describe('the line under a score', () => {
    it('says whether you are inside your hours and have trades left', () => {
        const context = makeAnswers().context;
        expect(noteOf('context')).toBe('Trading window chosen, trades left');
        expect(
            noteOf('context', {
                context: { ...context, windowQuotaUsed: true },
            }),
        ).toBe('Trading window chosen, no trades left');
        expect(
            noteOf('context', { context: { ...context, windowId: null } }),
        ).toBe('Outside your trading hours, trades left');
    });

    it('names no sweep or fit that the answers deny', () => {
        expect(
            noteOf('state', {
                state: {
                    dayType: 'balanced',
                    displacement: 'toward',
                    opposingSweep: false,
                    setupType: 'continuation',
                },
            }),
        ).toBe(
            'Stops not taken first, last move toward the target, setup does not fit the day',
        );
        expect(noteOf('state')).toBe(
            'Stops taken first, last move toward the target, setup fits the day',
        );
    });

    it('describes the target that was chosen', () => {
        expect(noteOf('dol')).toBe('No target chosen');
        expect(
            noteOf('dol', {
                dol: {
                    bothSided: false,
                    distanceR: 1,
                    singular: false,
                    type: 'NWOG',
                },
            }),
        ).toBe('Target chosen, not one clear level, little room');
    });

    it('calls two unclear or opposite directions by their name', () => {
        const bias = makeAnswers().bias;
        expect(noteOf('bias', { bias: { ...bias, daily: 'unclear' } })).toBe(
            'No clear daily direction',
        );
        expect(noteOf('bias', { bias: { ...bias, weekly: 'unclear' } })).toBe(
            'Only the daily direction is clear',
        );
        expect(noteOf('bias', { bias: { ...bias, weekly: 'bearish' } })).toBe(
            'Week and day disagree',
        );
    });

    it('never rounds a score up over the next grade', () => {
        const { grade, score } = scoreAssessment(
            {
                ...DEFAULT_PLAN,
                setup: {
                    ...DEFAULT_PLAN.setup,
                    minRR: 1.5,
                    requiredPdArrays: 2,
                },
            },
            makeAnswers({
                bias: {
                    conviction: 6,
                    daily: 'bullish',
                    fifteenMin: 'bullish',
                    fourHour: 'bullish',
                    oneHour: 'unclear',
                    weekly: 'unclear',
                },
                dol: {
                    bothSided: false,
                    distanceR: 2,
                    singular: false,
                    type: 'ORG',
                },
                entry: { confluences: ['OTE', 'BB'], onFvg: true },
                rr: { slippageR: 0.1, targetR: 2.3 },
                state: {
                    dayType: 'balanced',
                    displacement: 'none',
                    opposingSweep: true,
                    setupType: 'reversal',
                },
            }),
        );
        expect(grade).toBe('B+');
        expect(score).toBe(79.9);
    });

    it('keeps the points of every part as they were', () => {
        const { componentScores, score } = scoreAssessment(
            DEFAULT_PLAN,
            makeAnswers(),
        );
        expect(score).toBe(84.6);
        expect(componentScores.state.earned).toBe(10);
        expect(componentScores.context.earned).toBe(10);
        expect(componentScores.dol.earned).toBe(9);
    });
});

describe('the reasons of a grade', () => {
    it('claim no price gap, which the checklist never asks', () => {
        const { strengths, weaknesses } = scoreAssessment(
            DEFAULT_PLAN,
            makeAnswers(),
        );
        expect(
            inEnglish([...strengths, ...weaknesses]).join(' '),
        ).not.toContain('price gap');
    });

    it('name a missing target once and no room up to it', () => {
        const { strengths, weaknesses } = scoreAssessment(
            DEFAULT_PLAN,
            makeAnswers({ dol: { ...cleanDol, singular: false } }),
        );
        expect(inEnglish(strengths).join(' ')).not.toContain('enough room');
        expect(
            inEnglish(weaknesses).filter((reason) => reason.includes('target')),
        ).toEqual(['No price target chosen.']);
    });

    it('say hesitation once', () => {
        const { weaknesses } = scoreAssessment(
            DEFAULT_PLAN,
            makeAnswers({ mental: { ...cleanMental, hesitation: true } }),
        );
        expect(
            inEnglish(weaknesses).filter((reason) => /hesitat/iu.test(reason)),
        ).toEqual(['State of mind: hesitation.']);
    });
});

describe('scoreAssessment risk / reward minimum', () => {
    it('gives a 3R setup no exceptional credit under a 4R minimum and names the shortfall', () => {
        const plan = {
            ...DEFAULT_PLAN,
            setup: { ...DEFAULT_PLAN.setup, minRR: 4 },
        };
        const result = scoreAssessment(
            plan,
            makeAnswers({ rr: { slippageR: 0, targetR: 3 } }),
        );
        expect(result.componentScores.rr.earned).toBeLessThan(
            result.componentScores.rr.max,
        );
        expect(
            inEnglish(result.strengths).some((text) =>
                text.includes('exceptional'),
            ),
        ).toBe(false);
        expect(inEnglish(result.weaknesses)).toContain(
            'Expected 3R is below the minimum of your plan, 4R.',
        );
    });

    it('gives full credit to a setup that meets a minimum above 3R', () => {
        const plan = {
            ...DEFAULT_PLAN,
            setup: { ...DEFAULT_PLAN.setup, minRR: 4 },
        };
        const result = scoreAssessment(
            plan,
            makeAnswers({ rr: { slippageR: 0, targetR: 4 } }),
        );
        expect(result.componentScores.rr.earned).toBe(
            result.componentScores.rr.max,
        );
    });
});

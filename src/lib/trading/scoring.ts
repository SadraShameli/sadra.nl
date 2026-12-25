import type {
    Answers,
    AssessmentResult,
    ComponentScore,
    Grade,
    Recommendation,
    TradingPlanConfig,
    WeightCategory,
} from './types';

import { assessmentText, codeList, MENTAL_FLAG_KEYS } from './AssessmentText';
import { GRADE_THRESHOLDS, PLAN_TIMEZONE } from './defaults';

const EXCEPTIONAL_EXPECTED_R = 3;

export function findCurrentWindow(
    plan: TradingPlanConfig,
    now: Date = new Date(),
): null | string {
    const hhmm = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        hour12: false,
        minute: '2-digit',
        timeZone: PLAN_TIMEZONE,
    }).format(now);

    for (const window of plan.windows) {
        if (hhmm >= window.start && hhmm <= window.end) return window.id;
    }
    return null;
}

export function scoreAssessment(
    plan: TradingPlanConfig,
    given: Answers,
): AssessmentResult {
    const answers = withPlanWindow(plan, given);
    const redFlags: string[] = [
        ...(plan.knockouts.distracted && answers.mental.distracted
            ? [assessmentText('distracted')]
            : []),
        ...(plan.knockouts.revengeOrFomo && answers.mental.revengeOrFomo
            ? [assessmentText('revengeOrFomo')]
            : []),
        ...(plan.knockouts.boredomHunt && answers.mental.boredomHunt
            ? [assessmentText('inventedSetup')]
            : []),
        ...(plan.knockouts.outsideMacroWindow && !answers.context.windowId
            ? [assessmentText('outsideWindow')]
            : []),
        ...(plan.knockouts.bothSidedLiquidity && answers.dol.bothSided
            ? [assessmentText('bothSided')]
            : []),
        ...(plan.knockouts.dolAlreadyTaken && answers.finals.dolAlreadyTaken
            ? [assessmentText('dolTaken')]
            : []),
    ];
    const slCount =
        (answers.sl.ob ? 1 : 0) +
        (answers.sl.bb ? 1 : 0) +
        (answers.sl.swing ? 1 : 0);
    if (
        plan.knockouts.slNotProtected &&
        slCount < plan.setup.requiredPdArrays
    ) {
        redFlags.push(
            assessmentText('stopUnderProtected', {
                count: slCount,
                required: plan.setup.requiredPdArrays,
            }),
        );
    }

    if (redFlags.length > 0) return makeKnockoutResult(redFlags);

    const mental = scoreMental(answers.mental, plan.weights.mental);
    const context = scoreContext(answers.context, plan.weights.context);
    const bias = scoreBias(answers.bias, plan.weights.bias);
    const dol = scoreDol(answers.dol, plan.weights.dol);
    const state = scoreState(answers.state, plan.weights.state);
    const entry = scoreEntry(answers.entry, plan.weights.entry);
    const sl = scoreStopLoss(
        answers.sl,
        plan.setup.requiredPdArrays,
        plan.weights.sl,
    );
    const rr = scoreRiskReward(answers.rr, plan.setup.minRR, plan.weights.rr);

    const componentScores: Record<WeightCategory, ComponentScore> = {
        bias: bias.score,
        context: context.score,
        dol: dol.score,
        entry: entry.score,
        mental: mental.score,
        rr: rr.score,
        sl: sl.score,
        state: state.score,
    };

    const totalWeight =
        plan.weights.mental +
        plan.weights.context +
        plan.weights.bias +
        plan.weights.dol +
        plan.weights.state +
        plan.weights.entry +
        plan.weights.sl +
        plan.weights.rr;

    const earned =
        mental.score.earned +
        context.score.earned +
        bias.score.earned +
        dol.score.earned +
        state.score.earned +
        entry.score.earned +
        sl.score.earned +
        rr.score.earned;

    const score = totalWeight > 0 ? (earned / totalWeight) * 100 : 0;

    const strengths = [
        ...mental.strengths,
        ...context.strengths,
        ...bias.strengths,
        ...dol.strengths,
        ...state.strengths,
        ...entry.strengths,
        ...sl.strengths,
        ...rr.strengths,
    ];
    const weaknesses = [
        ...mental.weaknesses,
        ...context.weaknesses,
        ...bias.weaknesses,
        ...dol.weaknesses,
        ...state.weaknesses,
        ...entry.weaknesses,
        ...sl.weaknesses,
        ...rr.weaknesses,
    ];
    const improvements = [
        ...bias.improvements,
        ...entry.improvements,
        ...sl.improvements,
        ...rr.improvements,
    ];

    if (answers.finals.overExtended) {
        weaknesses.push(assessmentText('overExtended'));
    }

    const grade = gradeFromScore(score);
    const { recommendation, sizeMultiplier } = recommendationFromGrade(grade);

    return {
        componentScores,
        grade,
        improvements,
        recommendation,
        redFlags,
        score: Math.round(score * 10) / 10,
        strengths,
        suggestedSizeMultiplier: sizeMultiplier,
        weaknesses,
    };
}

function biasNoteKey({ daily, weekly }: Answers['bias']) {
    if (daily === 'unclear') return 'biasUnclearNote';
    if (weekly === daily) return 'biasAlignedNote';
    return weekly === 'unclear' ? 'biasDailyNote' : 'biasOppositeNote';
}

function emptyComponentScores(): Record<WeightCategory, ComponentScore> {
    const blank = { earned: 0, label: '', max: 0, note: '' };
    return {
        bias: blank,
        context: blank,
        dol: blank,
        entry: blank,
        mental: blank,
        rr: blank,
        sl: blank,
        state: blank,
    };
}

function gradeFromScore(score: number): Grade {
    for (const { grade, min } of GRADE_THRESHOLDS) {
        if (score >= min) return grade;
    }
    return 'D';
}

function ltfAligned(
    direction: Answers['bias']['weekly'],
    ltfs: Answers['bias']['weekly'][],
): number {
    return direction === 'unclear'
        ? 0
        : ltfs.filter((d) => d === direction).length;
}

function makeKnockoutResult(redFlags: string[]): AssessmentResult {
    return {
        componentScores: emptyComponentScores(),
        grade: 'F',
        improvements: [assessmentText('knockoutImprovement')],
        recommendation: 'hard-skip',
        redFlags,
        score: 0,
        strengths: [],
        suggestedSizeMultiplier: 0,
        weaknesses: [assessmentText('knockoutViolation')],
    };
}

function recommendationFromGrade(grade: Grade): {
    recommendation: Recommendation;
    sizeMultiplier: number;
} {
    switch (grade) {
        case 'A':
        case 'A+': {
            return { recommendation: 'strong-take', sizeMultiplier: 1 };
        }
        case 'A-':
        case 'B+': {
            return { recommendation: 'take', sizeMultiplier: 1 };
        }
        case 'B':
        case 'B-': {
            return { recommendation: 'marginal', sizeMultiplier: 0.5 };
        }
        case 'C':
        case 'C+': {
            return { recommendation: 'marginal', sizeMultiplier: 0.25 };
        }
        case 'C-':
        case 'D': {
            return { recommendation: 'skip', sizeMultiplier: 0 };
        }
        case 'F': {
            return { recommendation: 'hard-skip', sizeMultiplier: 0 };
        }
    }
}

function scoreBias(
    answers: Answers['bias'],
    max: number,
): {
    improvements: string[];
    score: ComponentScore;
    strengths: string[];
    weaknesses: string[];
} {
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const improvements: string[] = [];
    let earned = 0;

    const weekly = answers.weekly;
    const daily = answers.daily;
    const ltfDirectories = [
        answers.fourHour,
        answers.oneHour,
        answers.fifteenMin,
    ];

    const isHtfAligned = weekly !== 'unclear' && weekly === daily;

    if (isHtfAligned) {
        earned += max * 0.6;
        strengths.push(assessmentText('biasAligned', { direction: weekly }));
    } else if (daily === 'unclear') {
        weaknesses.push(assessmentText('biasUnclear'));
    } else {
        earned += max * 0.35;
        improvements.push(assessmentText('weeklyMissing'));
    }

    const directionalLtf = ltfAligned(
        isHtfAligned ? weekly : daily,
        ltfDirectories,
    );
    if (directionalLtf > 0) {
        earned += max * 0.3 * (directionalLtf / 3);
        if (directionalLtf >= 2)
            strengths.push(assessmentText('lowerTimeframesConfirm'));
    }

    earned +=
        max * 0.1 * Math.min(1, Math.max(0, (answers.conviction - 1) / 9));

    return {
        improvements,
        score: {
            earned: Math.min(earned, max),
            label: 'HTF bias',
            max,
            note: assessmentText(biasNoteKey(answers)),
        },
        strengths,
        weaknesses,
    };
}

function scoreContext(
    answers: Answers['context'],
    max: number,
): { score: ComponentScore; strengths: string[]; weaknesses: string[] } {
    let earned = 0;
    const strengths: string[] = [];
    const weaknesses: string[] = [];

    if (answers.windowId) {
        earned += max * 0.6;
        strengths.push(assessmentText('insideWindow'));
    } else {
        weaknesses.push(assessmentText('outsideWindows'));
    }

    if (answers.windowQuotaUsed) {
        weaknesses.push(assessmentText('quotaUsed'));
    } else {
        earned += max * 0.4;
    }

    return {
        score: {
            earned,
            label: 'Session context',
            max,
            note: assessmentText('contextNote', {
                hours: answers.windowId ? 'inside' : 'outside',
                trades: answers.windowQuotaUsed ? 'used' : 'left',
            }),
        },
        strengths,
        weaknesses,
    };
}

function scoreDol(
    answers: Answers['dol'],
    max: number,
): { score: ComponentScore; strengths: string[]; weaknesses: string[] } {
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    let earned = 0;

    const hasTarget = answers.type !== 'None';
    if (hasTarget) {
        earned += max * 0.4;
        strengths.push(assessmentText('dolClear', { liquidity: answers.type }));
    } else {
        weaknesses.push(assessmentText('dolMissing'));
    }

    if (answers.singular) {
        earned += max * 0.4;
    } else if (hasTarget) {
        weaknesses.push(assessmentText('dolNotSingular'));
    }

    const room = targetRoom(answers.distanceR);
    if (room === 'enough') earned += max * 0.2;
    switch (hasTarget ? room : 'none') {
        case 'enough': {
            strengths.push(
                assessmentText('dolRoom', { distance: answers.distanceR }),
            );

            break;
        }
        case 'far': {
            weaknesses.push(
                assessmentText('dolFar', { distance: answers.distanceR }),
            );

            break;
        }
        case 'near': {
            weaknesses.push(
                assessmentText('dolNear', { distance: answers.distanceR }),
            );

            break;
        }
        case 'none': {
            break;
        }
        // No default
    }

    return {
        score: {
            earned,
            label: 'Draw on liquidity',
            max,
            note: hasTarget
                ? assessmentText('dolNote', {
                      clarity: answers.singular ? 'single' : 'several',
                      room,
                      target: 'chosen',
                  })
                : assessmentText('dolNoneNote'),
        },
        strengths,
        weaknesses,
    };
}

function scoreEntry(
    answers: Answers['entry'],
    max: number,
): {
    improvements: string[];
    score: ComponentScore;
    strengths: string[];
    weaknesses: string[];
} {
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const improvements: string[] = [];
    let earned = 0;

    if (answers.onFvg) earned += max * 0.4;

    const count = answers.confluences.length;
    earned += max * 0.6 * Math.min(1, count / 3);

    if (count >= 3) {
        strengths.push(
            assessmentText('confluencesStacked', {
                confluences: codeList(answers.confluences),
                count,
            }),
        );
    } else if (count > 0) {
        improvements.push(
            assessmentText('confluencesMissing', { count: 3 - count }),
        );
    } else {
        weaknesses.push(assessmentText('confluencesNone'));
    }

    return {
        improvements,
        score: {
            earned,
            label: 'Entry quality',
            max,
            note: assessmentText('confluencesNote', { count }),
        },
        strengths,
        weaknesses,
    };
}

function scoreMental(
    answers: Answers['mental'],
    max: number,
): { score: ComponentScore; strengths: string[]; weaknesses: string[] } {
    const fails = MENTAL_FLAG_KEYS.filter((flag) => answers[flag]);

    const earned = Math.max(0, max * (1 - fails.length / 4));
    const strengths: string[] = [];
    const weaknesses: string[] = [];

    if (fails.length === 0) {
        strengths.push(assessmentText('mentalClear'));
    } else {
        weaknesses.push(
            assessmentText('mentalFlagged', { flags: codeList(fails) }),
        );
    }

    return {
        score: {
            earned,
            label: 'Mental state',
            max,
            note:
                fails.length === 0
                    ? assessmentText('mentalClearNote')
                    : assessmentText('mentalFlagsNote', {
                          count: fails.length,
                      }),
        },
        strengths,
        weaknesses,
    };
}

function scoreRiskReward(
    answers: Answers['rr'],
    minRR: number,
    max: number,
): {
    improvements: string[];
    score: ComponentScore;
    strengths: string[];
    weaknesses: string[];
} {
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const improvements: string[] = [];

    const expected = Math.max(0, answers.targetR - answers.slippageR);
    let earned = 0;

    if (expected >= minRR && expected >= EXCEPTIONAL_EXPECTED_R) {
        earned = max;
        strengths.push(assessmentText('rrExceptional', { expected }));
    } else if (expected >= minRR) {
        earned =
            max *
            (0.7 +
                0.3 *
                    Math.min(
                        1,
                        (expected - minRR) /
                            Math.max(0.1, EXCEPTIONAL_EXPECTED_R - minRR),
                    ));
        strengths.push(
            assessmentText('rrMeetsMinimum', { expected, minimum: minRR }),
        );
    } else if (expected > 0) {
        earned = max * 0.3;
        weaknesses.push(
            assessmentText('rrBelowMinimum', { expected, minimum: minRR }),
        );
        improvements.push(assessmentText('rrLiftTarget', { minimum: minRR }));
    } else {
        weaknesses.push(assessmentText('rrZero'));
    }

    return {
        improvements,
        score: {
            earned,
            label: 'Risk / reward',
            max,
            note: assessmentText('rrNote', { expected }),
        },
        strengths,
        weaknesses,
    };
}

function scoreState(
    answers: Answers['state'],
    max: number,
): { score: ComponentScore; strengths: string[]; weaknesses: string[] } {
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    let earned = 0;

    if (answers.opposingSweep) {
        earned += max * 0.3;
        strengths.push(assessmentText('sweepPresent'));
    } else {
        weaknesses.push(assessmentText('sweepMissing'));
    }

    if (answers.displacement === 'toward') {
        earned += max * 0.35;
        strengths.push(assessmentText('displacementToward'));
    } else if (answers.displacement === 'away') {
        weaknesses.push(assessmentText('displacementAway'));
    }

    const isCoherent =
        (answers.dayType === 'balanced' && answers.setupType === 'reversal') ||
        (answers.dayType === 'imbalanced' &&
            answers.setupType === 'continuation');

    if (isCoherent) {
        earned += max * 0.35;
        strengths.push(
            assessmentText(
                answers.dayType === 'balanced'
                    ? 'balancedCoherent'
                    : 'imbalancedCoherent',
            ),
        );
    } else {
        weaknesses.push(assessmentText('incoherent'));
    }

    return {
        score: {
            earned,
            label: 'Market state',
            max,
            note: assessmentText('stateNote', {
                fit: isCoherent ? 'fits' : 'differs',
                move: answers.displacement,
                sweep: answers.opposingSweep ? 'taken' : 'missing',
            }),
        },
        strengths,
        weaknesses,
    };
}

function scoreStopLoss(
    answers: Answers['sl'],
    requiredPdArrays: number,
    max: number,
): {
    improvements: string[];
    score: ComponentScore;
    strengths: string[];
    weaknesses: string[];
} {
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const improvements: string[] = [];

    const count =
        (answers.ob ? 1 : 0) + (answers.bb ? 1 : 0) + (answers.swing ? 1 : 0);

    const earned = max * Math.min(1, count / Math.max(1, requiredPdArrays));

    if (count >= requiredPdArrays) {
        strengths.push(
            assessmentText('stopProtected', {
                count,
                required: requiredPdArrays,
            }),
        );
    } else if (count > 0) {
        improvements.push(
            assessmentText('stopMissingArrays', {
                count: requiredPdArrays - count,
            }),
        );
    } else {
        weaknesses.push(assessmentText('stopExposed'));
    }

    return {
        improvements,
        score: {
            earned,
            label: 'Stop protection',
            max,
            note: assessmentText('stopNote', {
                count,
                required: requiredPdArrays,
            }),
        },
        strengths,
        weaknesses,
    };
}

function targetRoom(distanceR: number): 'enough' | 'far' | 'near' | 'none' {
    if (distanceR <= 0) return 'none';
    if (distanceR < 1.5) return 'near';
    return distanceR > 5 ? 'far' : 'enough';
}

function withPlanWindow(plan: TradingPlanConfig, answers: Answers): Answers {
    const { context } = answers;
    return plan.windows.some(({ id }) => id === context.windowId)
        ? answers
        : { ...answers, context: { ...context, windowId: null } };
}

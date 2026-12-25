export const tradeChecklistReportMessages = {
    changeAnswers: 'Change answers',
    comparable:
        '{count, plural, one {# trade} other {# trades}} with this grade, {withR, number} with a result in R.',
    comparableAll:
        '{count, plural, one {# trade} other {# trades}} with this grade.',
    headlines: {
        hardSkip: 'Do not take this trade.',
        marginal: 'Doubtful setup: risk {sized} instead of {base}.',
        marginalSitOut: 'Skip this one.',
        skip: 'Skip this setup.',
        strongTake: 'Take this trade at full risk ({sized}).',
        take: 'Take this trade ({sized}).',
    },
    hindsight: 'Your results with grade {grade}',
    hindsightMissing:
        '{count, plural, =0 {No trade with this grade has} one {Only # trade with this grade has} other {Only # trades with this grade have}} a result. From {needed, number} on you see how they ended.',
    improvements: 'How to make this setup better',
    normalRisk: 'Normal risk: {risk}',
    notScored: 'Not scored',
    notScoredDescription:
        'One of your own rules ruled out this trade, so the parts have no score.',
    notWeighted: 'Does not count',
    plan: 'Plan: {plan}',
    recordOutcome: 'Record result',
    restart: 'Start again',
    save: 'Save',
    saveAndRecord: 'Save and add result',
    saved: 'Saved',
    saveFailed: 'The trade could not be saved.',
    scorecard: 'Score per part',
    unsaved: 'Not saved yet',
    whatNow: 'What to do now',
    whySkip: 'Why to skip it',
    whyTake: 'Why to take it',
} as const;

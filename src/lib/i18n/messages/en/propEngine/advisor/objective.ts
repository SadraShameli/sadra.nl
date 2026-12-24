export const propEngineAdvisorObjectiveMessages = {
    label: {
        'cycle-cash': 'cycle cash',
        'monthly-net': 'monthly net',
        'ruin-first': 'ruin first',
    },
    ruinFirstNotApplicable:
        'RuinFirst only ranks which plan to buy next: evals risk the most the constraints allow, for speed to funded rather than pass rate, and funded risk is a fixed amount, not chosen by an objective. Ranking sizing by ruin first would recommend conservative eval sizing, so eval rungs, funded risk and documented rules keep ranking by MonthlyNet.',
    text: {
        'cycle-cash':
            'Ranks by expected cash per eval-to-funded cycle, an eval-stage proxy.',
        'monthly-net': 'Ranks by expected monthly net.',
        'ruin-first':
            'Ranks which plan to buy only; it never sizes eval rungs or funded risk.',
        'speed-to-funded':
            'Ranks by speed to funded, not by expected monthly net.',
    },
} as const;

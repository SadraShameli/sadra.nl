export const propEngineAdvisorObjectiveMessages = {
    label: {
        'cycle-cash': 'Net per cycle',
        'monthly-net': 'Net per month',
        'ruin-first': 'Survive first',
    },
    ruinFirstNotApplicable:
        'This table is sorted by net per month, because your goal has no effect here.',
    text: {
        'cycle-cash':
            'Puts plans first that earn the most from eval to funded.',
        'monthly-net': 'Puts plans first that earn the most per month.',
        'ruin-first':
            'Only sorts the plans to buy, never your risk per trade. Plans that earn money per attempt come first, the smallest chance of a loss on top. The other plans follow by net per month.',
        'speed-to-funded': 'Puts the fastest way to a funded account first.',
    },
} as const;

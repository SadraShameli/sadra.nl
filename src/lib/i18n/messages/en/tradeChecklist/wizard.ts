export const tradeChecklistWizardMessages = {
    accountCaption: '{account} account',
    accountType: 'Account type',
    back: 'Back',
    bias: { bearish: 'Down', bullish: 'Up', unclear: 'Unclear' },
    biasConviction: 'How sure you are of the direction',
    biasLegend: 'Direction, {timeframe}',
    bothSided: 'Price targets on both sides?',
    bothSidedDescription: 'If yes, there is no trade until one is reached.',
    clearAll: 'Clear selection',
    dayType: 'Kind of day',
    dayTypeHints: {
        balanced: 'Suits a reversal',
        imbalanced: 'Suits a continuation',
    },
    dayTypes: { balanced: 'Sideways', imbalanced: 'One direction' },
    displacement: 'Last strong move',
    displacementHints: {
        away: 'Against the trade',
        none: 'No strong move yet',
        toward: 'Supports the trade',
    },
    displacements: {
        away: 'Away from the target',
        none: 'None yet',
        toward: 'Toward the target',
    },
    dolDistance: 'Distance to the target (R)',
    dolSingular: 'One clear price target',
    dolSingularDescription: 'One level above or below the price.',
    dolTaken: 'Price target already reached',
    dolTakenDescription: 'If yes, there is no trade.',
    dolType: 'Kind of price target',
    expectedSlippage: 'Expected slippage (R)',
    flag: 'Warning',
    gradeSetup: 'Grade this setup',
    knockoutFlag: 'No trade',
    macroWindow: 'Trading hours now',
    mental: {
        boredomHunt: 'Am I looking for a trade because I want to trade?',
        distracted: 'Does anything distract me?',
        hesitation: 'Am I afraid while the setup is fine?',
        revengeOrFomo: 'Did I just miss a trade or take a loss?',
    },
    mentalRules: {
        boredomHunt: 'If you have to search for it, it is not there.',
        distracted: 'Do not trade without full attention.',
        hesitation:
            'If the setup is right, take it. Do not wait for more proof.',
        revengeOrFomo: 'Do not try to win it back. Wait for the next session.',
    },
    narrativeCoherent: 'Day and setup fit together',
    narrativeCoherentDetail: 'This kind of setup suits this kind of day.',
    narrativeMismatch: 'Day and setup do not fit',
    narrativeMismatchDetail:
        'A sideways day suits a reversal, a day with one direction suits a continuation.',
    next: 'Next',
    notesPlaceholder: 'Anything you want to remember about this trade.',
    opposingSweep: 'Stops on the other side were taken',
    opposingSweepDescription:
        'Did price first go through a high or low in the other direction?',
    outsideWindow: 'Outside trading hours: no trade',
    overExtended: 'The market has already moved far',
    overExtendedDescription: 'Getting in late costs points.',
    planMinimum: 'Minimum of your plan: {minimum, number}R',
    planMinimumBelow: 'Below the minimum of your plan',
    planMinimumDetail:
        'Target minus slippage. Your plan asks for {minimum, number}R.',
    planMinimumMet: 'Meets the minimum of your plan',
    quotaDescription:
        'Your plan allows {limit, plural, one {# trade} other {# trades}} per window on each account.',
    quotaUsed: 'Trades of this window already taken?',
    riskHint: '{amount} risk',
    riskThisTrade: 'Risk this trade',
    selectAll: 'Select all',
    setupTypeHints: {
        continuation: 'Along with the direction',
        reversal: 'At the edge of the price range',
    },
    softFlag: 'Costs points',
    step: 'Step {step, number} of {steps, number}',
    steps: {
        bias: {
            subtitle:
                'Look at the weekly chart first, then the daily and lower ones.',
            title: 'Direction',
        },
        context: {
            subtitle: 'The time, the account and the trades you have left.',
            title: 'Session',
        },
        dol: {
            subtitle: 'Where price is going: one level above or below.',
            title: 'Price target',
        },
        entry: {
            subtitle:
                'The more reasons at the same price, the higher the grade.',
            title: 'Entry',
        },
        finals: {
            subtitle: 'Last warnings and your notes.',
            title: 'Final checks',
        },
        mental: {
            subtitle: 'One yes here means no trade.',
            title: 'State of mind',
        },
        rr: {
            subtitle:
                'What you win after slippage, compared with the minimum of your plan.',
            title: 'Reward to risk',
        },
        sl: {
            subtitle:
                'The stop must sit behind enough price zones, or there is no trade.',
            title: 'Stop protection',
        },
        state: {
            subtitle: 'The last moves and what kind of day it is.',
            title: 'Market',
        },
    },
    stopExposed: 'No trade: the stop is not protected',
    stopHints: {
        bb: 'The stop sits behind a breaker block.',
        ob: 'The stop sits behind an order block.',
        swing: 'The stop sits behind a clear high or low.',
    },
    stopProtected: 'Stop is protected',
    stopRequirement:
        'Your plan asks for {required, plural, one {# price zone} other {# price zones}} behind the stop.',
    stops: {
        bb: 'Behind a breaker block',
        ob: 'Behind an order block',
        swing: 'Behind a clear high or low',
    },
    targetR: 'Target (R)',
    timeframes: {
        daily: 'Day',
        fifteenMin: '15 minutes',
        fourHour: '4 hours',
        oneHour: '1 hour',
        weekly: 'Week',
    },
} as const;

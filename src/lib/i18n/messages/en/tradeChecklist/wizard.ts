export const tradeChecklistWizardMessages = {
    accountType: 'Account type',
    back: 'Back',
    bias: { bearish: 'Down', bullish: 'Up', unclear: 'Unclear' },
    biasConviction: 'How sure you are of the direction',
    biasLegend: 'Direction, {timeframe}',
    bothSided: 'Are there price targets on both sides?',
    bothSidedDescription: 'Price can go either way: wait until one is reached.',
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
    dolTaken: 'Is the price target already reached?',
    dolTakenDescription: 'Then there is little left to win.',
    dolType: 'Kind of price target',
    done: 'Done',
    effects: {
        costsPoints: 'Yes: costs points.',
        none: 'Yes: changes nothing in your plan.',
        noTrade: 'Yes: no trade.',
        warningOnly: 'Yes: only a warning.',
    },
    expectedSlippage: 'Expected slippage (R)',
    gradeSetup: 'Grade this setup',
    hours: {
        closed: 'Now {now}. No trading hours in your plan.',
        later: 'Now {now}. Next window on {start}.',
        next: 'Now {now}. Next window at {start}, in {wait}.',
        open: 'Now {now}. You are inside a window until {end}.',
        wait: '{hours, plural, =0 {} other {# h }}{minutes, number} min',
        yours: '{start} to {end} for you',
    },
    jump: 'Go to a step',
    macroWindow: 'Trading hours (New York time)',
    mental: {
        boredomHunt: 'Am I looking for a trade because I want to trade?',
        distracted: 'Does anything distract me?',
        hesitation: 'Am I afraid while the setup is fine?',
        revengeOrFomo: 'Did I just miss a trade or take a loss?',
    },
    mentalRules: {
        boredomHunt: 'If you have to search for it, it is not there.',
        distracted: 'A trade needs your full attention.',
        hesitation: 'If the setup is right, take it.',
        revengeOrFomo: 'Do not try to win it back. Wait for the next session.',
    },
    narrativeCoherent: 'Day and setup fit together',
    narrativeCoherentDetail: 'This kind of setup suits this kind of day.',
    narrativeMismatch: 'Day and setup do not fit',
    narrativeMismatchDetail:
        'A sideways day suits a reversal, a day with one direction suits a continuation.',
    next: 'Next',
    noTargetHint: 'Costs points',
    notesPlaceholder: 'Anything you want to remember about this trade.',
    opposingSweep: 'Stops on the other side were taken',
    opposingSweepDescription:
        'Did price first go through a high or low in the other direction?',
    outsideWindow: 'Outside your trading hours',
    overExtended: 'Has the market already moved far?',
    overExtendedDescription: 'You may be late.',
    planMinimumBelow: 'Below the minimum of your plan',
    planMinimumDetail:
        'Target minus slippage. Your plan asks for at least {minimum, number}R.',
    planMinimumMet: 'Meets the minimum of your plan',
    planMinimumOpen: 'Enter a target to compare it with your plan',
    progress: 'Progress of the checklist',
    quotaDescription:
        'Your plan allows {limit, plural, one {# trade} other {# trades}} per window on each account.',
    quotaUsed: 'Have you already taken the trades of this window?',
    riskHint: '{amount} risk',
    ruleEffects: {
        costsPoints: 'This costs points.',
        none: 'This changes nothing in your plan.',
        noTrade: 'Your plan rules out a trade.',
        warningOnly: 'This is only a warning.',
    },
    setupTypeHints: {
        continuation: 'Along with the direction',
        reversal: 'At the edge of the price range',
    },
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
            subtitle:
                'Answer honestly. Below each question you see what a yes does.',
            title: 'State of mind',
        },
        rr: {
            subtitle:
                'What you win after slippage, compared with the minimum of your plan.',
            title: 'Reward to risk',
        },
        sl: {
            subtitle: 'What stands between the price and your stop.',
            title: 'Stop protection',
        },
        state: {
            subtitle: 'The last moves and what kind of day it is.',
            title: 'Market',
        },
    },
    stopEffects: {
        costsPoints: 'With fewer it costs points.',
        none: 'With fewer nothing changes.',
        noTrade: 'With fewer there is no trade.',
        warningOnly: 'With fewer you get a warning.',
    },
    stopExposed: 'Stop is not protected enough',
    stopOpen: 'Tick what protects your stop',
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
    windowClosed: 'This window is not open now',
    windowClosedDetail: 'The checklist counts it as inside your trading hours.',
} as const;

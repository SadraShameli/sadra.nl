export const tradeChecklistWizardMessages = {
    accountCaption: '{account} account',
    accountType: 'Account type',
    back: 'Back',
    bias: { bearish: 'Bear', bullish: 'Bull', unclear: 'Unclear' },
    biasConviction: 'Bias conviction',
    biasLegend: '{timeframe} bias',
    bothSided: 'Both-sided liquidity?',
    bothSidedDescription: 'Knockout if on: sit out until one side is taken.',
    clearAll: 'Clear all',
    dayType: 'Day type',
    dayTypeHints: {
        balanced: 'Favors reversal',
        imbalanced: 'Favors continuation',
    },
    dayTypes: { balanced: 'Balanced', imbalanced: 'Imbalanced' },
    displacement: 'Recent displacement direction',
    displacementHints: {
        away: 'Against the trade',
        none: 'No expansion yet',
        toward: 'Supports the trade',
    },
    displacements: { away: 'Away', none: 'None yet', toward: 'Toward DOL' },
    dolDistance: 'Distance to DOL (R)',
    dolSingular: 'Singular and clearly defined DOL',
    dolSingularDescription: 'One clear level above or below price.',
    dolTaken: 'DOL already taken or invalidated',
    dolTakenDescription: 'Knockout. If yes, the trade is invalid.',
    dolType: 'DOL type',
    expectedSlippage: 'Expected slippage (R)',
    flag: 'flag',
    gradeSetup: 'Grade my setup',
    knockoutFlag: 'knockout',
    macroWindow: 'Current macro window',
    mental: {
        boredomHunt: 'Am I inventing a trade because I want to trade?',
        distracted: 'Distracted by anything?',
        hesitation: 'Am I scared but the setup is valid?',
        revengeOrFomo: 'Just missed a trade or took a loss?',
    },
    mentalRules: {
        boredomHunt:
            'If you hop timeframes hunting setups, it isn’t there. Walk away.',
        distracted: 'If full focus isn’t possible, do not trade.',
        hesitation:
            'If technicals are met, execute. Don’t wait for extra confirmation from fear.',
        revengeOrFomo:
            'Don’t chase fills or force trades to recoup. Wait for the next clean session.',
    },
    narrativeCoherent: 'Coherent narrative',
    narrativeCoherentDetail: 'Day type and setup type tell the same story.',
    narrativeMismatch: 'Narrative mismatch',
    narrativeMismatchDetail:
        'Balanced days favor reversal, imbalanced days favor continuation.',
    next: 'Next',
    notesPlaceholder: 'Free-form context for the journal.',
    opposingSweep: 'Recent sweep of opposing liquidity',
    opposingSweepDescription:
        'Did price recently take stops in the opposite direction?',
    outsideWindow: 'Outside macro window: knockout active.',
    overExtended: 'Market already expanded too far',
    overExtendedDescription:
        'Soft flag: late entries get penalized in scoring.',
    planMinimum: 'Plan minimum: {minimum, number}R',
    planMinimumBelow: 'Below the plan minimum',
    planMinimumDetail:
        'Target minus slippage. Plan minimum is {minimum, number}R.',
    planMinimumMet: 'Meets the plan minimum',
    quotaDescription:
        'Plan limit: {limit, plural, one {# trade} other {# trades}} per window per account.',
    quotaUsed: "Already used this window's quota?",
    riskHint: '{amount} risk',
    riskThisTrade: 'Risk this trade',
    selectAll: 'Select all',
    setupTypeHints: {
        continuation: 'Toward the HTF draw',
        reversal: 'At a range extreme',
    },
    softFlag: 'soft flag',
    step: 'Step {step, number} of {steps, number}',
    steps: {
        bias: {
            subtitle:
                'Read order flow top-down. Weekly first, then daily, then drop if needed.',
            title: 'HTF → LTF bias',
        },
        context: {
            subtitle: 'Macro window, account type, and quota status.',
            title: 'Session context',
        },
        dol: {
            subtitle:
                'Where the market is going. A singular price level above or below.',
            title: 'Draw on liquidity',
        },
        entry: {
            subtitle:
                'FVG anchor + confluences. The more PD arrays stacked, the higher the grade.',
            title: 'Entry quality',
        },
        finals: {
            subtitle:
                'Late-stage red flags and free-form notes for the journal.',
            title: 'Final checks',
        },
        mental: {
            subtitle:
                'Knockouts. Any flag here means stand down: execution risk outweighs setup quality.',
            title: 'Pre-flight: mental state',
        },
        rr: {
            subtitle: 'Target R after slippage vs your plan minimum.',
            title: 'Risk / reward',
        },
        sl: {
            subtitle:
                'SL must sit behind the required count of PD arrays. Otherwise: knockout.',
            title: 'Stop-loss protection',
        },
        state: {
            subtitle:
                'Recent sweeps, displacement direction, and whether the day favors reversal or continuation.',
            title: 'Market state',
        },
    },
    stopExposed: 'Knockout: stop is exposed',
    stopHints: {
        bb: 'SL sits behind a clear BB structure.',
        ob: 'SL sits behind a clear OB structure.',
        swing: 'SL is at a defined swing high/low, not a random level.',
    },
    stopProtected: 'Stop is protected',
    stopRequirement:
        'The plan requires {required, plural, one {# PD array} other {# PD arrays}} behind the stop.',
    stops: {
        bb: 'Stop paired with Breaker Block',
        ob: 'Stop paired with Order Block',
        swing: 'Stop at clear swing point',
    },
    targetR: 'Target R',
    timeframes: {
        daily: 'Daily',
        fifteenMin: '15m',
        fourHour: '4H',
        oneHour: '1H',
        weekly: 'Weekly',
    },
} as const;

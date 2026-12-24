export const tradeChecklistReasonsMessages = {
    balancedCoherent:
        'Balanced day with reversal at range extreme: coherent narrative.',
    biasAligned: 'Weekly + daily aligned {direction}.',
    biasAlignedNote: 'Weekly + daily aligned',
    biasPartialNote: 'Partial alignment',
    biasUnclear: 'Higher-timeframe bias unclear.',
    bothSided: 'Both-sided liquidity: sit out until one side is taken.',
    confluencesMissing:
        'Add {count, plural, one {# more confluence} other {# more confluences}} at entry to reach A-tier setup quality.',
    confluencesNone: 'No paired confluences at entry.',
    confluencesNote:
        '{count, plural, one {# confluence} other {# confluences}}',
    confluencesStacked:
        '{count, number} confluences stacked at entry ({confluences}).',
    displacementAway:
        'Displacement away from DOL: order flow conflicts with the setup.',
    displacementToward:
        'Displacement is pointing toward the draw on liquidity.',
    distracted: 'Distracted: execution risk too high to trade.',
    dolClear: 'Clear draw on liquidity ({liquidity}).',
    dolFar: 'Draw {distance, number}R away: risk of mid-leg failure.',
    dolMissing: 'No defined draw on liquidity.',
    dolNear: 'Draw only {distance, number}R away: limited room.',
    dolNotSingular: 'Draw on liquidity is not singular / well-defined.',
    dolRoom: 'Draw is {distance, number}R away: clean target room.',
    dolTaken: 'Draw on liquidity already taken or invalidated.',
    flags: {
        boredomHunt: 'boredom-driven setup hunt',
        distracted: 'lack of focus',
        hesitation: 'hesitation',
        revengeOrFomo: 'revenge / FOMO impulse',
    },
    fvgEntry: 'Entering on a Fair Value Gap.',
    fvgMissing: 'Entry is not anchored to an FVG.',
    hesitation: 'Hesitation flagged: execution may not match plan.',
    imbalancedCoherent:
        'Imbalanced day with HTF continuation: coherent narrative.',
    incoherent:
        'Setup type does not match the day type (incoherent narrative).',
    insideWindow: 'Currently inside an approved macro time window.',
    inventedSetup: 'Setup is invented out of boredom. Walk away.',
    knockoutImprovement:
        'Wait for the next valid window with a clean mental state and protected setup.',
    knockoutViolation: 'Knockout violation prevents this trade.',
    lowerTimeframesConfirm: 'Lower timeframes confirm the HTF read.',
    mentalClear:
        'All four mental-state checks passed: clean execution mindset.',
    mentalClearNote: 'Clear-headed.',
    mentalFlagged: 'Mental flags raised: {flags}.',
    mentalFlagsNote: '{count, plural, one {# flag} other {# flags}}.',
    outsideWindow: 'Outside macro time window.',
    outsideWindows: 'Outside the defined macro windows.',
    overExtended: 'Market already expanded too far: late entry risk.',
    quotaUsed: 'Window quota already used on this account.',
    revengeOrFomo: 'Revenge / FOMO impulse detected. Stand down.',
    rrBelowMinimum:
        'Expected {expected, number, ::.0}R is below plan minimum of {minimum, number}R.',
    rrExceptional:
        'Expected {expected, number, ::.0}R after slippage: exceptional payoff.',
    rrLiftTarget:
        'Lift target or tighten stop to reach at least {minimum, number}R net.',
    rrMeetsMinimum:
        'Expected {expected, number, ::.0}R meets plan minimum ({minimum, number}R).',
    rrNote: '{expected, number, ::.0}R net',
    rrZero: 'Expected R is zero or negative after slippage.',
    stopExposed: 'Stop loss is not protected by any PD array.',
    stopMissingArrays:
        'Add {count, plural, one {# more PD array} other {# more PD arrays}} at the stop to reach required protection.',
    stopNote: '{count, number}/{required, number}',
    stopProtected:
        'Stop protected by {count, number} PD arrays (target {required, number}).',
    stopUnderProtected:
        'Stop has only {count, number}/{required, number} PD arrays, so protection is insufficient.',
    sweepMissing: 'No recent opposing sweep, so entries are less protected.',
    sweepPresent: 'Recent sweep of opposing liquidity present.',
    weeklyMissing: 'Wait for weekly alignment to push this into A-tier bias.',
} as const;

export const tradeChecklistReasonsMessages = {
    balancedCoherent: 'A sideways day with a reversal at the edge: that fits.',
    biasAligned: 'The weekly and daily direction agree: {direction}.',
    biasAlignedNote: 'Week and day agree',
    biasDailyNote: 'Only the daily direction is clear',
    biasOppositeNote: 'Week and day disagree',
    biasPartialNote: 'Partly the same direction',
    biasUnclear: 'The direction on the higher charts is unclear.',
    biasUnclearNote: 'No clear daily direction',
    bothSided: 'Price targets on both sides: wait until one is reached.',
    confluencesMissing:
        'Find {count, plural, one {# more reason} other {# more reasons}} at the entry for full points.',
    confluencesNone: 'No other reasons at the entry.',
    confluencesNote: '{count, plural, one {# reason} other {# reasons}}',
    confluencesStacked: '{count, number} reasons at the entry ({confluences}).',
    contextNote:
        '{hours, select, inside {Trading window chosen} other {Outside your trading hours}}, {trades, select, left {trades left} other {no trades left}}',
    directions: { bearish: 'down', bullish: 'up', unclear: 'unclear' },
    displacementAway: 'The last strong move goes away from your target.',
    displacementToward: 'The last strong move goes toward your target.',
    distracted: 'You are distracted: do not trade.',
    dolClear: 'Clear price target ({liquidity}).',
    dolFar: 'The target is {distance, number}R away: price may turn before it.',
    dolMissing: 'No price target chosen.',
    dolNear: 'The target is only {distance, number}R away: little room.',
    dolNoneNote: 'No target chosen',
    dolNote:
        '{target, select, chosen {Target chosen} other {No target chosen}}, {clarity, select, single {one clear level} other {not one clear level}}, {room, select, enough {enough room} near {little room} far {far away} other {no distance}}',
    dolNotSingular: 'There is not one clear price target.',
    dolRoom: 'The target is {distance, number}R away: enough room.',
    dolTaken: 'The price target was already reached.',
    flags: {
        boredomHunt: 'boredom',
        distracted: 'distraction',
        hesitation: 'hesitation',
        revengeOrFomo: 'revenge or fear of missing out',
    },
    fvgEntry: 'The entry is in a price gap (fair value gap).',
    fvgMissing: 'The entry is not in a price gap (fair value gap).',
    hesitation: 'You hesitate: you may not follow the plan.',
    imbalancedCoherent:
        'A day with one direction and a trade along with it: that fits.',
    incoherent: 'The setup does not fit the kind of day.',
    insideWindow: 'You chose one of your trading windows.',
    inventedSetup: 'You look for a trade out of boredom. Leave it.',
    knockoutImprovement:
        'Wait for the next window, with a clear head and a protected stop.',
    knockoutViolation: 'One of your own rules rules out this trade.',
    lowerTimeframesConfirm: 'The lower charts point the same way.',
    mentalClear: 'Clear head: all four checks are fine.',
    mentalClearNote: 'Clear head',
    mentalFlagged: 'State of mind: {flags}.',
    mentalFlagsNote: '{count, plural, one {# warning} other {# warnings}}',
    outsideWindow: 'Outside your trading hours.',
    outsideWindows: 'Outside your trading hours.',
    overExtended: 'The market has already moved too far: you may be late.',
    quotaUsed: 'You already took the trades of this window on this account.',
    revengeOrFomo:
        'You want to win back a loss or fear missing out. Do not trade.',
    rrBelowMinimum:
        'Expected {expected, number, ::.##}R is below the minimum of your plan, {minimum, number}R.',
    rrExceptional:
        'Expected {expected, number, ::.##}R after slippage: very good.',
    rrLiftTarget:
        'Move the target up or the stop closer to get at least {minimum, number}R.',
    rrMeetsMinimum:
        'Expected {expected, number, ::.##}R is above the minimum of your plan, {minimum, number}R.',
    rrNote: '{expected, number, ::.##}R net',
    rrZero: 'After slippage nothing is left to win.',
    stateNote:
        '{sweep, select, taken {Stops taken first} other {Stops not taken first}}, {move, select, toward {last move toward the target} away {last move away from the target} other {no strong move yet}}, {fit, select, fits {setup fits the day} other {setup does not fit the day}}',
    stopExposed: 'No price zone protects the stop.',
    stopMissingArrays:
        'Find {count, plural, one {# more price zone} other {# more price zones}} to protect the stop.',
    stopNote: '{count, number} of {required, number}',
    stopProtected:
        '{count, number} price zones protect the stop ({required, number} needed).',
    stopUnderProtected:
        '{count, plural, =0 {No price zone protects} one {Only # of the {required, number} price zones protects} other {Only # of the {required, number} price zones protect}} the stop.',
    sweepMissing: 'Price did not take the stops on the other side first.',
    sweepPresent: 'Price first took the stops on the other side.',
    weeklyMissing: 'Wait until the weekly direction agrees for more points.',
} as const;

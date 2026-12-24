export const bustEvidenceMessages = {
    decisionsFollowed:
        '{count, plural, one {{count, number} recorded decision} other {{count, number} recorded decisions}}, none above the accepted risk; the bust cause is max drawdown',
    riskAboveAccepted:
        'Actual risk {actual} exceeded the accepted risk {accepted}',
    ruleBreach:
        'The bust cause "{cause}" is a rule breach, not a drawdown reached while trading within the plan',
    violation:
        'A {violation} violation was recorded on {date}, inside the attempt window',
} as const;

export const dayLossMessages = {
    evalFeeHeuristic: '{amount} of estimated eval value',
    evalFeeHeuristicNote:
        'an eval loss is an approximation scaled to the retry fee, valid near a fresh eval; the fees already paid are never counted',
    evalFromStateValue: '{amount} of eval value lost between the two snapshots',
    evalFromStateValueNote:
        'an eval loss priced from the account state is the drop in its from-state value between the two snapshots, from the same simulated trials and seed',
    fundedWithdrawable: '{amount} of withdrawable on funded accounts',
    fundedWithdrawableNote:
        'a funded loss is the withdrawable above the retained cushion that was lost, so a loss that stays below the cushion shows as zero',
} as const;

export const liveTransferMessages = {
    'more-transfers-than-funded-months':
        '{transfers, plural, one {{transfers, number} transfer} other {{transfers, number} transfers}} against {count, plural, one {{count, number} funded account-month} other {{count, number} funded account-months}}',
    'more-transfers-than-payouts':
        '{transfers, plural, one {{transfers, number} transfer} other {{transfers, number} transfers}} against {count, plural, one {{count, number} paid payout} other {{count, number} paid payouts}}',
    'no-funded-months': 'no funded account-months yet',
    'no-paid-payouts': 'no paid payouts yet',
} as const;

export const metricNoteMessages = {
    adherenceStep: 'one rounding step, because a decision records no stop',
    consistencyTargetDoubles: 'target doubles',
    marginAboveBreakeven:
        'Above breakeven only when the pass-rate interval alone clears the breakeven pass rate; the payout-rate and average-payout intervals are not applied.',
    noRecordedCost:
        'A violation with no recorded cost counts toward its count only, never its cost total.',
    notPathAdjusted:
        'Not path-adjusted: a skipped trade changes later drawdown and bust paths, so this is a cash-basis estimate only.',
    personalCushion: 'retaining {amount} as your personal retained cushion',
} as const;

export const sampleNoteMessages = {
    allLost:
        '{count, plural, =1 {The only attempt} other {All {count} attempts}} lost money (copied accounts count once)',
    noneLost:
        '{count, plural, =1 {The only attempt has not} other {None of the {count} attempts}} lost money yet (copied accounts count once), so the risk of a loss cannot be estimated',
    tooFew: '{count, plural, one {{count} ended attempt (copied accounts count once) is} other {{count} ended attempts (copied accounts count once) are}}{minimum, select, none {} other { below your minimum of {minimum},}} too few to tell whether there is an edge',
    tooFewForRate: 'n = {count}, too few for a rate',
} as const;

export const scaleGateMessages = {
    'not-enough-sample': 'Not enough sample',
    'not-positive-after-cost': 'Not positive after cost',
    ready: 'Ready to scale',
    'thresholds-not-set': 'Sample thresholds not set',
} as const;

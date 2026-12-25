export const bustEvidenceMessages = {
    decisionsFollowed:
        'You followed your plan in {count, plural, one {{count, number} decision} other {{count, number} decisions}} and lost the account to the drawdown',
    riskAboveAccepted:
        'You risked {actual}, more than the {accepted} you had accepted',
    ruleBreach: 'You lost the account because a rule was broken: {cause}',
    violation: 'You added a violation on {date}: {violation}',
} as const;

export const dayLossMessages = {
    evalFeeHeuristic: 'about {amount} on evals',
    evalFeeHeuristicNote:
        'the loss on an eval is an estimate based on what a new attempt costs',
    evalFromStateValue: '{amount} on evals',
    evalFromStateValueNote:
        'the loss on an eval is how much less it is worth than at the previous balance',
    fundedWithdrawable: '{amount} you could have taken out of funded accounts',
    fundedWithdrawableNote:
        'on funded accounts only money above the cushion you keep counts as lost',
} as const;

export const liveTransferMessages = {
    'more-transfers-than-funded-months':
        '{transfers, plural, one {{transfers, number} account} other {{transfers, number} accounts}} went live in {count, plural, one {{count, number} funded month} other {{count, number} funded months}}',
    'more-transfers-than-payouts':
        '{transfers, plural, one {{transfers, number} account} other {{transfers, number} accounts}} went live after {count, plural, one {{count, number} payout} other {{count, number} payouts}}',
    'no-funded-months': 'no funded months yet',
    'no-paid-payouts': 'no payouts yet',
} as const;

export const metricNoteMessages = {
    adherenceStep: 'the amount that risks are rounded to',
    consistencyTargetDoubles: 'the target doubles',
    marginAboveBreakeven:
        'You are above break-even when even your lowest likely pass rate is.',
    noRecordedCost:
        'A violation without an amount counts in the number, not in the cost.',
    notPathAdjusted:
        'An estimate: without these trades your later trades would also have been different.',
    personalCushion: 'with {amount} as your own cushion',
} as const;

export const sampleNoteMessages = {
    allLost:
        '{count, plural, =1 {Your only attempt} other {All {count} attempts}} lost money',
    noneLost:
        '{count, plural, =1 {Your only attempt has not} other {None of your {count} attempts has}} lost money, so the chance of a loss is not known',
    tooFew: '{minimum, select, none {{count, plural, one {{count} ended attempt is} other {{count} ended attempts are}} too few} other {{count} of {minimum} ended attempts needed}}',
    tooFewForRate:
        '{count, plural, one {only # result} other {only # results}}',
    tooFewWithTime:
        '{minimum, select, none {{count, plural, one {{count} attempt} other {{count} attempts}} that ended or had time for a payout: too few} other {{count} of the {minimum} attempts needed have ended or had time for a payout}}',
} as const;

export const scaleGateMessages = {
    'not-enough-sample': 'Too few results',
    'not-positive-after-cost': 'No profit after cost',
    ready: 'Ready for larger accounts',
    'thresholds-not-set': 'Not filled in',
} as const;

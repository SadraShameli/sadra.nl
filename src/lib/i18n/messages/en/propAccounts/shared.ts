export const accountStageMessages = {
    eval: 'Evaluation',
    funded: 'Funded',
    live: 'Live',
} as const;

export const ledgerOnlyFieldMessages = {
    asOf: 'the snapshot date',
    balanceCents: 'the balance',
    cumulativePayoutCents: 'the cumulative payouts',
    dashboardFloorCents: 'the dashboard floor',
    payoutsTaken: 'the payouts taken',
} as const;

export const lifecycleRejectionMessages = {
    'account-already-open':
        'The account is already open; a re-buy is a new account',
    'account-not-open': 'The account has no purchase recorded yet',
    'already-ended': 'The account has already ended',
    'eval-cannot-conclude':
        'An evaluation cannot conclude; only funded or live accounts do',
    'eval-on-instant-funded-plan':
        'This plan is instant-funded and has no evaluation stage',
    'funded-reset-not-offered': 'This plan offers no funded reset',
    ledgerOnlyFundedReset:
        'A ledger-only account has no plan rules that offer a funded reset; record the firm reinstating it as a bust reversal with a note, or upgrade the account to a modeled plan first',
    'live-bust-is-final':
        'A busted live account comes back only through a bust reversal',
    'not-active': 'The account is not active',
    'not-busted':
        'Only a busted account can take a funded reset or a bust reversal',
    'not-eval': 'The account is not in its evaluation',
    'not-funded': 'The account is not funded',
    'not-reopenable': 'Only a closed or busted account can be reopened',
    'not-suspended': 'The account is not suspended',
    staysBusted:
        'A busted account stays busted; record a bust reversal instead',
    staysBustedFunded:
        'A busted funded account stays busted; only a bust reversal by the firm brings it back',
    staysBustedFundedWithReset:
        'A busted funded account stays busted; record a funded reset or a bust reversal instead',
    staysBustedLive:
        'A busted live account stays busted; only a bust reversal by the firm brings it back',
    'use-funded-reset':
        'A busted funded account comes back only through a funded reset or a bust reversal',
} as const;

export const planOptInMessages = {
    'funded-reset': 'funded reset',
    'one-time-early-withdrawal': 'one-time early withdrawal',
} as const;

export const ruleViolationKindMessages = {
    'broke-daily-stop': 'Traded after the documented day stop fired',
    'chased-loss': 'Took an unplanned trade to win back a loss',
    'forced-recovery': 'Risk above the documented rung to recover a loss',
    'ignored-stop': 'Moved or ignored the stop loss',
    other: 'Other rule breach',
    oversize: 'Position above the documented size',
    'tilt-after-mis-size': 'Tilted after a mis-sized trade',
    'traded-when-payout-ready':
        'Risk above the documented rung while payout-eligible',
    'wrong-instrument': 'Traded an instrument outside the plan',
} as const;

export const snapshotFieldMessages = {
    asOf: 'Snapshot date',
    balanceAtLastPayoutCents: 'Balance at the last payout',
    balanceCents: 'Balance',
    cumulativePayoutCents: 'Cumulative payouts received after split',
    cycleBestDayProfitCents: 'Best day profit this payout cycle',
    dashboardFloorCents: 'Drawdown floor on the dashboard',
    evalBestDayProfitCents: 'Best day profit in the evaluation',
    floorAtLastPayoutCents: 'Floor at the last payout',
    highestEodBalanceCents: 'Highest end-of-day balance',
    highestIntradayBalanceCents: 'Highest intraday balance',
    lastPayoutOn: 'Last payout date',
    lastTradedOn: 'Last traded date',
    payoutsTaken: 'Payouts taken',
    qualifyingDaysSinceLastPayout: 'Qualifying days since the last payout',
    tradingDays: 'Trading days',
} as const;

export const unresolvedPlanMessages = {
    'account-size-mismatch':
        'Account size {accountSize} does not match plan "{plan}"',
    'corrupt-opt-ins': 'The stored opt-ins of plan "{plan}" are not valid',
    'opt-in-not-offered': 'Plan "{plan}" does not offer every selected opt-in',
    'unknown-firm': 'Unknown prop firm "{firm}"',
    'unknown-plan-serial': 'Plan "{plan}" is not a plan of firm "{firm}"',
} as const;

export const upgradeChangeMessages = {
    firm: 'the firm from {from} to {to}',
    size: 'the account size from {from, number, ::currency/USD precision-integer unit-width-narrow} to {to, number, ::currency/USD precision-integer unit-width-narrow}',
} as const;

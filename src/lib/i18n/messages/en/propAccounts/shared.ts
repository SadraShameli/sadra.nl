export const accountStageMessages = {
    eval: 'Eval',
    funded: 'Funded',
    live: 'Live',
} as const;

export const ledgerOnlyFieldMessages = {
    asOf: 'the date of the balance',
    balanceCents: 'the balance',
    cumulativePayoutCents: 'the total payouts',
    dashboardFloorCents: 'the drawdown limit',
    payoutsTaken: 'the number of payouts',
} as const;

export const lifecycleRejectionMessages = {
    'account-already-open':
        'This account is already open. Add a new account if you bought another one',
    'account-not-open': 'This account has not been bought yet',
    'already-ended': 'This account has already ended',
    'eval-cannot-conclude': 'Only funded and live accounts can be finished',
    'eval-on-instant-funded-plan': 'This plan has no eval',
    'funded-reset-not-offered': 'This plan has no funded reset',
    ledgerOnlyFundedReset:
        'This account has no plan with a funded reset. Record that the firm restored it, or choose a plan first',
    'live-bust-is-final':
        'A lost live account cannot be reset. Only the firm can restore it',
    'not-active': 'This account is not active',
    'not-busted': 'Only a lost account can be reset or restored',
    'not-eval': 'This account is not an eval',
    'not-funded': 'This account is not funded',
    'not-reopenable': 'Only a closed or lost account can be opened again',
    'not-suspended': 'This account is not suspended',
    staysBusted:
        'A lost account stays lost. Record that the firm restored it instead',
    staysBustedFunded:
        'A lost funded account only comes back when the firm restores it',
    staysBustedFundedWithReset:
        'A lost funded account stays lost. Record a funded reset, or that the firm restored it',
    staysBustedLive:
        'A lost live account only comes back when the firm restores it',
    'use-funded-reset':
        'A lost funded account only comes back with a funded reset or when the firm restores it',
} as const;

export const planOptInMessages = {
    'funded-reset': 'funded reset',
    'one-time-early-withdrawal': 'one early withdrawal',
} as const;

export const ruleViolationKindMessages = {
    'broke-daily-stop': 'Kept trading after the stop for the day',
    'chased-loss': 'Took an extra trade to win back a loss',
    'forced-recovery': 'Took more risk to win back a loss',
    'ignored-stop': 'Moved or ignored the stop',
    other: 'Another rule',
    oversize: 'Position too large',
    'tilt-after-mis-size': 'Lost control after a trade with the wrong size',
    'traded-when-payout-ready': 'Too much risk while a payout was ready',
    'wrong-instrument': 'Traded another instrument than planned',
} as const;

export const snapshotFieldMessages = {
    asOf: 'Date',
    balanceAtLastPayoutCents: 'Balance after the last payout',
    balanceCents: 'Balance',
    cumulativePayoutCents: 'Payouts received in total',
    cycleBestDayProfitCents: 'Best day since the last payout',
    dashboardFloorCents: 'Drawdown limit shown by the firm',
    evalBestDayProfitCents: 'Best day in the eval',
    floorAtLastPayoutCents: 'Drawdown limit after the last payout',
    highestEodBalanceCents: 'Highest balance at the end of a day',
    highestIntradayBalanceCents: 'Highest balance during a day',
    lastPayoutOn: 'Date of the last payout',
    lastTradedOn: 'Date of the last trade',
    payoutsTaken: 'Number of payouts',
    qualifyingDaysSinceLastPayout: 'Payout days since the last payout',
    tradingDays: 'Trading days',
} as const;

export const unresolvedPlanMessages = {
    'account-size-mismatch':
        'The size {accountSize} does not fit the plan “{plan}”',
    'corrupt-opt-ins': 'The extra options of the plan “{plan}” are not valid',
    'opt-in-not-offered':
        'The plan “{plan}” does not have all options you chose',
    'unknown-firm': 'The firm “{firm}” is not known',
    'unknown-plan-serial': '“{plan}” is not a plan of “{firm}”',
} as const;

export const upgradeChangeMessages = {
    firm: 'the firm from {from} to {to}',
    size: 'the account size from {from, number, ::currency/USD precision-integer unit-width-narrow} to {to, number, ::currency/USD precision-integer unit-width-narrow}',
} as const;

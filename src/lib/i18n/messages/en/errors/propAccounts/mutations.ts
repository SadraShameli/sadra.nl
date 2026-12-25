export const accountMutationErrorMessages = {
    alreadyModeled:
        '“{account}” already has a plan. Change it on the edit page',
    fundedAfterLifecycle:
        'The date the account was funded ({fundedOn}) is after its first event on {eventOn}. Choose an earlier date, or first record that you passed the eval',
    implausibleLiveStart:
        'The start balance of live account “{account}” does not fit its plan: {problems}{others, select, none {} other { ({others} more accounts have this too)}}',
    ledgerOnlyCopyGroup:
        'You only track the money of {named, select, no {this account} other {“{account}”}}, so it cannot join a copy group. Choose a plan for the account first.',
    ledgerOnlyKept:
        '“{account}” has no plan yet. Choose a plan for the account first',
    ledgerOnlyPlanRules:
        'You only track the money of {named, select, no {this account} other {“{account}”}}, so this change is not possible. Choose a plan for the account first.',
    ledgerOnlySnapshot:
        'You only track the money of {named, select, no {this account} other {“{account}”}}, so a balance takes only {fields}. Choose a plan for the account first to enter more.',
    mixedCopyGroup:
        'All accounts of copy group “{group}” must be in the same stage, also closed and archived ones. This would mix {stages}: {memberStages, select, none {} other {the group is {memberStages}, }}{joining, plural, one {the new account is} other {the new accounts are}} {joiningStages}.',
    modeledKept: '“{account}” has a plan, so you cannot track only its money',
    purchaseAfterEvent:
        'The date you bought the account ({purchasedOn}) is after its first event on {earliestOn}. Choose an earlier date',
    purchaseAfterViolation:
        'The date you bought the account ({purchasedOn}) is after its first rule violation on {earliestOn}. Choose an earlier date',
    repeatedImportLabel:
        'Two lines have the same name “{label}”. Give every active account its own name',
    stageMismatch:
        '“{account}” is {stage} now, but this risk was chosen for {decisionStage}. Reload the page and choose the risk again',
    upgradeChanges:
        'Changing “{account}” to {plan} also changes {changes}. Confirm this to go ahead',
} as const;

export const databaseErrorMessages = {
    accountLabelTaken:
        'You already have an active account with this name. Choose another name or archive the other account',
    approvedBeforeRequested:
        'A payout cannot be approved before it was requested',
    copyGroupNameTaken: 'You already have a copy group with this name',
    duplicate: 'This is already saved',
    firmNameTaken: 'One of your firms already has this name',
    firmStatusTaken: 'This firm already has a status. Change that one',
    paidBeforeApproved: 'A payout cannot be paid before it was approved',
    reference:
        'Something this belongs to is gone, or other data still uses it. Reload the page',
    roundLabelTaken: 'You already have a round with this name',
    scenarioNameTaken: 'You already have a scenario with this name',
    textTooLong: 'A text is too long. Make it shorter',
    valueOutOfRange:
        'A date or an amount is not possible. Use dates from 2000 through 2100 and smaller amounts',
} as const;

export const eventErrorMessages = {
    beforeFunded:
        'This event ({eventOn}) is before the account was funded ({fundedOn}). Choose a later date, or change the date the account was funded',
    beforeLatest:
        'This event ({eventOn}) is before the last one ({latestOn}). Record events in the order of their dates',
    beforePurchase:
        'This event ({eventOn}) is before you bought the account ({purchasedOn}). Change that date first',
    notSuspended:
        'This firm does not suspend “{account}” when an account moves live',
    suspensionLeftOut:
        'This firm also suspends “{account}” when an account moves live. Confirm that account too',
} as const;

export const notOwnedErrorMessages = {
    confirmedAccount: 'An account you confirmed is not one of your accounts',
    copyGroup: 'The copy group you picked is not one of your copy groups',
    decision:
        'The risk decision of this violation is not one of your decisions',
    firm: 'The firm you picked is not one of your firms',
    replacedAccount:
        'The account this one replaces is not one of your accounts',
    round: 'The round you picked is not one of your rounds',
    violationAccount:
        'The account for this violation is not one of your accounts',
} as const;

export const rateLimitErrorMessages = {
    changes: 'Too many changes in a short time. Wait a minute and try again',
    requests: 'Too many requests in a short time. Wait a minute and try again',
} as const;

export const roundErrorMessages = {
    alreadyClosed: 'Round “{round}” was already closed on {closedOn}',
    budgetSpent:
        'Round “{round}” has already spent {spent, number, ::currency/USD unit-width-narrow .00} of its budget of {budget, number, ::currency/USD unit-width-narrow .00}. Turn on “Allow more than the budget” to add another account',
    closed: 'Round “{round}” is closed. Open a new round or choose another one',
    closesBeforeOpening:
        'Round “{round}” would close on {closedOn}, before it opens on {openedOn}. Choose a later end date',
    firmInUse:
        '“{firm}” is still used by an account, a round, a status or a total of the firm. Change or delete those first',
} as const;

export const snapshotErrorMessages = {
    accountFix:
        '{problem} You can change this on the edit page of the account.',
    alreadyStored:
        '“{account}” already has a balance on {asOf}. Change that one or choose another date',
    eitherField:
        'Enter the {field, select, dashboardFloorCents {drawdown limit shown by the firm or the highest balance during a day} other {highest balance during a day or the drawdown limit shown by the firm}}: the limit of this plan moves with it',
    fieldEither: '{first} or {second}',
    fieldRequired:
        '{field, select, asOf {Choose a date.} balanceAtLastPayoutCents {Enter the balance after the last payout.} balanceCents {Enter the balance.} cumulativePayoutCents {Enter the total of the payouts you received.} cycleBestDayProfitCents {Enter the profit of your best day since the last payout.} dashboardFloorCents {Enter the drawdown limit shown by the firm.} evalBestDayProfitCents {Enter the profit of your best day in the eval.} floorAtLastPayoutCents {Enter the drawdown limit after the last payout.} highestEodBalanceCents {Enter the highest balance at the end of a day.} highestIntradayBalanceCents {Enter the highest balance during a day.} lastPayoutOn {Choose the date of the last payout.} lastTradedOn {Choose the date of the last trade.} payoutsTaken {Enter the number of payouts.} qualifyingDaysSinceLastPayout {Enter the number of payout days since the last payout.} tradingDays {Enter the number of trading days.} other {Fill in this field.}}',
    implausible:
        'The balance of “{account}” on {asOf} does not fit the account ({stage}). {problems}{others, select, none {} other { This is also true for {others} more balances.}}{remedy, select, upgrade { Delete that balance first, and enter a new one after you chose the plan.} other {}}',
    missingFields:
        'The balance of “{account}” on {asOf} is not complete ({stage}). Missing: {fields}.{others, select, none {} other { {others} more balances miss something too.}}{remedy, select, upgrade { Delete that balance first, and enter a new one after you chose the plan.} other {}}',
} as const;

export const violationErrorMessages = {
    beforeDecision:
        'This violation ({violationOn}) is before the risk decision of {decidedOn}. Choose a later date, or link no decision',
    beforePurchase:
        'This violation ({violationOn}) is before you bought the account ({purchasedOn}). Choose a later date',
    duplicate:
        'This violation is already recorded for this risk decision ({kind}). Change that one, or choose another kind or decision',
    inFuture:
        'The date {violationOn} is in the future. Choose today or an earlier day',
    otherAccount:
        'This risk decision belongs to another account. Choose a decision of this account, or none',
} as const;

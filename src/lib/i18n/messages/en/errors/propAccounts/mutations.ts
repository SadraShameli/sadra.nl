export const accountMutationErrorMessages = {
    alreadyModeled:
        'Account "{account}" is already modeled; change its plan on the edit page instead',
    fundedAfterLifecycle:
        'The funded date {fundedOn} is after the first recorded lifecycle event on {eventOn}, which needs the evaluation already passed; pick a funded date on or before it, or record the pass itself first',
    implausibleLiveStart:
        'Account "{account}" has a live start balance its plan does not document: {problems}{others, select, none {} other { (and {others} more with a live start outside the documented range)}}',
    ledgerOnlyCopyGroup:
        '{named, select, no {This ledger-only account} other {Ledger-only account "{account}"}} cannot join a copy group, since a copy group sizes modeled accounts together. Upgrade it to a modeled plan first, once its plan is modeled.',
    ledgerOnlyKept:
        'Account "{account}" is ledger-only; upgrade it to a modeled plan instead of editing its plan',
    ledgerOnlyPlanRules:
        '{named, select, no {This ledger-only account} other {Ledger-only account "{account}"}} cannot take a change that needs its plan rules. Upgrade it to a modeled plan first, once its plan is modeled.',
    ledgerOnlySnapshot:
        '{named, select, no {This ledger-only account} other {Ledger-only account "{account}"}} takes only {fields} in a snapshot; the other fields feed plan rules it does not have. Upgrade it to a modeled plan first, once its plan is modeled.',
    mixedCopyGroup:
        'Copy group "{group}" would mix {stages} accounts: {memberStages, select, none {} other {it already has {memberStages} members and }}{joining, plural, one {the account joining is} other {the accounts joining are}} {joiningStages}. The members of a group must share one stage, inactive and archived members included.',
    modeledKept:
        'Account "{account}" is modeled and cannot be turned into a ledger-only account',
    purchaseAfterEvent:
        'The purchase date {purchasedOn} is after the first recorded lifecycle event on {earliestOn}; pick a purchase date on or before it',
    purchaseAfterViolation:
        'The purchase date {purchasedOn} is after the first recorded rule violation on {earliestOn}; pick a purchase date on or before it',
    repeatedImportLabel:
        'Two rows share the label "{label}"; every active account needs its own label',
    stageMismatch:
        'Account "{account}" is {stage} now, but this decision was made for {decisionStage}; reload the account and size it again',
    upgradeChanges:
        'Upgrading "{account}" to {plan} changes {changes}; confirm the change to go ahead',
} as const;

export const databaseErrorMessages = {
    accountLabelTaken:
        'An active account with this label already exists; pick another label or archive the other account',
    approvedBeforeRequested:
        'A payout cannot be approved before it was requested',
    copyGroupNameTaken: 'A copy group with this name already exists',
    duplicate: 'This record already exists',
    firmNameTaken: 'One of your firms already has this name',
    firmStatusTaken: 'This firm already has a status; change that one instead',
    paidBeforeApproved: 'A payout cannot be paid before it was approved',
    reference:
        'The change refers to a record that no longer exists, or a record other entries still refer to',
    roundLabelTaken: 'A round with this label already exists',
    scenarioNameTaken: 'A saved scenario with this name already exists',
    textTooLong: 'A text value is longer than the database accepts',
    valueOutOfRange:
        'A value is outside what the database accepts (check {constraint}); dates must be real days from 2000 through 2100 and amounts within range',
} as const;

export const eventErrorMessages = {
    beforeFunded:
        'The event date {eventOn} is before the funded date {fundedOn}, where the account passed its evaluation; pick a date on or after it, or fix the funded date first',
    beforeLatest:
        'The event date {eventOn} is before the latest recorded lifecycle event on {latestOn}; record events in date order',
    beforePurchase:
        'The event date {eventOn} is before the purchase date {purchasedOn}; fix the purchase date first',
    notSuspended:
        'Account "{account}" ({id}) is not one of the accounts the firm\'s verified policy suspends when an account moves live',
    suspensionLeftOut:
        'Account "{account}" ({id}) is one of the accounts the firm\'s verified policy suspends when an account moves live; confirm it too, or leave this move live unrecorded',
} as const;

export const notOwnedErrorMessages = {
    confirmedAccount: 'An account you confirmed is not one of your accounts',
    copyGroup: 'The copy group you picked is not one of your copy groups',
    decision:
        'The sizing decision linked to this violation is not one of your decisions',
    firm: 'The firm you picked is not one of your firms',
    replacedAccount:
        'The account this one replaces is not one of your accounts',
    round: 'The round you picked is not one of your rounds',
    violationAccount:
        'The account for this violation is not one of your accounts',
} as const;

export const rateLimitErrorMessages = {
    changes: 'Too many changes in a short time; wait a minute and try again',
    requests: 'Too many requests in a short time; wait a minute and try again',
} as const;

export const roundErrorMessages = {
    alreadyClosed: 'Round "{round}" already closed on {closedOn}',
    budgetSpent:
        'Round "{round}" has already spent {spent, number, ::currency/USD unit-width-narrow .00} of its {budget, number, ::currency/USD unit-width-narrow .00} budget; set overrideRoundBudget to add another account anyway',
    closed: 'Round "{round}" is closed; open a new round or pick another',
    closesBeforeOpening:
        'Round "{round}" would close on {closedOn}, before it opens on {openedOn}; pick dates in order',
    firmInUse:
        'Firm "{firm}" is still used by an account, a round, a firm status or a firm statement; move or remove those first',
    inUse: 'Round "{round}" still has accounts; move them to another round or out of any round first',
} as const;

export const snapshotErrorMessages = {
    accountFix:
        '{problem} This is set on the account, so edit the account to fix it; a snapshot cannot change it.',
    alreadyStored:
        'A snapshot for "{account}" on {asOf} is already stored; remove it first or use another date',
    eitherField:
        'Enter the {field, select, dashboardFloorCents {drawdown floor on the dashboard or the highest intraday balance} other {highest intraday balance or the drawdown floor on the dashboard}}: this plan’s floor trails it',
    fieldEither: '{first} or {second}',
    fieldRequired: '{field} is required',
    implausible:
        'The snapshot for "{account}" on {asOf} does not fit the account in the {stage} stage: {problems}{others, select, none {} other { (and {others} more implausible snapshots)}}{remedy, select, upgrade {; remove that snapshot before upgrading and enter a new one once the account follows the plan} other {}}',
    missingFields:
        'The snapshot for "{account}" on {asOf} needs what its plan requires in the {stage} stage: {fields}{others, select, none {} other { (and {others} more snapshots with missing fields)}}{remedy, select, upgrade {; remove that snapshot before upgrading and enter a new one once the account follows the plan} other {}}',
} as const;

export const violationErrorMessages = {
    beforeDecision:
        'The violation date {violationOn} is before the linked sizing decision of {decidedOn}; pick a date on or after it, or link no decision',
    beforePurchase:
        'The violation date {violationOn} is before the account was bought on {purchasedOn}; pick a date on or after it',
    duplicate:
        'Another {kind} violation is already recorded for this sizing decision; edit that one, or pick another kind or decision',
    inFuture:
        'The violation date {violationOn} is in the future; record a violation once it has happened',
    otherAccount:
        'The linked sizing decision belongs to another account; link a decision of this account, or none',
} as const;

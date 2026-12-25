export const accountSchemaErrorMessages = {
    control: 'must not contain hidden characters',
    dateFormat: 'Enter a date like 24 Dec 2026',
    dateYear: 'must be a date from {firstYear} through {lastYear}',
    empty: 'must not be empty',
    firmName: 'The name of the firm {problem}.',
    firstFundedTradeBeforeFunded:
        'the first funded trade cannot be before the funded date',
    firstFundedTradeBeforePurchase:
        'the first funded trade cannot be before the purchase date',
    fundedBeforePurchase: 'an account cannot be funded before it was purchased',
    groupName: 'The name of the group {problem}.',
    noteCharacters: 'must not contain hidden characters',
    replacesItself: 'an account cannot replace itself',
    singleLine: 'must be one line without hidden characters',
    tagProblem: 'Tag “{tag}” {problem}',
    tagsInvalid: 'These tags cannot be saved',
    tooLong: 'must be {max} characters or fewer',
    tooManyTags: 'must have {max} tags or fewer',
} as const;

export const entryErrorMessages = {
    count: 'Enter a whole number of 0 or more',
    money: 'Enter an amount with at most 2 decimals, like 51200.50',
    moneyOutOfRange: 'This amount is too large',
} as const;

export const recordSchemaErrorMessages = {
    affectedAccountTwice: 'confirm each account only once',
    affectsItself:
        'the account moving live cannot be one of the accounts it affects',
    approvedBeforeRequested:
        'a payout cannot be approved before it was requested',
    bothFirms: 'pick either a listed firm or one of your own firms, not both',
    bustCauseWithoutBust: 'only a lost account has a cause of the loss',
    bustReversalNote: 'write in the note why the firm restored the account',
    decisionWithoutSnapshot:
        'enter a balance for this account too, because the choice of the risk needs it',
    effectsWithoutMoveLive:
        'only moving an account live can confirm effects on other accounts',
    netAboveGross: 'the net amount cannot be higher than the gross amount',
    noFirm: 'pick a listed firm or one of your own firms',
    onlySentLiveHasDate: 'only a firm that sent you live has a date for that',
    paidBeforeApproved: 'a payout cannot be paid before it was approved',
    paidBeforeRequested: 'a payout cannot be paid before it was requested',
    paidDateMissing: 'choose the date on which the payout was paid',
    paidDateWithoutPaid: 'only a paid payout has a paid date',
    rangeReversed: 'the period ends before it starts',
    rangeTooLong: 'the period is longer than {years} years',
    reasonMissing: 'choose why you paused or stopped with this firm',
    reasonWhileActive: 'an active firm has no reason for a pause or stop',
    reviewEntryBeforeReview: 'choose a date on or after the date of the review',
    scenarioInvalid: 'This scenario cannot be saved: {problems}.',
    scenarioNameTwice: 'each scenario needs its own name',
    sentLiveAfterStatus:
        'the date the firm sent you live cannot be after the date this status began',
    sentLiveDateMissing: 'choose the date on which the firm sent you live',
    snapshotTwice:
        'there is more than one balance for the same account and date',
    snapshotTwiceInReview: 'a weekly review holds one balance per account',
} as const;

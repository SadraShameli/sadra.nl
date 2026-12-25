export const accountSchemaErrorMessages = {
    control: 'must not contain control characters',
    dateFormat: 'Enter a date like 24 Dec 2026',
    dateYear: 'must be a date from {firstYear} through {lastYear}',
    empty: 'must not be empty',
    firmName: 'The firm name {problem}.',
    firstFundedTradeBeforeFunded:
        'the first funded trade cannot be before the funded date',
    firstFundedTradeBeforePurchase:
        'the first funded trade cannot be before the purchase date',
    fundedBeforePurchase: 'an account cannot be funded before it was purchased',
    groupName: 'The group name {problem}.',
    noteCharacters:
        'must not contain control, bidirectional or zero-width characters other than word joiners',
    replacesItself: 'an account cannot replace itself',
    singleLine:
        'must be one line without control, bidirectional or invisible characters',
    tagProblem: 'Tag "{tag}": {problem}',
    tagsInvalid: 'These tags cannot be saved',
    tooLong: 'must be {max} characters or fewer',
    tooManyTags: 'must have {max} tags or fewer',
} as const;

export const entryErrorMessages = {
    count: 'Enter a whole number of 0 or more',
    money: 'Use a point for cents and at most 2 decimals, like 51200.50',
    moneyOutOfRange: 'Dollar amount out of range: "{amount}"',
} as const;

export const recordSchemaErrorMessages = {
    affectedAccountTwice: 'each affected account can be confirmed once',
    affectsItself:
        'the account moving live cannot be one of the accounts it affects',
    approvedBeforeRequested:
        'a payout cannot be approved before it was requested',
    bothFirms: 'pick either a listed firm or one of your own firms, not both',
    bustCauseWithoutBust: 'only a bust has a bust cause',
    bustReversalNote:
        'a bust reversal needs a note saying why the firm reversed it',
    decisionWithoutSnapshot:
        'a decision needs a snapshot for the same account in this submission',
    effectsWithoutMoveLive:
        'only moving an account live can confirm effects on other accounts',
    netAboveGross: 'the net amount cannot exceed the gross amount',
    noFirm: 'pick a listed firm or one of your own firms',
    onlySentLiveHasDate: 'only a firm that sent you live has a sent-live date',
    paidBeforeApproved: 'a payout cannot be paid before it was approved',
    paidBeforeRequested: 'a payout cannot be paid before it was requested',
    paidDateMissing: 'a paid payout needs its paid date',
    paidDateWithoutPaid: 'only a paid payout has a paid date',
    rangeReversed: 'the range ends before it starts',
    rangeTooLong: 'the range spans more than {years} years',
    reasonMissing: 'a paused or retired firm needs a reason',
    reasonWhileActive: 'an active firm has no pause or retirement reason',
    reviewEntryBeforeReview:
        'a review entry cannot be dated before the review date',
    scenarioInvalid: 'This scenario cannot be saved: {problems}.',
    scenarioNameTwice: 'one import holds each scenario name only once',
    sentLiveAfterStatus:
        'the sent-live date cannot be after the date this status began',
    sentLiveDateMissing: 'a firm retired for sending you live needs the date',
    snapshotTwice: 'one batch holds only one snapshot per account and date',
    snapshotTwiceInReview:
        'one weekly review submits at most one snapshot per account',
} as const;

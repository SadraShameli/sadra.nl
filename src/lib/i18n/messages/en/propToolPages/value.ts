export const fundedValueMessages = {
    assumptionsLabel: 'How this is calculated',
    dollarRange:
        'Paid out per account with {count} {accounts, plural, one {account} other {accounts}}, usually',
    expectedPayout: 'Paid out per funded account',
    meanPayouts: 'Number of payouts per funded account',
    noPayouts: 'Chance of no payout',
    payoutRange:
        'Payouts per account with {count} {accounts, plural, one {account} other {accounts}}, usually',
    range: '{lower} to {upper}',
    refused: 'Not calculated. The reason is under “Value per step”.',
    sampleSize: 'Number of accounts',
    sampleSizeHint:
        'With few accounts chance matters more. This sets the two ranges below.',
    sampleSizeInvalid: 'Enter a whole number of at least 1.',
    sampleSizePlaceholder: 'For example 10',
    title: 'Value of a funded account',
    trials: '{count} simulations',
    triggerLabel: 'When the firm moves the account to live',
    window: 'Counts one funded account over {days} trading days, without a new one after it.',
} as const;

export const valueMessages = {
    basis: 'These figures follow {owner}, not your inputs above: {strategy}, with {risk} risk per funded trade and {payout} per payout. That is why they differ from the results.',
    cancelled: 'Stopped.',
    notCounted:
        'Discounts, commission, copied accounts, extra attempts, day stops, days without a trade and days until rebuy from your inputs do not count here.',
    strategy:
        '{winrate} win rate, {ratio}:1 reward to risk, up to {tradesText} {trades, plural, one {trade} other {trades}} a day',
    unlabelledField: 'Rules used',
} as const;

export const valueChainMessages = {
    assumptions: 'How this is calculated: {step}',
    credit: 'With last payout {value}',
    gap: '{gap} compared with the previous step',
    lead: 'What an account is worth in each stage.',
    shared: 'For every step',
    title: 'Value per step',
    window: 'Counts {days} funded trading days and, unlike “Expected per attempt”, replaces an account that ends. “With last payout” adds what you can still ask for on the last day.',
} as const;

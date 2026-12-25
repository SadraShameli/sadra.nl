export const fundedValueMessages = {
    assumptionsLabel: 'How this is calculated',
    dollarRange: 'Average payout with {count} accounts, usually',
    expectedPayout: 'Paid out per funded account',
    meanPayouts: 'Number of payouts per funded account',
    noPayouts: 'Chance of no payout',
    payoutRange: 'Number of payouts with {count} accounts, usually',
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
        'Discounts, commission, copied accounts, extra attempts, day stops and days until rebuy from your inputs do not count here.',
    strategy:
        '{winrate} win rate, {ratio}:1 reward to risk, up to {tradesText} {trades, plural, one {trade} other {trades}} a day',
    unlabelledField: 'Rules used',
} as const;

export const valueChainMessages = {
    assumptions: 'How this is calculated: {step}',
    assumptionsLabel: 'How the value of “{step}” is calculated',
    credit: 'With last payout {value}',
    gap: '{gap} compared with the previous step',
    hazard: 'Chance to go live: {step}',
    lead: 'What an account is worth in each stage, when you follow the rulebook.',
    title: 'Value per step',
    trigger: 'When it goes live: {step}',
    triggerLabel: 'When the firm moves the account to live: {step}',
    window: 'Counts {days} funded trading days and, unlike “Expected per attempt”, replaces an account that ends. “With last payout” adds what you can still ask for on the last day.',
} as const;

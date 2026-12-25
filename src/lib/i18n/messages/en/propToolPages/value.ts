export const fundedValueMessages = {
    assumptionsLabel: 'How this is calculated',
    dollarRange: 'Average payout to expect',
    expectedPayout: 'Paid out per funded account',
    meanPayouts: 'Number of payouts per funded account',
    noPayouts: 'Chance of no payout',
    payoutRange: 'Number of payouts to expect',
    range: '{lower} to {upper}',
    rangeCaption: '{caption}, {count} accounts',
    refused: 'Not calculated. The reason is under “Value per step”.',
    sampleSize: 'Number of accounts',
    sampleSizeInvalid: 'Enter a whole number of at least 1.',
    sampleSizePlaceholder: 'For example 10',
    title: 'Value of a funded account',
    tooFewTrials: 'Too few funded accounts for a margin',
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
    credit: '{value} with the last payout that is still open',
    gap: '{gap} compared with the previous step',
    hazard: 'Chance to go live: {step}',
    lead: 'What an account is worth in each stage, when you follow the rulebook.',
    title: 'Value per step',
    trigger: 'When it goes live: {step}',
    triggerLabel: 'When the firm moves the account to live: {step}',
    window: 'Counts {days} funded trading days. When an account ends earlier, a new one takes its place. “Expected per attempt” above counts one attempt only.',
} as const;

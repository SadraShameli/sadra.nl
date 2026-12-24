export const fundedValueMessages = {
    assumptionsLabel:
        'Live-transfer and payout-trigger assumptions behind the funded value',
    dollarRange: 'Range n accounts could show ($)',
    expectedPayout: 'Expected payout per funded account',
    meanPayouts: 'Mean payouts per funded account',
    noPayouts: 'P(0 payouts)',
    payoutRange: 'Range n accounts could show (payouts)',
    range: '{lower} to {upper}',
    rangeCaption: '{caption}, n = {count}',
    refused:
        'Not computed while the value inputs are refused; the reason is shown in the value chain card.',
    sampleSize: 'Sample size (n)',
    sampleSizeInvalid: 'Enter a whole number of accounts, 1 or more.',
    sampleSizePlaceholder: 'e.g. 10',
    title: 'Funded value',
    tooFewTrials: 'too few funded trials for a standard error',
    trials: '{count} trials',
    triggerLabel: 'Cumulative payout trigger behind the funded value',
} as const;

export const valueMessages = {
    basis: 'These values use the strategy in {owner} ({rulebookStrategy}) and its documented sizing. EV per attempt in the results panel uses the page inputs instead ({pageStrategy}, with the risk per trade you entered), so the two figures differ whenever these differ.',
    cancelled: 'Computation cancelled.',
    strategy:
        '{winrate} winrate, {ratio}:1 reward to risk, {isMaximum, select, yes {up to } other {}}{tradesText} {trades, plural, one {trade} other {trades}} a day',
    unlabelledField: 'Engine policy',
} as const;

export const valueChainMessages = {
    assumptions: '{step} assumptions',
    assumptionsLabel:
        'Live-transfer and payout-trigger assumptions behind the {step} value',
    credit: 'credit-free; with end-of-horizon credit {value}',
    gap: '{gap} from the previous step',
    hazard: '{step} hazard',
    lead: "Expected credit-free cash from each state under the documented policy, with the value including the end-of-horizon credit beside it. A gap is the credit-free value minus the previous built step's, with the two standard errors combined in quadrature.",
    title: 'Value chain',
    trigger: '{step} cumulative payout trigger',
    triggerLabel: 'Cumulative payout trigger behind the {step} value',
} as const;

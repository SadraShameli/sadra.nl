export const propEngineAdvisorPolicyMessages = {
    disclosure: {
        'commission-covered-target':
            'The last trade of an eval is a bit larger, so that it also pays the commission.',
        'day-start-context':
            'Your risk is calculated once at the start of each day.',
        'post-target-smallest-placeable-risk':
            'Once the target is reached, you take the smallest possible trade a day until you pass.',
    },
    timelineGap: {
        'cumulative-payout-trigger':
            'Going live after a total of payouts does not count here.',
        'funded-rr-differs-from-strategy-rr':
            'Funded trades use the same reward to risk as the eval here.',
        'intraday-path-steps-per-r':
            'Drawdown during a trade is counted less precisely here.',
        'live-account-money': 'Money from a live account does not count here.',
        'rebuy-lag-days': 'A lost account is replaced the same day here.',
    },
} as const;

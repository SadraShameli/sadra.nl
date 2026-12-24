export const propEngineAdvisorPolicyMessages = {
    disclosure: {
        'commission-covered-target':
            'With a commission above zero, a simulated evaluation trade capped by the target left is sized so that its win also pays the commission of every trade placed that day plus a cent of rounding, so the net profit reaches the target; this trade can be a few dollars above the commission-free documented rung.',
        'day-start-context':
            'Each simulated day sizes from the cushion, daily loss room and target left at the day start, then follows the rule through that day; an intraday-trailing floor that moves during the day is not re-read until the next day.',
        'post-target-smallest-placeable-risk':
            'Once the evaluation target is reached but the pass is still waiting on days or consistency, the simulation places one trade a day at the smallest placeable risk: one contract of the engine instrument at its stop, or $1 without one.',
    },
    timelineGap: {
        'cumulative-payout-trigger':
            "The portfolio timeline does not simulate the firm's confirmed cumulative payout trigger, so it never sends an account live once its payouts reach that amount; the account value runs do price it.",
        'funded-rr-differs-from-strategy-rr':
            'The portfolio timeline has one reward-to-risk ratio for both the eval and the funded phase; a funded rr different from the rulebook strategy rr is not honoured, so the timeline reuses the strategy rr for the funded phase too.',
        'intraday-path-steps-per-r':
            "The portfolio timeline has no intraday path-walk granularity input, so an intraday-trailing plan's engine policy path steps are not honoured here.",
        'live-account-money':
            'After a paid payout sends an account live, the portfolio timeline counts nothing from the live account and starts a new evaluation in its place; the account value runs price the live account where it is modeled.',
        'rebuy-lag-days':
            'The portfolio timeline has no rebuy lag input, so a measured rebuy lag from the engine policy is not honoured here.',
    },
} as const;

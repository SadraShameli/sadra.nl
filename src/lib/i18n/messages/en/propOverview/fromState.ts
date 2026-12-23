export const propOverviewFromStateMessages = {
    accountLost: 'Chance the account is lost before the next payout',
    accountLostFirst: 'Chance the account is lost first',
    assumptionsLabel:
        'Live-transfer and payout-trigger assumptions behind the figures from this state',
    breach: 'Chance the next payout itself causes the breach',
    calendarDays:
        '{value} calendar days{error, select, none {} other { (SE {error})}}',
    creditBasis:
        'Headline is credit-free (no end-of-horizon credit); the credit-inclusive figure, which books one capped payout request for each surviving account, is shown beside it.',
    disclosure: {
        snapshot:
            'Each figure starts from the latest snapshot of the account and runs your documented policy forward from that state. It is not a fresh start, and it is never merged into the fresh-start projection.',
        values: 'Values are expected cash from the state of the account, in dollars, each with the standard error (SE) of the simulation. The credit-free figure is the headline.',
    },
    emptyDescription:
        'Each figure is computed from the account’s own latest snapshot.',
    emptyTitle: 'Enter balances to see the next payout',
    expectedTime: 'Expected time to the next payout',
    gate: {
        'consistency-not-met':
            'The consistency rule is not met if the whole profit arrives in one closing day, so this milestone can be worth less than reaching the target over several days.',
        'min-trading-days-not-met':
            'The minimum trading days are not yet met at this milestone, so the pass still waits on days.',
    },
    gatesLabel: 'Gates not met at the milestone',
    milestone: {
        debited: 'Payout requested at the milestone',
        gain: 'Credit-free gain from the milestone',
        label: {
            eval: 'At the evaluation target, modeled as reached in one closing day',
            funded: 'After the next payout request is taken, counting the cash you receive from it',
        },
        received: 'Cash you receive from that payout',
        requestNowTransfer:
            "The request-now figure prices the requested payout's own transfer chance at this hazard.",
        unavailable: {
            eval: 'The account cannot be valued at the evaluation target: {reason}',
            funded: 'The account cannot be valued after the next payout request: {reason}',
        },
        value: '{creditFree} credit-free; {inclusive} with credit',
        valueLabel: 'Value at the milestone',
    },
    noAccountState: 'An account request has no account state.',
    noRulebook:
        'Your rulebook has not loaded, so no from-state figure can be computed.',
    notFunded: 'Not funded yet',
    ownState: '{account}: figures from its own state',
    payingTrials: 'Trials that reached a payout',
    resetFees: 'Expected reset fees before the next payout',
    sessionDays:
        '{value} sessions{error, select, none {} other { (SE {error})}}',
    startBasis: 'From the account state as of {date}, not a fresh start',
    valueCreditFree: 'Value from this state, credit-free',
    valueInclusive: 'Value from this state, with end-of-horizon credit',
    valueLabel: 'Value from this state',
    valueWithCredit: 'Value with end-of-horizon credit',
} as const;

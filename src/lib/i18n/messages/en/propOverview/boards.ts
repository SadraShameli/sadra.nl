export const propOverviewBoardsMessages = {
    cushion: {
        basis: {
            eval: 'Eval',
            funded: 'Funded',
            live: 'Live',
        },
        disclosure:
            'Accounts are ranked inside their own stage by cushion in risk units, nearest to the floor first, because each stage has its own risk unit: the documented funded risk, your personal max risk per trade when it is lower, the eval drawdown for an eval, or the live retained cushion.',
        emptyDescription:
            'The board ranks the accounts of each stage by how close each balance is to its floor.',
        emptyTitle: 'Enter balances to see the cushion board',
        floor: 'Floor',
        rank: 'Rank',
        ratio: '{ratio} x {amount} {basis, select, eval {eval drawdown} funded {documented funded risk} live {live retained cushion} other {personal max risk per trade}}',
        ratioHeader: 'Cushion in risk units',
    },
    readiness: {
        blocked: 'Blocked',
        blockedBy: 'Blocked: {reason}',
        blockedUntil: 'Blocked: {reason}; {wait}',
        disclosure:
            'Eligible means the documented request can be made now: the amount is the rule-capped withdrawable at the effective request (never below the firm minimum), and the net applies the firm split. Blocked shows the gate and what unlocks it.',
        eligible: 'Eligible',
        emptyTitle: 'No funded account to check yet',
        enterBalancesTitle: 'Enter balances to see payout readiness',
        firmMinimum: 'Firm minimum {minimum} is above your {request} request.',
        liveTriggersNotChecked:
            "Live triggers not checked: this firm's rules for moving an account live are not all verified here, or its firm-wide payout count is unknown, so this payout may be one the firm moves live.",
        netAfterSplit: 'Net after split',
        newerPayouts:
            '{count, plural, one {A payout of {amount} was} other {{count, number, ::group-off} payouts of {amount} together were}} {outcome, select, paid {paid} paidOrRequested {paid or requested} other {requested}} after the last balance.',
        notFunded:
            '{count, plural, one {{count, number} account is not funded, so it has no payout readiness.} other {{count, number} accounts are not funded, so they have no payout readiness.}}',
        ready: 'Ready now',
        requested: 'Rule-capped withdrawable at the request',
        status: 'Status',
        unlock: 'What unlocks it',
    },
} as const;

export const propEngineOptimizeMessages = {
    candidateLabel: {
        flat: 'Fixed ${dollars}',
        flatPlaced: 'Fixed ${dollars} ({placement})',
        ladder: 'Ladder {rungs}',
        ladderPlaced: 'Ladder {rungs} ({placement})',
        percent: '{percent}% of the cushion',
        placementCapped: '{placement}, at most {capped} at the start',
    },
    note: {
        belowOneContract:
            'less than one {symbol} contract with a stop of {stop} points ({contractRisk})',
        collapsedFlats: '{amounts} are all {placement}, so they count as one',
        flatsLeftOut: '{amounts} left out: {reason}',
        ladderRungsBelowOneContract:
            '{amounts} {reason}. Take more risk, a micro contract or a closer stop.',
        placement:
            'Risks are rounded down to whole {symbol} contracts with a stop of {stop} points',
    },
    rowHeader: {
        bustWhenFunded: 'Lost when funded',
        fundedPolicy: 'Risk per trade',
        horizonCredit: 'Still open at the end',
        monthlyExCredit: 'Net without open payouts',
        monthlyNet: 'Net per month',
        perCycleNet: 'Net per cycle',
        survivors: 'Chance to stay funded',
    },
    sortDescription: {
        cycle: 'Sorted by net per cycle: up to {evalDays} eval days and {fundedDays} funded days.',
        monthly:
            'Sorted by net per month for {slots}, when you buy a new account after each one ({fundedDays} funded days, {rebuyLagDays} days in between, {monthDays} trading days in a month).',
        oneSlot: 'one account',
        slots: '{count} copied accounts together',
    },
    survivors:
        '“Chance to stay funded” is the number of the {trials} simulations that pass the eval and keep the account. With few of them the result can be luck.',
} as const;

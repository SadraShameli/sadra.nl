export const accountDetailAdvicePanelMessages = {
    assumptions: {
        bias: {
            conservative: '{text} This makes the figures a bit too low.',
            optimistic: '{text} This makes the figures a bit too high.',
        },
        empty: 'Everything you filled in was used',
        unverified: 'The rules of this firm have not been checked yet.',
    },
    candidates: {
        best: 'Best for one trade',
        column: {
            continuation: 'With the last open payout',
            contracts: 'Contracts',
            creditFree: 'What you receive',
            netOfDurationCharge: 'Value, counting the time',
            risk: 'Risk',
        },
        documentedRung: 'Your rule',
        documentedStays:
            'Your rule stays your plan. This only compares what one trade does with each risk.',
        hazardLabel: 'How this is calculated',
        none: 'There is nothing to compare.',
        notModeled: 'Not calculated for this account.',
    },
    computeFailed: 'The advice could not be computed',
    dailyPlan: {
        amountBecause: '{amount} ({reason})',
        cannotPlace:
            '{count, plural, one {Trade} other {Trades}} {trades}: too small for one contract at this stop.',
        cannotPlaceAtRisk:
            '{count, plural, one {Trade} other {Trades}} {trades}: too small for one contract at this stop, which risks {risk}.',
        dailyLossCap: 'Most you can lose today',
        dailyProfitCeiling: 'Stop for today at a profit of',
        placementNotChecked:
            'For evals it is not checked whether a trade is large enough for one contract.',
        ruleProfitCeiling: 'Most profit the rules allow today',
        rungs: 'Your trades for today',
        siblingFits: '{contracts} {symbol} fit and risk {risk}.',
        sizeInContracts: 'Show contracts',
        stop: 'Stop for today: {reason}',
        stopReason: '{reason} ({caps})',
        tradesPerWindow: 'Trades per window, at most',
    },
    decisions: {
        accept: 'Accept {risk}',
        acceptDescription:
            'It is saved as your decision of today. Later you can compare it with what you really risked.',
        accepted: 'Risk accepted.',
        acceptTitle: 'Accept a risk of {risk} per trade?',
        actualFor: 'Real risk for the decision of {date}',
        actualRecorded: 'Real risk saved.',
        actualRisk: 'Real risk',
        adherence: {
            followed: 'Followed',
            followedRatio: 'Followed ({share})',
            notFollowed: 'Not followed',
            notFollowedRatio: 'Not followed ({share})',
        },
        alreadyAccepted: 'Already accepted',
        column: {
            accepted: 'Accepted',
            actual: 'Real',
            adherence: 'Followed',
            decidedOn: 'Date',
            headline: 'Advice',
        },
        followed:
            '{followed} of {measured, select, 1 {1 decision} other {{measured} decisions}} followed, within {step} of the advice.',
        notRecorded: 'Not filled in',
        record: 'Save risk',
        recordActual: 'Fill in the real risk',
        row: 'the decision of {date}',
    },
    dp: {
        loadFailed: 'The saved calculations could not be loaded',
        notValidated: 'Not checked',
        sample: '{label}, cushion {cushion}: {risks}',
        stale: 'Out of date',
        validated: 'Checked',
    },
    firmCountConsequence:
        'Check yourself whether this payout moves the account to live.',
    headline: {
        none: 'There is no advice for this stage now.',
    },
    inactive: {
        detail: 'This account has ended or is archived.',
        title: 'No advice for this account',
    },
    instrument: 'Instrument',
    noSnapshot: {
        description: 'The advice uses your latest balance.',
        title: 'Add a new balance to get advice',
    },
    notModeled: {
        ledgerOnly: 'You only keep track of the money of this account.',
        title: 'No advice for this account',
        unresolvedPlan: 'The plan of this account was not found.',
    },
    optima: {
        column: {
            figures: 'Figures',
            source: 'Calculation',
        },
        empty: 'Nothing calculated for this stage',
    },
    payout: {
        heldByCushion: 'The cushion you keep sets the most you can take out.',
        horizonCredit: 'Still open at the end of the simulation: {amount}.',
        met: 'Done:',
        open: 'Open:',
        ready: {
            flag: 'You risk {excess} more than your rules allow, while a payout is ready.',
            flagTitle: 'Too much risk',
            lesson: 'Take the payout first. Do not risk the account for a larger one.',
        },
        received: 'You receive',
        requested: 'Payout to ask for',
        stake: {
            continuing: 'Keep trading',
            leftOut: 'Not calculated: {reason}',
            notModeled: 'Not calculated for this account.',
            requesting: 'Ask for it now',
            title: 'Ask for it now or keep trading',
            whatIf: 'Keep trading with a risk of {risk}',
        },
        withdrawable: 'Most you can take out now',
    },
    reasonsEmpty: 'The best choice is the same as your rules.',
    rebuyLagConsequence:
        'A date of one of your accounts is wrong, so the time between accounts counts as zero. See the alerts on “Prop accounts”.',
    retry: 'Try again',
    retryRefresh: 'Try again',
    rung: {
        column: {
            cappedBy: 'Why not more',
            risk: 'Risk',
            runningLoss: 'Lost in total after this',
            takeProfit: 'Take profit',
            trade: 'Trade',
        },
    },
    section: {
        candidates: 'Other risks compared',
        decisions: 'Your decisions',
        dp: 'Saved calculation of the best risk',
        nextTrade: 'What the next trade can do',
        optima: 'Best choices in the simulation',
        payout: 'Payout',
        riskCheck: 'Check a risk first',
        today: 'Your trades for today',
    },
    signIn: {},
    stopInvalid: 'Enter a stop from {min} to {max} points.',
    swing: {
        aboutSame: 'About the same',
        average:
            'The account is worth {now} now and on average {average} after the first trade.',
        bust: 'If you lose trade {trade}, you lose the account. A new eval costs {fee}{lag, select, none {} other { and starts after {lag} days}}.',
        column: {
            chance: 'Chance to win',
            loss: 'If you lose',
            risk: 'Risk',
            trade: 'Trade',
            win: 'If you win',
        },
        leftOut: 'Trade {trade}: not calculated: {reason}',
        notModeled: 'Trade {trade}: not calculated for this account.',
        trade: 'Trade {trade}',
    },
    values: {
        atStop: 'This counts whole contracts at your stop, so it can differ from the value at the top.',
        idle: 'The value cannot be calculated for this account now.',
        noOutcome: 'The calculation gave no value for this account.',
        noTrade: 'You cannot take a trade today.',
        retry: 'Try again',
    },
    withoutPlan: {
        outdated:
            'Your trades for today appear here once you enter today’s balance.',
        rulesChanged:
            'There are no trades for today, because the rules of the plan changed since you bought this account.',
        suspended:
            'A suspended account gets no advice. Make it active to see advice again.',
    },
} as const;

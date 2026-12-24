export const accountDetailAdvicePanelMessages = {
    accountSuspended: {
        detail: "No sizing, daily plan, payout advice, value figures or risk check is shown for a suspended account. Set the account's status back to Active to see advice again.",
        title: 'This account is suspended',
    },
    assumptions: {
        bias: {
            conservative: 'conservative',
            neutral: 'neutral',
            optimistic: 'optimistic',
        },
        empty: 'No inputs were defaulted',
        unverified:
            '<badge>unverified</badge> The firm data these figures rest on has no verification date.',
    },
    candidates: {
        column: {
            continuation: 'Continuation value (with credit)',
            contracts: 'Contracts',
            creditFree: 'Net of duration charge (without credit)',
            netOfDurationCharge: 'Net of duration charge',
            note: 'Note',
            rank: 'Rank',
            risk: 'Risk',
        },
        documentedRung: 'Documented rung',
        documentedStays:
            'The documented rung stays your plan: this table compares one trade and does not change it.',
        engineOptimum: 'Engine optimum for this one step',
        hazardLabel:
            'Live-transfer and payout-trigger assumptions behind the risk candidates',
        intro: '{label}; {basis}.',
        none: 'No risk candidates were computed.',
        notModeled: 'Risk candidates are not modeled for this account.',
    },
    computeFailed: 'The advice could not be computed',
    computing: 'Computing the advice',
    dailyPlan: {
        cannotPlace:
            '{count, plural, one {Trade} other {Trades}} {trades} cannot be placed: below one contract at this stop.',
        cannotPlaceAtRisk:
            '{count, plural, one {Trade} other {Trades}} {trades} cannot be placed: below one contract at this stop, where one contract risks {risk}.',
        dailyLossCap: 'Daily loss cap {amount}. {reason}',
        dailyProfitCeiling: 'Daily profit ceiling {amount}. {reason}',
        placementNotChecked:
            'Placement at the entered stop is not checked for evaluation accounts, so a trade above may still be below one contract.',
        ruleProfitCeiling: 'Profit ceiling from the rules {amount}. {reason}',
        rungs: "Today's plan rungs",
        sizeInContracts: 'Size in contracts',
        stop: 'Stop for today: {reason}',
        stopReason: '{reason} ({caps})',
        value: 'Value now {now}; after a win {win}; after a loss {loss} (credit-free expected cash, if the next trade is taken at the first rung).',
    },
    decisions: {
        accept: 'Accept size',
        accepted: 'Suggestion accepted',
        actualFor: 'Actual risk for the decision of {date}',
        actualRecorded: 'Actual risk recorded',
        actualRisk: 'Actual risk',
        adherence: {
            followed: 'followed',
            followedRatio: '{share} of the accepted size, followed',
            notFollowed: 'not followed',
            notFollowedRatio: '{share} of the accepted size, not followed',
        },
        alreadyAccepted: 'Already accepted',
        column: {
            accepted: 'Accepted',
            actual: 'Actual',
            adherence: 'Adherence',
            decidedOn: 'Decided on',
            headline: 'Headline',
        },
        empty: 'No sizing decisions logged yet',
        followed:
            'Followed {followed} of {measured} decisions with an actual risk recorded, within {step} of the accepted size.',
        notRecorded: 'Not recorded',
        record: 'Record actual',
        recordActual: 'Record actual risk',
        row: 'the decision of {date}',
    },
    dp: {
        empty: 'No DP solve is saved for this account yet. A DP solve is an exact search for the best risk on each trade from this account’s balance and rules; it takes too long to run in the browser, so it is computed ahead of time and shown here once saved.',
        emptyHint:
            'To add one, run prop advise --dp --store from the command line.',
        loadFailed: 'The stored DP solves could not be loaded',
        loading: 'Loading the stored DP solves.',
        notValidated: 'Not validated',
        sample: '{label}, cushion {cushion}: {risks}',
        stale: 'Stale',
        validated: 'Validated',
    },
    firmCountConsequence:
        'The advice below does not check a firm-wide live trigger, so a payout it shows may be one the firm moves live.',
    headline: {
        firstRung: '{basis}, first rung {risk}',
        none: 'No documented sizing applies to this stage right now.',
    },
    inactive: {
        detail: 'This account has ended or is archived, so there is no size or payout to act on.',
        title: 'No advice for this account',
    },
    instrument: 'Instrument',
    loading: 'Loading the advice',
    nextAction: 'Next action: {action}',
    noSnapshot: {
        description: 'Sizing advice is computed from the latest balance.',
        title: 'No advice until a balance is recorded',
    },
    notModeled: {
        ledgerOnly:
            'This account is ledger-only, so no engine advice can be computed for it.',
        title: 'Advice is not modeled for this account',
        unresolvedPlan: "The account's plan could not be resolved.",
    },
    optima: {
        column: {
            result: 'Result',
            source: 'Source',
        },
        empty: 'No engine optima requested for this stage',
        figure: '{label} {value}',
    },
    payout: {
        horizonCredit: 'Engine horizon credit {amount}',
        netAfterSplit: 'Net after the payout split {amount}',
        ready: {
            body: "This account can withdraw now. The documented rungs below are unchanged: being eligible to withdraw does not change today's sizing.",
            flag: 'The risk you entered or recorded is {excess} above the documented rung while this account can withdraw.',
            flagTitle: 'Flag: risk above the documented rung',
            hazardLabel:
                'Live-transfer and payout-trigger assumptions behind the payout request',
            lesson: 'Reminder: do not risk the account across several trades for a bigger payout when you can withdraw now.',
            title: 'Request payout',
        },
        stake: {
            continuing: 'Continuing: {value}',
            leftOut: 'EV at stake: Left out: {reason}',
            notModeled: 'EV at stake is not modeled for this account.',
            receive: 'You receive {amount} now, net of the payout split.',
            requesting: 'Requesting now: {value}',
            title: 'EV at stake',
            whatIf: 'what-if: your documented rung is unchanged (QV-18): continuing at {risk} risk is worth {value}.',
        },
    },
    reasonsEmpty: 'No differences from the documented rule',
    rebuyLagConsequence:
        'The advice below assumes a zero-day rebuy lag, which is optimistic. Fix the stored date listed in the alerts on the accounts overview.',
    recomputing:
        'Recomputing the advice. The figures below are from the previous inputs. Accepting a size is off until it finishes.',
    retry: 'Retry',
    retryRefresh: 'Retry refresh',
    rung: {
        column: {
            cappedBy: 'Capped by',
            risk: 'Risk',
            runningLoss: 'Running loss after',
            takeProfit: 'Take profit',
            trade: 'Trade',
        },
    },
    section: {
        candidates: 'One-step risk candidates',
        decisions: 'Decision log',
        dp: 'Stored DP solves',
        nextTrade: 'What the next trade does to value',
        optima: 'Engine optima',
        payout: 'Payout advice',
        reasons: 'Reasons',
        riskCheck: 'Check a risk before you place it',
        today: "Today's plan",
    },
    sessionFailed: 'The session could not be read',
    signIn: {
        detail: 'Sign in to compute sizing advice for this account.',
        title: 'Sign in to see the advice',
    },
    stopInvalid: 'Enter a stop distance from {min} to {max} points',
    swing: {
        bust: 'A loss here busts the account: the value after it is a fresh eval bought {lag, select, none {with no rebuy lag assumed} other {after a {lag}-day rebuy lag}}, net of its replacement fee of {fee}.',
        delta: '{amount} EV',
        deltaWithSpread: '{amount} EV (± {spread})',
        leftOut: 'Trade {trade}: Left out: {reason}',
        notModeled:
            'Trade {trade}: the value of this trade is not modeled for this account.',
        row: 'Trade {trade}, risk {risk} ({unit}), 1:{rr}: win: {win}, loss: {loss}; chance of a win {chance}.',
    },
    title: 'Sizing advice',
    tree: {
        afterLoss: 'After a loss ({chance}): {value}',
        afterWin: 'After a win ({chance}): {value}',
        continuation:
            'Continuation value (credit-free), p × V(win) + (1 - p) × V(loss): {value}',
        label: 'One-step value tree',
        now: 'Now: {value}',
        replacement:
            'Note: a loss that busts the account is valued as a fresh eval net of its {fee} replacement fee.',
    },
    values: {
        computing: 'Computing the value views',
        idle: 'The value views are unavailable for this account state.',
        noOutcome:
            'The advisor worker returned no value outcome for this account.',
        noTrade:
            'No trade is placeable today, so there is no next trade to value.',
        retry: 'Retry the value views',
        runSettings: 'Run settings',
        runSettingsAndAssumptions: 'Run settings and assumptions',
        valuationAssumption: 'Valuation assumption',
    },
} as const;

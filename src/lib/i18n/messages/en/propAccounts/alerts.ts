export const alertKindMessages = {
    'bankroll-loss-risk-above-threshold': 'Bankroll loss risk above threshold',
    'bankroll-loss-risk-not-checked':
        'Bankroll loss risk cannot be checked yet',
    'calendar-inactivity': 'Calendar inactivity',
    'capacity-exceeded': 'Daily account capacity exceeded',
    'concentrated-firm-profit': 'Profit concentrated at one firm',
    'conduct-pattern': 'Conduct pattern',
    'consistency-near-breach': 'Consistency near breach',
    'cooldown-active': 'Cooldown active',
    'dashboard-floor-mismatch': 'Dashboard floor mismatch',
    'eval-day-cap-near': 'Eval day cap',
    'firm-payout-total-mismatch': 'Firm payout total mismatch',
    'idle-session-limit': 'Idle session limit',
    'invalid-stored-date': 'Invalid stored date',
    'large-day-loss': 'Large day loss',
    'lifetime-dollar-cap-near': 'Lifetime payout dollar cap',
    'lifetime-payout-count-near': 'Lifetime payout count',
    'live-exclusivity': 'Live exclusivity',
    'live-trigger-near': 'Live trigger near',
    'mixed-stage-copy-group': 'Mixed-stage copy group',
    'near-floor': 'Near the floor',
    'payout-count-mismatch': 'Payout count mismatch',
    'payout-dollar-mismatch': 'Payout dollar mismatch',
    'payout-eligible': 'Payout eligible',
    'payout-ready-open-risk':
        'Payout-ready account risked above the documented rung',
    'payout-ready-withdrawable-drop': 'Payout-ready withdrawable drop',
    'plan-rules-changed': 'Plan rules changed',
    'pooled-cap-reached': 'Pooled account cap reached',
    'round-budget-reached': 'Round budget reached',
    'stale-snapshot': 'Stale snapshot',
    'subscription-renewal-due': 'Subscription renewal due',
    'tier-change': 'DLL or contract tier change',
    'unresolvable-plan': 'Unresolvable plan',
    'weekly-review-due': 'Weekly review due',
} as const;

export const alertMessages = {
    bankrollLossRisk: {
        aboveThreshold:
            'Your realized P(batch net < 0) is {risk} at the {attempts} attempts your available bankroll buys (n={sample}, copied accounts count once), above your {threshold} threshold',
        allLost:
            '{note}, so no bankroll can be shown to meet your {threshold} loss-risk threshold',
        noPositiveEdge:
            'Your realized net is {net} per attempt (n={sample}, copied accounts count once), so there is no positive edge: more attempts are not expected to make money, and no minimum bankroll can be given for your {threshold} loss-risk threshold',
        notChecked:
            '{note}; your {threshold} loss-risk threshold cannot be checked yet',
    },
    calendarInactivity: {
        idleDays:
            '{idleDays} idle calendar days since the last trade on {lastTradedOn}, of the verified {limit}-day inactivity limit (quote: "{quote}")',
        invalidDate:
            "not checked: this account's stored last-traded date is invalid; fix the account's stored data",
        noDate: 'not checked: no last-traded date is on file to compare against the verified calendar inactivity policy',
        weekly: '{idleDays} idle calendar days since the last trade on {lastTradedOn}, short of the verified {sessions, plural, one {# trade} other {# trades}} per calendar week; enforcement is discretionary (quote: "{quote}")',
    },
    capacityExceeded:
        'You hold {units} accounts to manage a day ({active} active accounts, each copy group counted once), above your daily capacity of {capacity}',
    concentratedFirmProfit: {
        caveat: 'Withdrawable may be out of date: {caveats}.',
        firm: '{firm}: {accounts, plural, one {{accounts, number} funded account is} other {{accounts, number} funded accounts are}} in profit with {withdrawable} withdrawable{share, select, none {} other { ({share} of everything withdrawable across your firms)}}; {recentCount} paid in the last {recentDays} days ({recentAmount}), {sinceCount} paid {since, select, never {in total (no move live is recorded for this firm)} other {since the last move live on {since}}} ({sinceAmount}).',
        note: 'Note: {note}.',
        publishesNoThreshold:
            'The firm publishes no threshold for moving accounts live, so this limit is your own.',
        publishesTrigger:
            "The firm's own published live trigger is tracked by the live trigger alert; this limit is your own.",
        staleAccounts:
            '{count, plural, one {{count, number} funded account has} other {{count, number} funded accounts have}} a stale snapshot',
        unreadableAccounts:
            '{count, plural, one {{count, number} active account} other {{count, number} active accounts}} could not be read from a snapshot',
        unverifiedThreshold:
            'No verified firm threshold is known for this firm, so this limit is your own.',
    },
    conductPattern: {
        rebuy: 'a new account was purchased at this firm within {days} days of a bust, matching "{consequence}"; the firm publishes no numeric threshold for this pattern (quote: "{quote}")',
        sameDayBusts:
            '{count} accounts at this firm were busted on {date}, matching "{consequence}"; the firm publishes no numeric threshold for this pattern (quote: "{quote}")',
    },
    consistency: {
        evalWarning:
            'One documented winning eval day of {win} would break the {share} consistency rule once the account holds {profitAtPass} of profit (the profit target or more), with a best day of {bestDay}',
        fundedWarning:
            'One documented winning day of {win} would break the {share} consistency rule ({room} of room left before violation)',
        violatedEval:
            'Consistency already violated (max {share} best day share): {needed} more profit needed to bring the best day back within the rule',
        violatedEvalAboveDoubleBestDay:
            'Consistency already violated (max {share} best day share): target doubles, so the account needs more than {required} of profit (twice the {bestDay} best day), {more} more, to pass',
        violatedEvalAtTarget:
            'Consistency already violated (max {share} best day share): target doubles, so the account needs its {required} of profit (the profit target), {more} more, to pass',
        violatedFunded:
            'Consistency already violated (max {share} best day share): {needed} more cycle profit needed to bring the best day back within the rule',
    },
    cooldown: {
        active: 'in the verified cooldown after the live bust on {bustedOn} ({daysSinceBust} days elapsed)',
        over: 'cooldown over: the verified cooldown after the live bust on {bustedOn} has ended',
    },
    dashboardFloorMismatch:
        "The entered dashboard floor of {enteredFloor} is above the engine's own calculated floor of {engineFloor}; the entered floor is used as the more conservative one",
    evalDayCap: {
        accessDaysLeft:
            '{remaining} eval access days left of {windowDays} calendar days since the purchase on {purchasedOn}',
        accessWindowReached:
            'Eval access window reached: {elapsed} of {windowDays} calendar days used since the purchase on {purchasedOn}',
        basis: '{sessions} sessions since the purchase on {purchasedOn}, traded days {traded, select, none {none recorded} other {{traded}}}',
        reached:
            'Eval day cap reached: {used} of {maxDays} trading days used ({basis})',
        tradingDaysLeft:
            '{remaining} eval trading days left of {maxDays} ({used} used: {basis})',
    },
    firmPayoutTotal: {
        decreased: 'the reported figure went down from the previous statement',
        mismatch:
            "The statement from {asOf} reports {reported}, the ledger's paid payouts through that date sum to {ledger}{grossOnly, select, none {} other { ({grossOnly} counted at gross)}}",
        reported: 'The statement from {asOf} reports {reported}',
    },
    idleSessionLimit:
        '{idleDays} idle calendar days since the last trade on {lastTradedOn}, of a {limit}-day inactivity limit',
    invalidStoredDate: {
        field: {
            'moved-live-on': 'move-live date "{value}"',
            'payout-paid-on': 'payout paid date "{value}"',
            'payout-requested-on': 'payout request date "{value}"',
            'purchased-on': 'purchase date "{value}"',
            'snapshot-as-of': 'snapshot date "{value}"',
        },
        message:
            'Stored dates of this account are not real calendar dates from {firstYear} through {lastYear}: {dates}; its other alerts are not checked until the stored data is fixed',
    },
    largeDayLoss: {
        aboveLimit:
            'On {date} your accounts lost {loss}, {breakdown}, {share} of your available bankroll, above your {limit} limit{repeated, select, none {} other { ({repeated} recent days exceeded it; this is the worst)}}',
        noBankroll:
            'On {date} your accounts lost {loss}, {breakdown}, but there is no available bankroll to compare it with your {limit} limit; record a deposit so the limit can be checked',
    },
    lifetimePayoutCount: {
        last: "{taken} of {limit} payouts taken under {gate, select, ladder {the plan's payout ladder, which ends at its last step} other {the plan's lifetime payout limit}}; the next payout is the last one this limit allows",
        reached:
            "{taken} of {limit} payouts taken under {gate, select, ladder {the plan's payout ladder, which ends at its last step} other {the plan's lifetime payout limit}}; the plan allows no further payout",
    },
    liveExclusivity: {
        closed: "{account} is live; the firm's verified policy makes its other accounts closed while live",
        dormant:
            "{account} is live; the firm's verified policy makes its other accounts dormant while live",
        onHold: "{account} is live; the firm's verified policy makes its other accounts flagged and put on hold while live",
    },
    liveTrigger: {
        progress:
            '{taken} of {cap} payouts taken{requested, select, none {} other { ({paid} paid, {requested} requested)}} toward the verified live-transition trigger for {scope, select, account {this account} other {this firm\'s accounts}}; {outcome, select, next {the next payout would trigger the move to live} other {a further payout has already triggered the move to live}} (quote: "{quote}")',
        uncheckedAccount:
            'The verified live-transition trigger for this account (cap {cap}) is not checked: a payout or an account at this firm cannot be read, so the requested payouts it counts are unknown (quote: "{quote}")',
        uncheckedFirm:
            'The verified live-transition trigger for this firm\'s accounts (cap {cap}) is not checked: a payout or an account at this firm cannot be read, so its payout count is unknown (quote: "{quote}")',
    },
    mixedStages:
        'Copy group "{group}" mixes stages ({stages}); group sizing needs every member in one stage',
    nearFloor:
        'Cushion of {cushion} is close to the floor: below {basis, select, eval {the eval drawdown} funded {the documented funded risk} live {the live retained cushion} other {the personal max risk per trade}} of {amount}',
    payoutCountMismatch:
        'Snapshot from {asOf} says {taken} payouts taken, the ledger has {paid} paid payouts on or before that date',
    payoutDollarMismatch:
        "Snapshot from {asOf} records {received} received in payouts, the ledger's paid payouts on or before that date sum to {ledger} ({grossCounted} counted at gross)",
    payoutEligible: {
        firmMinimum:
            "the firm's minimum payout request; your target of {target} is below it",
        personalRequest: 'your personal payout request',
        plain: 'Eligible to request {amount}',
        qualified: 'Eligible to request {amount} ({qualifiers})',
    },
    payoutReadyOpenRisk: {
        documentedPlanStopped: 'the documented plan has stopped for the day',
        documentedRung: 'documented rung {rung}',
        message:
            'A payout is available on this account and the {basis, select, accepted {accepted} other {recorded}} risk of {risk} is {excess} above {rung}; requesting the payout leaves the documented rung unchanged (priced as the first trade of the day, because a decision records no earlier wins or losses)',
        overDocumented: 'the documented rung of {rung}',
        overDocumentedStopped:
            'the documented rung (the documented plan has stopped for the day)',
        overPersonal: 'your personal rung of {rung} ({documented})',
        overPersonalStopped:
            'your personal limits (they stopped the plan for the day; {documented})',
    },
    payoutReadyWithdrawableDrop: {
        fell: 'The withdrawable amount fell from {previous} to {latest} since the account was last payout-ready{paid, select, none {} other {, {lost} of it lost trading after the {paid} taken out in between}}{cushion, select, none {} other { ({cushion})}}',
        reset: 'The account was reset after it was payout-ready, so {lost} of the {previous} withdrawable was lost{paid, select, none {} other { after the {paid} taken out in between}}{cushion, select, none {} other { ({cushion})}}',
    },
    planRulesChanged:
        'The plan rules for "{account}" changed since this account was purchased; check the plan page and re-check its sizing advice',
    pooledCapReached:
        '{count, plural, one {{count, number} funded {plan} slot} other {{count, number} funded {plan} slots}} used; no free slots remain',
    roundBudgetReached:
        'Round "{round}" has spent {spent} of its {budget} budget',
    staleSnapshot: {
        beforeSession:
            "Snapshot from {asOf} predates the last trading session {session}; enter today's balance before sizing this {stage, select, eval {Evaluation} funded {Funded} other {Live}} account",
        funded: "Funded snapshot from {asOf} is {age} days old (stale after {staleDays} days); enter this week's balance",
        missing:
            'No balance snapshot recorded yet for this {stage, select, eval {Evaluation} funded {Funded} other {Live}} account; enter its current balance',
    },
    subscriptionRenewal:
        'Monthly subscription of {fee} (plan list price) renews {daysUntil, plural, =0 {today} one {in {daysUntil, number} days} other {in {daysUntil, number} days}} ({renewsOn}), assuming a {cycleDays}-day cycle from the purchase on {purchasedOn}',
    tierChange: {
        dailyLossLimit: 'the daily loss limit ({from} to {to})',
        message: 'Since the previous snapshot, {changes} changed',
        microContracts: 'the micro contract limit ({from} to {to})',
        miniContracts: 'the mini contract limit ({from} to {to})',
        noLimit: 'none',
    },
    uncheckedBug:
        "The {alert} alert failed in the code for this account ({error}); this is a bug to report, not a problem with the account's data",
    uncheckedData:
        "The {alert} alert could not be checked because this account's stored data is invalid ({error}); fix the account's stored data",
    unresolvablePlan:
        '{problem}; the account is read-only and gets no sizing advice until its plan is fixed',
    weeklyReviewDue:
        'Weekly review due since {since}: {pending} of {active} active accounts have no snapshot since then',
} as const;

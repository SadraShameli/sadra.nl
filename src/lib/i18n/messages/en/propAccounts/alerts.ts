export const alertKindMessages = {
    'bankroll-loss-risk-above-threshold': 'Large chance to lose your bankroll',
    'bankroll-loss-risk-not-checked':
        'Chance to lose your bankroll not known yet',
    'calendar-inactivity': 'Too long without a trade',
    'capacity-exceeded': 'More accounts than you can trade',
    'concentrated-firm-profit': 'Much profit at one firm',
    'conduct-pattern': 'Behavior a firm may punish',
    'consistency-broken': 'Consistency rule broken',
    'consistency-near-breach': 'Consistency rule almost broken',
    'cooldown-active': 'Waiting time at the firm',
    'dashboard-floor-mismatch': 'Drawdown limit differs from the firm',
    'eval-day-cap-near': 'Few eval days left',
    'firm-payout-total-mismatch': 'Total payouts differ from the firm',
    'idle-session-limit': 'Too many trading days without a trade',
    'invalid-stored-date': 'A date is wrong',
    'large-day-loss': 'Large loss in a day',
    'lifetime-dollar-cap-near': 'Most payouts in dollars almost reached',
    'lifetime-payout-count-near': 'Few payouts left',
    'live-exclusivity': 'Other accounts stop when you are live',
    'live-trigger-near': 'Almost live',
    'mixed-stage-copy-group': 'Copy group with different stages',
    'near-floor': 'Almost at the drawdown limit',
    'payout-count-mismatch': 'Number of payouts differs',
    'payout-dollar-mismatch': 'Payout amount differs',
    'payout-eligible': 'Payout ready',
    'payout-ready-open-risk': 'Too much risk before a payout',
    'payout-ready-withdrawable-drop': 'You are losing your payout',
    'plan-rules-changed': 'Rules of the plan changed',
    'pooled-cap-reached': 'No more accounts allowed',
    'round-budget-reached': 'Budget of the round used',
    'stale-snapshot': 'Balance too old',
    'subscription-renewal-due': 'Monthly fee coming up',
    'tier-change': 'Limits of the account changed',
    'unresolvable-plan': 'Plan not found',
    'weekly-review-due': 'Time for the weekly review',
} as const;

export const alertMessages = {
    bankrollLossRisk: {
        aboveThreshold:
            'With the {attempts, select, 1 {1 attempt} other {{attempts} attempts}} you can buy, the chance to lose money is {risk}, more than the {threshold} you accept (from {sample, select, 1 {1 attempt} other {{sample} attempts}})',
        allLost:
            '{note}, so no bankroll keeps you below the {threshold} you accept',
        noPositiveEdge:
            'You earn {net} per attempt on average (from {sample, select, 1 {1 attempt} other {{sample} attempts}}), so more attempts cost money and no bankroll keeps you below {threshold}',
        notChecked:
            '{note}, so it is not known whether you stay below {threshold}',
    },
    calendarInactivity: {
        idleDays:
            'No trade for {idleDays} days, since {lastTradedOn}. After {limit} days the firm closes the account (“{quote}”)',
        invalidDate: 'Not checked, because the date of the last trade is wrong',
        noDate: 'Not checked, because the date of the last trade is missing',
        weekly: 'No trade for {idleDays} days, since {lastTradedOn}. The firm asks for {sessions, plural, one {# trade} other {# trades}} a week (“{quote}”)',
    },
    capacityExceeded:
        'You have {units} accounts to trade a day, more than the {capacity} you can. That is {active} active accounts, with each copy group counted once',
    concentratedFirmProfit: {
        caveat: 'These amounts may be out of date: {caveats}.',
        firm: '{firm}: {accounts, plural, one {{accounts, number} funded account is} other {{accounts, number} funded accounts are}} in profit, and you can take out {withdrawable}{share, select, none {} other { ({share} of the total)}}; {recentCount, select, 1 {1 payout} other {{recentCount} payouts}} in {recentDays} days ({recentAmount}), {sinceCount} {since, select, never {in total} other {since you went live on {since}}} ({sinceAmount}).',
        note: 'Note: {note}.',
        publishesNoThreshold:
            'The firm does not say when it moves accounts to live; this limit is your own.',
        publishesTrigger:
            'This limit is your own. You get a separate alert when the firm moves an account to live.',
        staleAccounts:
            '{count, plural, one {{count, number} funded account has} other {{count, number} funded accounts have}} an old balance',
        unreadableAccounts:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}} could not be read',
        unverifiedThreshold:
            'It is not known when this firm moves accounts to live; this limit is your own.',
    },
    conductPattern: {
        rebuy: 'You bought a new account within {days} days after losing one. The firm may do this: “{consequence}” (“{quote}”)',
        sameDayBusts:
            'You lost {count, select, 1 {1 account} other {{count} accounts}} at this firm on {date}. The firm may do this: “{consequence}” (“{quote}”)',
    },
    consistency: {
        evalWarning:
            'One more day with {win} profit breaks the consistency rule of {share}. Your best day is {bestDay} of {profitAtPass}',
        fundedWarning:
            'One day with {win} profit breaks the consistency rule of {share}; you have {room} left',
        violatedEval:
            'Your best day is more than {share} of the profit. You need {needed} more profit to fix that',
        violatedEvalAboveDoubleBestDay:
            'Your best day of {bestDay} is more than {share} of the profit. To pass you now need more than {required}, that is more than {more} extra',
        violatedEvalAtTarget:
            'Your best day is more than {share} of the profit. To pass you need {required}, that is {more} more',
        violatedFunded:
            'Your best day is more than {share} of the profit. You need {needed} more profit before the next payout',
    },
    cooldown: {
        active: 'You lost a live account on {bustedOn}, {daysSinceBust} days ago, so you have to wait before you can buy here again',
        over: 'The waiting time after the live account you lost on {bustedOn} is over',
    },
    dashboardFloorMismatch:
        'You entered a drawdown limit of {enteredFloor}, higher than the {engineFloor} from the rules. The higher one is used',
    evalDayCap: {
        accessDaysLeft:
            '{remaining} of {windowDays} days left for this eval, bought on {purchasedOn}',
        accessWindowReached:
            'The time for this eval is over: {elapsed} of {windowDays} days since {purchasedOn}',
        basis: '{sessions} trading days since {purchasedOn}, traded on {traded, select, none {no day} other {{traded}}}',
        reached: 'All eval days used: {used} of {maxDays} ({basis})',
        tradingDaysLeft:
            '{remaining} of {maxDays} eval days left ({used} used: {basis})',
    },
    firmPayoutTotal: {
        decreased: 'The total of the firm is lower than before',
        mismatch:
            'The firm says {reported} on {asOf}, your ledger has {ledger}{grossOnly, select, none {} other { ({grossOnly} counted gross)}}',
        reported: 'The firm says {reported} on {asOf}',
    },
    idleSessionLimit:
        'No trade for {idleDays} days, since {lastTradedOn}. The limit is {limit} days',
    invalidStoredDate: {
        field: {
            'moved-live-on': 'date of going live “{value}”',
            'payout-paid-on': 'payout paid date “{value}”',
            'payout-requested-on': 'payout request date “{value}”',
            'purchased-on': 'purchase date “{value}”',
            'snapshot-as-of': 'date of the balance “{value}”',
        },
        message:
            'These dates are wrong: {dates}. They must lie between {firstYear} and {lastYear}. Correct them to see the other alerts of this account',
    },
    largeDayLoss: {
        aboveLimit:
            'On {date} you lost {loss}, {breakdown}. That is {share} of your bankroll, more than your limit of {limit}{repeated, select, none {} other { ({repeated} days went over it; this was the worst)}}',
        noBankroll:
            'On {date} you lost {loss}, {breakdown}. Add a deposit to compare it with your limit of {limit}',
    },
    lifetimePayoutCount: {
        last: '{taken} of {limit} payouts taken. The next one is the last',
        reached:
            '{taken} of {limit} payouts taken. This plan pays out nothing more',
    },
    liveExclusivity: {
        closed: '{account} is live. Your other accounts at this firm are closed',
        dormant:
            '{account} is live. Your other accounts at this firm are paused',
        onHold: '{account} is live. Your other accounts at this firm are on hold',
    },
    liveTrigger: {
        progress:
            '{taken} of {cap, select, 1 {1 payout} other {{cap} payouts}}{requested, select, none {} other { ({paid} paid, {requested} requested)}} for {scope, select, account {this account} other {this firm}}; {outcome, select, next {after the next one you go live} other {you are already due to go live}} (“{quote}”)',
        uncheckedAccount:
            'It is not known how close this account is to going live (after {cap, select, 1 {1 payout} other {{cap} payouts}}), because some payouts cannot be read (“{quote}”)',
        uncheckedFirm:
            'It is not known how close you are to going live at this firm (after {cap, select, 1 {1 payout} other {{cap} payouts}}), because some payouts cannot be read (“{quote}”)',
    },
    mixedStages:
        '“{group}” has accounts in different stages ({stages}). Keep one stage per group',
    nearFloor: {
        eval: 'You have {cushion} left to the drawdown limit. That is less than {share} of the {amount} evaluation drawdown.',
        funded: 'You have {cushion} left to the drawdown limit. That is less than {trades, plural, one {{trades, number} trade} other {{trades, number} trades}} of {amount}, {basis, select, personal {your own limit per trade} other {the risk per trade in your rulebook}}.',
        live: 'You have {cushion} left to the drawdown limit. That is less than the {amount} you want to keep in a live account.',
    },
    payoutCountMismatch:
        'Your balance of {asOf} says {taken, select, 1 {1 payout} other {{taken} payouts}}, your ledger has {paid}',
    payoutDollarMismatch:
        'Your balance of {asOf} says {received} of payouts, your ledger has {ledger} ({grossCounted} counted gross)',
    payoutEligible: {
        firmMinimum: 'the minimum of the firm, more than your own {target}',
        personalRequest: 'your own amount',
        plain: 'You can ask for {amount}',
        qualified: 'You can ask for {amount} ({qualifiers})',
    },
    payoutReadyOpenRisk: {
        documentedPlanStopped: 'your rules say stop for today',
        documentedRung: '{rung} according to your rules',
        message:
            'A payout is ready, but you {basis, select, accepted {accepted} other {took}} a risk of {risk}. That is {excess} more than {rung}',
        overDocumented: 'your rules allow ({rung})',
        overDocumentedStopped: 'your rules allow (they say stop for today)',
        overPersonal: 'your own limit of {rung} ({documented})',
        overPersonalStopped:
            'your own limits allow (they say stop for today; {documented})',
    },
    payoutReadyWithdrawableDrop: {
        fell: 'You could take out {previous}, now only {latest}{paid, select, none {} other {. You lost {lost} by trading, after a payout of {paid}}}{cushion, select, none {} other { ({cushion})}}',
        reset: 'The account was reset, so you lost {lost} of the {previous} you could take out{paid, select, none {} other { after a payout of {paid}}}{cushion, select, none {} other { ({cushion})}}',
    },
    planRulesChanged:
        'The rules of the plan changed since you bought “{account}”. Look at the rules and at your advice again',
    pooledCapReached:
        'You have {count, plural, one {{count, number} funded {plan} account} other {{count, number} funded {plan} accounts}}, the most this firm allows',
    roundBudgetReached: '“{round}” has used {spent} of its budget of {budget}',
    staleSnapshot: {
        beforeSession:
            'The last balance is from {asOf}, before the trading day of {session}. Enter today’s balance to get advice for this {stage, select, eval {eval} funded {funded} other {live}} account',
        funded: 'The last balance is from {asOf}, {age} days ago (the limit is {staleDays}). Enter this week’s balance',
        missing:
            'This {stage, select, eval {eval} funded {funded} other {live}} account has no balance yet. Enter it',
    },
    subscriptionRenewal:
        'The monthly fee of {fee} is due {daysUntil, plural, =0 {today} one {in {daysUntil, number} day} other {in {daysUntil, number} days}} ({renewsOn}), every {cycleDays} days since {purchasedOn}',
    tierChange: {
        dailyLossLimit: 'the daily loss limit ({from} to {to})',
        message: 'Changed since the last balance: {changes}',
        microContracts: 'the limit for micro contracts ({from} to {to})',
        miniContracts: 'the limit for mini contracts ({from} to {to})',
        noLimit: 'none',
    },
    uncheckedBug:
        '“{alert}” could not be checked because of a mistake in the site ({error})',
    uncheckedData:
        '“{alert}” could not be checked, because something in this account is wrong ({error})',
    unresolvablePlan: '{problem}. Choose another plan to get advice again',
    weeklyReviewDue:
        'No new balance since {since}: {pending} of {active} active accounts',
} as const;

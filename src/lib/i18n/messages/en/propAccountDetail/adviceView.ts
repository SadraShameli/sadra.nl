export const accountDetailAdviceViewMessages = {
    bestPayoutSize:
        'Best payout size {size}{sensitivity, select, sensitive { (credit-sensitive: the credit-free ranking differs)} other {}}. {figures}',
    cap: {
        balanceShare:
            'Balance-share cap {share} of profit, {amount}{limits, select, yes { (limits the withdrawable)} other {}}',
        remainingPayouts:
            '{count, plural, one {{count, number} payout} other {{count, number} payouts}} remaining',
        request:
            'Per-request cap {amount}{limits, select, yes { (limits the withdrawable)} other {}}',
    },
    dp: {
        assumedPlacement:
            'Placed risk is whole contracts of {instrument} with a {stop}-point stop, the instrument and stop the solve assumed. It does not follow the instrument and stop entered above.',
        eligible: 'Eligible for the DP solve.',
        hidden: '{count, plural, one {{count, number} more DP solve with other settings is not shown.} other {{count, number} more DP solves with other settings are not shown.}}',
        intendedRisk: 'Trade {trade}: {risk}',
        noGateRun: '{reason}, so no gate run applies',
        notEligible: 'Not eligible for the DP solve.',
        notEligibleBecause: 'Not eligible for the DP solve: {reason}',
        notStored: 'the gate result was not stored with this row',
        notValidated:
            'Not validated: {reason}. Treat these figures as an unvalidated estimate, never as the sizing rule.',
        placedRisk: 'Trade {trade}: {risk} intended, {placed} placed',
        recorded:
            'Recorded {date} without a solve, solver {solver}, config {config}, objective {objective}',
        rungAtState: 'At your state',
        rungsDown:
            '{count, plural, one {{count, number} documented rung} other {{count, number} documented rungs}} down',
        rungsUp:
            '{count, plural, one {{count, number} documented rung} other {{count, number} documented rungs}} up',
        samplesUnavailable: 'DP risk is not shown: {reason}.',
        solved: 'Solved {date} in {seconds}s, solver {solver}, config {config}, objective {objective}',
        stage: {
            eval: 'Eval risk per trade, after each loss in order',
            funded: 'Funded risk per trade, after each loss in order',
        },
        stale: {
            'newer-payout':
                'A payout was entered or taken off after this solve, so the solve may be for a higher balance.',
            'newer-snapshot':
                'A newer balance snapshot exists, so this solve is for an earlier state.',
            'plan-rules-changed': "The plan's rules changed since this solve.",
            'solver-version-changed': 'The DP solver changed since this solve.',
        },
        unstoredPlacement:
            'Placed risk is whole contracts at the instrument and stop the solve assumed. Neither is stored with this row, so it does not follow the instrument and stop entered above.',
        validated: 'Validated by a recorded gate run (no citation was stored).',
        validatedBy: 'Validated by {reference}.',
        value: {
            'after-loss':
                'After a loss{risk, select, none {} other { at {risk}}}: value {value}{adjusted, select, none {} other { (rate-adjusted {adjusted})}}',
            'after-win':
                'After a win{risk, select, none {} other { at {risk}}}: value {value}{adjusted, select, none {} other { (rate-adjusted {adjusted})}}',
            candidate:
                'Candidate risk{risk, select, none {} other { {risk}}}: value {value}{adjusted, select, none {} other { (rate-adjusted {adjusted})}}',
            current:
                'Your state: value {value}{adjusted, select, none {} other { (rate-adjusted {adjusted})}}',
        },
        valuesHidden:
            'Value figures are stored with this row but are shown only once the DP is validated.',
    },
    emptyConsistency:
        "No rung fits under today's consistency ceiling. This is not a ban on trading: a day above the ceiling only pushes the payout out.",
    emptyNoTrade: 'No trade is placeable today.',
    figure: {
        bustRate: 'Bust rate',
        cashFromHere: 'Expected cash from here',
        costPerFunded: 'Cost per funded',
        creditFreeCash: 'Credit-free cash from here',
        creditFreeMonthlyNet: 'Credit-free monthly net',
        daysToFunded: 'Days to funded',
        freshPassRate: 'Fresh attempt pass rate',
        monthlyNet: 'Monthly net',
        monthlyNetExpected: 'Expected monthly net',
        passRate: 'Pass rate',
        realizedCash: 'Realized cash from here',
        realizedMonthlyNet: 'Realized monthly net',
        remainingCost: 'Remaining cost to funded, sunk fees excluded',
        sessionsToPayout: 'Sessions to the first payout',
    },
    firmMinimum:
        "Raised to the firm's {minimum} minimum (requested {requested}).",
    fundedCash:
        'Expected cash from here {expected}, incl. one capped end-of-horizon request credit; realized {realized}.',
    fundedMonthlyNet:
        'Expected monthly net {expected}, incl. one capped end-of-horizon request credit; realized {realized}.',
    fundedRefusal: {
        'ladder-rung-below-one-contract':
            'A ladder rung places below one contract at this stop.',
        'no-candidates':
            'No funded candidate could be built for this plan and stop.',
        'percent-needs-stop':
            'A percent-of-cushion candidate needs an instrument and stop.',
    },
    headline: '{rule}, as of {date}',
    ladder: {
        certainPass:
            'Every simulated attempt from this state passed, so the cost standard error reads 0; that is the limit of the sample, not certainty.',
        fastest:
            'Fastest-to-funded ladder {ladder}. Pass rate {passRate}, {days} days to funded, cost per funded {cost}.',
        fastestFromState:
            'Fastest-to-funded ladder {ladder}. Pass rate {passRate}, {days} days to funded, remaining cost to funded, sunk fees excluded {cost}.',
        freshAttempt:
            'A fresh attempt from scratch: pass rate {passRate}, {passDays} days on a pass, {failDays} days on a fail.',
        noneScored: 'No ladder scored within the grid.',
        recorded:
            'Ledger-recorded ladder {ladder}. Pass rate {passRate}, {days} days to funded, cost per funded {cost}. From {file}, section {section}, row {row}.',
        recordedStale: 'This ledger run is stale.',
    },
    limiter: {
        balanceShare: 'the {share} balance-share cap of {amount}',
        none: 'the post-payout floor and your retained cushion',
        request: 'the per-request cap of {amount}',
    },
    limits: {
        both: "Simulated under your daily loss limit {loss} and daily profit cap {profit}: a day ends once it reaches either, the last trade is sized so it cannot cross either, a win does not give loss room back, commission is not counted against the loss limit, and the plan's own daily loss limit and cushion are handled by the simulator.",
        ladder: 'The ladder is cut to fit: every win and loss path of the day stays inside the limits, and rungs are not rounded to the grid step.',
        loss: "Simulated under your daily loss limit {loss}: a day ends once it reaches it, the last trade is sized so it cannot cross it, a win does not give loss room back, commission is not counted against the loss limit, and the plan's own daily loss limit and cushion are handled by the simulator.",
        profit: 'Simulated under your daily profit cap {profit}: a day ends once it reaches it and the last trade is sized so it cannot cross it.',
    },
    nextPayout: {
        expected:
            'Expected {sessions} sessions to the first payout {among} ({evidence}).',
        statement: '{statement} ({evidence}).',
    },
    optimumLabel: {
        candidate: '{source}: {candidate}',
        ownRequest: '{source}: your payout request {amount}',
        request: '{source}: request {amount}',
    },
    ownPayoutRequest: 'Your payout request {amount}. {figures}',
    payout: {
        notEligible: 'Not eligible: {reason}',
        request: 'Request {amount}, retained cushion {cushion} ({basis}).',
        unreachable:
            'This payout is not reachable under the documented policy.',
        waitCalendarDays:
            'Wait: {count, plural, one {{count, number} more calendar day} other {{count, number} more calendar days}} needed.',
        waitNoEstimate: 'Wait: No closed-form wait estimate is available.',
        waitProfit: 'Wait: {amount} more profit needed.',
        waitQualifyingDays:
            'Wait: {count, plural, one {{count, number} more qualifying day} other {{count, number} more qualifying days}} needed.',
    },
    provenance: {
        computed: 'computed {date}',
        fingerprint: 'plan rules fingerprint {fingerprint}',
        firmData: 'firm data verified {date}',
        firmDataUnverified: 'firm data unverified',
        noOpenItems: 'no open items',
        noSimulation: 'no simulation run',
        openItems:
            '{count, plural, one {{count, number} open item} other {{count, number} open items}}',
        simulated: 'simulated, {trials} trials',
        simulatedWithSeed: 'simulated, {trials} trials, seed {seed}',
        snapshot: 'snapshot {date}',
        solver: 'solver {version}',
    },
    source: {
        documented: 'Documented rule',
        'dp-at-state': 'DP solve at your state',
        'funded-sweep-fresh': 'Fresh funded sweep',
        'funded-sweep-from-state': 'From-state funded sweep',
        'ladder-search-fresh': 'Ladder search (fresh start)',
        'ladder-search-from-state': 'Ladder search (from state)',
        'ledger-recorded-ladder': 'Ledger-recorded ladder',
        'next-payout-projection': 'Next payout projection',
        'payout-size-sweep': 'Payout-size sweep',
    },
    stale: {
        'funded-snapshot-stale':
            'The funded balance snapshot is older than your review cadence allows.',
        message: "Enter today's balance to see sized amounts again.",
        'plan-rules-changed':
            "Plan rules changed since purchase: this plan's rules are not the ones the account was bought under.",
        'session-snapshot-stale':
            'More than one trading session has passed since the last balance entry.',
    },
    startBasis: {
        fresh: 'fresh start',
        'from-state': 'from your current state',
    },
    sweepFresh:
        'Monthly net {expected}, credit-free monthly net {creditFree}, bust rate {bust}.',
    sweepFromState:
        'Expected cash from here {expected}, credit-free cash from here {creditFree}, bust rate {bust}.',
    uncertain: '{value} (SE {standardError})',
    windowRule:
        'Trade window: at most {count, plural, one {one trade} other {{count, number} trades}} per trading window',
    winner: {
        belowOneContract:
            'Winner {candidate} = {risk} at your cushion of {cushion}, which is below one {symbol} contract at your {stop}-point stop.',
        contracts:
            'Winner {candidate} = {risk} at your cushion of {cushion}, which is {count, plural, one {{count, number} {symbol} contract} other {{count, number} {symbol} contracts}} ({contractRisk}) at your {stop}-point stop.',
        plain: 'Winner {candidate} = {risk} at your cushion of {cushion}.',
    },
    withdrawable: 'Rule-capped withdrawable {amount}, limited by {limiters}',
} as const;

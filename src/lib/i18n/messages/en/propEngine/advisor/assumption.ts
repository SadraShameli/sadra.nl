export const propEngineAdvisorAssumptionMessages = {
    cumulativePayoutTrigger:
        'The simulation sends an account live once the payouts it receives, counted after the profit split, total {amount}, the firm\'s confirmed trigger (source: {url}, fetched {fetchedOn}, quote: "{quote}"). The payout that reaches the amount is still paid. {continuation} The documented payout request is not checked against this trigger.',
    kind: {
        'calendar-anchor-missing':
            'No firm trade or payout date was recorded, so the payout day gate starts from zero.',
        'calendar-week-progress-defaulted':
            'How many sessions of the current calendar week have passed, and whether any was traded, was not recorded, so the weekly trading requirement starts from a fresh week.',
        'contract-cap-instrument-assumed':
            'The contract cap is estimated at the plan default instrument.',
        'cumulative-payout-defaulted':
            'Payouts were taken but no cumulative payout total was entered, so the total received is counted as zero, which can understate how close the account is to a lifetime cap or trigger.',
        'cumulative-qualifying-days-assumed':
            'Qualifying days since the last payout were entered directly, not derived from trade dates.',
        'cycle-best-day-profit-assumed-worst-case':
            "No cycle best day was entered, so the worst case (today's profit since the last payout) is assumed.",
        'dashboard-floor-mismatch':
            'The entered dashboard floor was higher than the reconstructed floor, so the higher, safer floor is used.',
        'elapsed-days-approximated-from-trading-days':
            'Elapsed days were approximated from trading days, not the real attempt start date.',
        'eval-best-day-profit-defaulted':
            'No best day profit was entered for this evaluation, so it is counted as zero and the consistency rule looks satisfied.',
        'firm-payout-count-not-checked':
            "The firm's payout ledger could not be read, so requested payouts at your other accounts of this firm are counted as none, which can overstate how far the firm is from a live trigger.",
        'funded-resets-from-events':
            'The funded reset count is as recorded or entered, not derived from a full history.',
        'gross-only-payouts':
            'At least one paid payout has no net amount, so its gross amount is counted as received.',
        'ladder-step-widened':
            'The ladder grid uses a coarser risk step than the default so it stays within its size cap.',
        'last-payout-balance-assumed-current':
            'No balance at the last payout was entered, so the current balance is assumed.',
        'live-model-approximation':
            'Only a firm-level live model exists for this plan, so its live rules are an approximation.',
        'live-not-modeled': 'No live stage is modeled for this plan.',
        'live-start-balance-defaulted':
            "No usable live start balance was entered, so the live plan's own default start is used and tier profit may be wrong.",
        'live-transfer-hazard-not-priced':
            'You entered a live-transfer hazard for a firm in this simulation, but it runs as if no account is ever sent live, so its figures do not move with that hazard.',
        'live-triggers-not-checked':
            'Live triggers on the lifetime payout cap are not checked yet, so engine numbers here are optimistic.',
        'no-holiday-calendar':
            'Calendar-day gates use weekdays only; holidays are not excluded.',
        'payouts-taken-defaulted':
            'No payout count was entered, so no payout is assumed to have been taken.',
        'peak-order-assumed':
            'Without a floor at the last payout, the conservative, higher floor order is assumed.',
        'peak-profit-approximated':
            'The highest profit reached was not fully entered, so the profit tier for limits that scale on it is approximated from the balances entered and may be lower than the real one.',
        'peak-replaced-by-dashboard-floor':
            'No highest balance was entered, so the entered dashboard floor stands in for the reconstructed floor and the lock state is assumed unlocked.',
        'pending-payout-assumed-in-balance':
            'A payout request dated on or before the snapshot is assumed to be in the balance, so it is not deducted again, and a request the firm has not yet debited would overstate readiness. The same goes for a payout taken off on the snapshot date itself.',
        'pending-payout-deducted':
            'A payout that left the account after the snapshot was deducted from the balance.',
        'percent-candidates-left-out':
            'Percent-of-cushion candidates are left out without a stop distance.',
        'position-sizing-unspecified':
            'Position sizing (instrument and stop) was not specified, so sizing is fractional and not rounded to whole contracts or limited by the contract cap.',
        'qualifying-days-defaulted':
            'No qualifying days since the last payout were entered, so none are counted toward the payout day gate.',
        'rebuy-lag-assumed':
            'The rebuy lag is assumed to be zero days, not measured.',
        'topstep-lfa-progress-defaulted':
            "TopStep's LFA progress is defaulted, not stored.",
        'topstep-live-reserve-defaulted':
            "TopStep's live reserve progress is defaulted, not stored.",
        'trading-days-defaulted':
            'No trading day count was entered for this evaluation, so none are counted toward the minimum trading days.',
    },
    labelled: '{label}. {assumption}',
    ladderGridStep: '{widened} The grid step is {step}.',
    sizing: {
        'live-day-policy-undocumented':
            'The live-stage day policy is not documented by the skill; it is approximated.',
        'no-commission': 'Commission is assumed to be zero.',
        'no-profit-ceiling': 'No profit ceiling applies to this rung.',
        'rungs-assume-earlier-losses':
            'Later rungs assume every earlier rung lost.',
        'wins-add-no-loss-room':
            'Wins are assumed to add no further loss room.',
    },
} as const;

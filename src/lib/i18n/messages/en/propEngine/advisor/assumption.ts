export const propEngineAdvisorAssumptionMessages = {
    cumulativePayoutTrigger:
        'An account goes live once it has paid out {amount} ({url}, {fetchedOn}: “{quote}”). {continuation}',
    kind: {
        'calendar-anchor-missing':
            'There is no date of a trade or payout yet, so the days until a payout start at zero.',
        'calendar-week-progress-defaulted':
            'It is not known whether you traded this week, so the week starts at zero.',
        'contract-cap-instrument-assumed':
            'The contract limit is an estimate, because you chose no instrument.',
        'cumulative-payout-defaulted':
            'You did not fill in your payouts in total, so they count as zero.',
        'cumulative-qualifying-days-assumed':
            'The payout days are as you filled them in.',
        'cycle-best-day-profit-assumed-worst-case':
            'You did not fill in your best day, so all profit counts as one day.',
        'dashboard-floor-mismatch':
            'Your firm shows a higher drawdown limit than the rules, so the higher one is used.',
        'elapsed-days-approximated-from-trading-days':
            'The days since you started are an estimate based on your trading days.',
        'eval-best-day-profit-defaulted':
            'You did not fill in your best day in the eval, so the consistency rule is not checked.',
        'firm-payout-count-not-checked':
            'The payouts of your other accounts at this firm are not counted.',
        'funded-resets-from-events':
            'The number of resets is as you recorded it.',
        'gross-only-payouts': 'A payout without a net amount is counted gross.',
        'ladder-step-widened': 'Fewer ladders are compared to keep it fast.',
        'last-payout-balance-assumed-current':
            'You did not fill in the balance after your last payout, so your current balance is used.',
        'live-model-approximation':
            'The live rules are the general ones of the firm.',
        'live-not-modeled': 'The live rules of this plan are not known.',
        'live-start-balance-defaulted':
            'You did not fill in the live balance at the start, so the usual one is used.',
        'live-transfer-hazard-not-priced':
            'The chance to go live from your rulebook does not count here.',
        'live-triggers-not-checked':
            'It is not checked when the firm moves an account to live, so the figures can be too high.',
        'no-holiday-calendar': 'Holidays count as trading days.',
        'payouts-taken-defaulted':
            'You did not fill in your number of payouts, so it counts as zero.',
        'peak-order-assumed':
            'You did not fill in the drawdown limit after your last payout, so the stricter one is used.',
        'peak-profit-approximated':
            'Your highest profit is an estimate based on your balances.',
        'peak-replaced-by-dashboard-floor':
            'You did not fill in your highest balance, so the drawdown limit of the firm is used.',
        'pending-payout-assumed-in-balance':
            'A payout on or before the date of your balance is not taken off again.',
        'pending-payout-deducted': 'A payout after your balance is taken off.',
        'percent-candidates-left-out':
            'Risks that move with your cushion need a stop, so they are left out.',
        'position-sizing-unspecified':
            'Without an instrument and a stop, risks are not rounded to whole contracts.',
        'qualifying-days-defaulted':
            'You did not fill in your payout days, so they count as zero.',
        'rebuy-lag-assumed': 'A lost account is replaced the same day.',
        'topstep-lfa-progress-defaulted':
            'Your progress in the live account of Topstep is not known here.',
        'topstep-live-reserve-defaulted':
            'Your live reserve at Topstep is not known here.',
        'trading-days-defaulted':
            'You did not fill in your trading days, so they count as zero.',
    },
    labelled: '{label}. {assumption}',
    ladderGridStep: '{widened} The risks differ by {step}.',
    sizing: {
        'live-day-policy-undocumented':
            'Your rulebook does not say when to stop for the day with a live account.',
        'no-commission': 'Commission is not counted.',
        'no-profit-ceiling': 'There is no profit to stop at.',
        'rungs-assume-earlier-losses':
            'Each next trade counts the earlier ones as lost.',
        'wins-add-no-loss-room': 'A win gives you no extra room to lose.',
    },
} as const;

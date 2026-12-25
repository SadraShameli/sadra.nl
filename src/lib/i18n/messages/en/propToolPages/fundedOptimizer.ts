export const fundedOptimizerMessages = {
    basis: 'Cushion you keep: {cushion} · Payout: {payoutRequest} · Most payouts in total: {lifetimeCap}',
    heading: 'Ways to trade a funded account, sorted by {objective}',
    lifetimeCapBasis: {
        'live-triggers-not-checked': 'not checked yet',
        'verified-count-trigger':
            'checked: the firm goes live after a number of payouts',
        'verified-no-count-trigger':
            'checked: no limit on the number of payouts',
    },
    percentNeedsStop:
        'Choose an instrument and a stop to also compare risks that move with your cushion',
    policyBasis: {
        'calculator-override': 'your own setting',
        'rulebook-default': 'from the rulebook',
    },
    progress: '{completed} of {total} compared',
    refusal: {
        'invalid-lists': 'These choices cannot be compared: {issues}',
        'ladder-rung-below-one-contract':
            'Every risk in the ladder is smaller than one contract at this stop.',
        'no-candidates': 'There is nothing to compare at this risk and stop.',
        'percent-needs-stop': 'Choose an instrument and a stop first.',
    },
    standardError: '{value} ± {standardError}',
    toolbar: 'Sorting',
    trialsReduced: 'Uses {max} simulations per row instead of {requested}',
} as const;

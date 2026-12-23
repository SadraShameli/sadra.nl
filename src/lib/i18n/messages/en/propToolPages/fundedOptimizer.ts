export const fundedOptimizerMessages = {
    basis: 'Cushion: {cushion} · Payout request: {payoutRequest} · Lifetime payout cap: {lifetimeCap}',
    heading: 'Candidates, ranked by {objective}',
    lifetimeCapBasis: {
        'live-triggers-not-checked': 'not yet checked',
        'verified-count-trigger': 'a verified count trigger',
        'verified-no-count-trigger': 'a verified no-count trigger',
    },
    percentNeedsStop:
        'percent-of-cushion candidates are left out: pick an instrument and a stop to place them in whole contracts',
    policyBasis: {
        'calculator-override': 'your override',
        'rulebook-default': 'rulebook default',
    },
    progress: '{completed} of {total} policies',
    refusal: {
        'invalid-lists': 'Invalid funded candidates: {issues}',
        'ladder-rung-below-one-contract':
            'Every funded ladder rung is below one contract at this stop.',
        'no-candidates': 'No funded policies to test at this risk and stop.',
        'percent-needs-stop':
            'Percent-of-cushion candidates need an instrument and a stop.',
    },
    standardError: '{value} (SE {standardError})',
    toolbar: 'Funded optimizer ranking',
    trialsReduced:
        'trials reduced from {requested} to {max}: the sweep runs at most {max} trials per policy, so its standard errors are those of {max} trials',
} as const;

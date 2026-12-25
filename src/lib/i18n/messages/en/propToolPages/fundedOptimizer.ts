export const fundedOptimizerMessages = {
    allLose: 'Every row loses money with these inputs.',
    basis: 'You keep a cushion of {cushion} and ask for {payout} per payout{source, select, own {} mixed { (partly from the rules)} other { (from the rules)}}.',
    heading: 'Ways to trade a funded account',
    percentNeedsStop:
        'Choose an instrument and a stop to also compare risks that move with your cushion.',
    progress: '{completed} of {total} compared',
    refusal: {
        'invalid-lists': 'These choices cannot be compared: {issues}',
        'ladder-rung-below-one-contract':
            'Every risk in the ladder is smaller than one contract at this stop.',
        'no-candidates': 'There is nothing to compare at this risk and stop.',
        'percent-needs-stop': 'Choose an instrument and a stop first.',
    },
    survivorsNote:
        '“Chance to stay funded” is the share of {trials} simulations that pass the eval and keep the account. ± is the margin.',
    trialsReduced: 'Uses {max} simulations per row instead of {requested}.',
} as const;

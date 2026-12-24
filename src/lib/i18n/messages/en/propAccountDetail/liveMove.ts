export const accountDetailLiveMoveMessages = {
    approximation: {
        'reserve-and-lfa-progress-defaulted':
            'The reserve balance and the progress through the live scale-up are not stored, so defaults are used. This is an approximation.',
        unverified:
            'This live model is a firm-level approximation, not verified for this exact plan.',
    },
    credit: {
        buffer: 'Payout buffer: {buffer}. Balance above it: {above}.',
        cap: 'The credit is capped at {cap}, one flat amount for all your Lucid Daily accounts together, so this account alone cannot exceed it.',
        gross: 'Credit before the profit split: {amount}.',
        headline: 'Transition credit: {amount} after the profit split.',
    },
    exclusivity: {
        flag: "{account}: flagged, because the firm's verified policy puts its other accounts on hold while live; record that yourself, moving live does not change it",
        household:
            "The firm's rules also reach accounts held by others in your household; those are not tracked here and are not changed.",
        none: '{account}: unchanged',
        suspend:
            "{account}: suspended, because the firm's verified policy takes its other accounts out of play while live",
        titleChanges:
            '{account} going live changes {count, plural, one {{count, number} other account} other {{count, number} other accounts}}',
        titleRules: "What the firm's rules say about {account} going live",
        unreadable:
            '{count, plural, one {{count, number} account at this firm has a plan that cannot be read, so it is not offered here and keeps its status.} other {{count, number} accounts at this firm have a plan that cannot be read, so they are not offered here and keep their status.}}',
    },
    notModeled: {
        'already-live':
            'This account is already live, so there is no transition left to preview.',
        'firm-runs-no-live-program':
            'This firm runs no live program, so there is no transition to preview.',
        'live-terms-unpublished':
            'The firm has not published its live terms, so the transition is not modeled.',
        'no-funded-state':
            'The transition credit needs a funded account with a recorded balance snapshot, so it cannot be previewed yet.',
        'no-payout-buffer':
            'The plan has no payout buffer, so there is no profit above it to credit.',
        'no-stated-live-path':
            'The firm states no live path for this plan, so the transition is not modeled.',
        'no-transition-model':
            'No live transition quantity is modeled for this plan, so there is nothing to preview.',
        'separate-live-program':
            'The firm runs a separate live program for this plan, which is not modeled.',
        'size-not-modeled':
            'Live terms are modeled for the $50K size only, so there is no transition to preview.',
        'terminal-stage':
            'This plan is the last stage and has no live transition to preview.',
    },
    start: {
        always: 'At this account size the live start is always {amount}, whatever your reserve balance, so the reserve balance does not change it.',
        headline: 'The live account would start with {amount} tradable.',
        range: 'Between {lowest} and {highest}, depending on the reserve balance carried into the live account.',
    },
    topstepJurisdiction:
        'Assumes you are eligible for the TopStep Live Funded Account in your jurisdiction.',
} as const;

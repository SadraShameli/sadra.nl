export const accountDetailLiveMoveMessages = {
    approximation: {
        'reserve-and-lfa-progress-defaulted':
            'An estimate, because your reserve balance is not known here.',
        unverified:
            'Based on the general live rules of this firm, not on the rules of exactly this plan.',
    },
    credit: {
        buffer: 'Required buffer: {buffer}. Balance above it: {above}.',
        cap: 'At most {cap} for all your Lucid Daily accounts together.',
        gross: 'Before the split: {amount}.',
        headline: 'You receive {amount} when you go live.',
    },
    exclusivity: {
        flag: '{account}: the firm puts this account on hold. Record that yourself.',
        household:
            'The firm does the same with accounts of others in your home.',
        none: '{account}: stays the same',
        suspend: '{account}: suspended while you are live',
        titleChanges:
            '{account} going live changes {count, plural, one {{count, number} other account} other {{count, number} other accounts}}',
        titleRules: 'What happens when {account} goes live',
        unreadable:
            '{count, plural, one {{count, number} account at this firm cannot be read, so nothing changes there.} other {{count, number} accounts at this firm cannot be read, so nothing changes there.}}',
    },
    notModeled: {
        'already-live': 'This account is live already.',
        'firm-runs-no-live-program': 'This firm has no live accounts.',
        'live-terms-unpublished':
            'The firm does not publish its rules for live accounts.',
        'no-funded-state': 'Enter a balance for this funded account first.',
        'no-payout-buffer':
            'You receive nothing extra when this plan goes live.',
        'no-stated-live-path': 'The firm does not say how this plan goes live.',
        'no-transition-model':
            'It is not known what you receive when this plan goes live.',
        'separate-live-program':
            'The live account of this plan has its own program, which is not calculated here.',
        'size-not-modeled': 'Live accounts are only calculated for $50K.',
        'terminal-stage': 'There is no live account after this plan.',
    },
    start: {
        always: 'With this size a live account always starts with {amount}.',
        headline: 'The live account would start with {amount}.',
        range: 'Between {lowest} and {highest}, depending on your reserve balance.',
    },
    topstepJurisdiction:
        'Only if Topstep offers live accounts in your country.',
} as const;

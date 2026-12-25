export const propEngineSimulatorMessages = {
    liveTransfer: {
        concludingPayout:
            'The last payout of an account can also move it to live.',
        continuation: {
            modeled: 'After that its regular live withdrawals count.',
            'modeled-approximate':
                'After that its regular live withdrawals count, as an estimate.',
            'not-modeled': 'After that the account counts as $0.',
        },
        hazard: 'Chance to go live after a payout: {hazard}% (your own guess).',
        note: {
            'alpha-prime-not-modeled':
                'For Alpha Futures the normal live program is used, not Alpha Prime.',
            'apex-user-paste-only':
                'The live rules of Apex come from an older copy of its site.',
            'fundednext-flex-trigger-conflict':
                'FundedNext is not clear about when a Flex account goes live.',
            'fundednext-two-quote-inference':
                'The live rules of FundedNext are put together from two pages.',
            'lucid-daily-transition-payout-is-past-cash':
                'What Lucid Daily pays when you go live is profit you already made; 90% of it is counted here.',
            'mffu-rapid-eod-live-contract-limit-disputed':
                'The pages of the firm differ about the contract limit of a live Rapid EOD account.',
            'topstep-lfa-eligible-jurisdiction-assumed':
                'Only if Topstep offers live accounts in your country.',
            'tpt-development-only-on-placement':
                'The normal PRO+ live account is used, not PRO+ Development.',
        },
        requestNowTrials:
            'This part uses {liveTrials} instead of {trials} simulations, so it is less precise.',
        sentLive: '{share} of the accounts go live.',
        unfollowedSettings:
            'The live account trades with its own risk, not with your settings.',
    },
} as const;

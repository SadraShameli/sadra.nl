export const propEngineSimulatorMessages = {
    liveTransfer: {
        concludingPayout:
            'The payout that concludes an account is also a transfer chance at this hazard; that is a modeling choice, not a firm rule.',
        continuation: {
            modeled:
                'After a transfer the account continues through the modeled live plan; only its recurring withdrawals count in net and monthly net, while a transition credit, capital returned and a liquidation payout are separate and not counted.',
            'modeled-approximate':
                'After a transfer the account continues through the modeled live plan, an approximation of the firm live terms (part of the live state is assumed); only its recurring withdrawals count in net and monthly net, while a transition credit, capital returned and a liquidation payout are separate and not counted.',
            'not-modeled':
                'No verified live plan is modeled here (or no instrument and stop points are set), so after a transfer the rest of the account is valued at $0.',
        },
        hazard: 'Live transfer: {hazard}% per paid payout (your assumption, not a firm rule).',
        note: {
            'alpha-prime-not-modeled':
                'This tool models the Alpha Futures Live Program path for the live plan and does not model the Alpha Prime Program path. It also does not model the Scaling Daily Loss Limit (30% of account) that the firm lists for both live programs.',
            'apex-user-paste-only':
                'The Apex live terms this tool models rest on a pasted copy of the firm page and were not re-fetched live.',
            'fundednext-flex-trigger-conflict':
                'This tool marks the FundedNext Flex live triggers as conflicting, so its live plan is unverified.',
            'fundednext-two-quote-inference':
                'This tool marks the FundedNext live plan as inferred from two separate firm quotes, not from one stated rule.',
            'lucid-daily-transition-payout-is-past-cash':
                "This tool treats the Lucid Daily transition credit as profit the simulated account already earned, not income the live account will make. It pays the credit net of the 90/10 split, which is this tool's own reading: the firm live page does not state a split for it, and the Lucid Daily Payouts and Funded Account articles state 90/10, for funded account payouts. The firm says the credit may be paid only after KYC with its broker partner and sub account approval.",
            'mffu-rapid-eod-live-contract-limit-disputed':
                'This tool marks the MFFU Rapid EOD live contract limit as disputed between firm sources, so the live contract limit it models may be wrong.',
            'topstep-lfa-eligible-jurisdiction-assumed':
                'This tool assumes you are eligible for the TopStep Live Funded Account in your jurisdiction.',
            'tpt-development-only-on-placement':
                'This tool models a standard TPT PRO+ live account and does not model the PRO+ Development account the firm can place a trader in.',
        },
        requestNowTrials:
            "The requested payout's own transfer chance is priced from {liveTrials} runs, fewer than the {trials} behind the rest of this figure, so that part carries a wider error.",
        sentLive: '{share} of runs are sent live within the funded horizon.',
        unfollowedSettings:
            'The live continuation ignores your funded day stop and rung sizing: it trades the live plan on its own sizing.',
    },
} as const;

export const propOverviewRunMessages = {
    computing: 'Being calculated.',
    lifetimeCap: {
        'live-triggers-not-checked': 'Rules for going live not checked',
        'verified-count-trigger':
            'At most {payouts, select, 1 {1 payout} other {{payouts} payouts}}',
        'verified-no-count-trigger': 'No limit on the number of payouts',
    },
    noInstrument:
        'Without an instrument and a stop, risks are not rounded to whole contracts.',
    noOptIns: 'no extra options',
    payoutPolicy: {
        request: 'Payouts of {amount}',
        unresolved: 'Payout amount not known',
    },
    retainedCushion: {
        requested: 'Keeps {amount} in the account',
        resolved: 'Keeps {amount} in the account',
    },
} as const;

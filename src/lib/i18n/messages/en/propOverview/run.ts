export const propOverviewRunMessages = {
    computing: 'The engine is computing these figures off the main thread.',
    lifetimeCap: {
        'live-triggers-not-checked':
            'Lifetime cap: live triggers not checked (optimistic)',
        'verified-count-trigger':
            'Lifetime payout cap of {payouts} payouts (verified count trigger)',
        'verified-no-count-trigger':
            'Lifetime cap: no count trigger (verified)',
    },
    noInstrument:
        'No instrument or stop is set, so risk runs as dollars, not whole contracts.',
    noOptIns: 'no opt-ins',
    payoutPolicy: {
        request: 'Full request only, {amount} request',
        unresolved:
            'Full request only, request size not resolved because the plan is not modeled',
    },
    retainedCushion: {
        requested: 'Retained cushion {amount} (requested)',
        resolved: 'Retained cushion {amount} (engine-resolved)',
    },
} as const;

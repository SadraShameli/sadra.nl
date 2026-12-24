export const propEngineAdvisorNextPayoutMessages = {
    amongPaying: 'among the trials that paid',
    eligibilityCheck:
        "from the engine's payout eligibility check, no trials were simulated; the firm's live trigger and payout count limits are not applied, see the payout readiness on the advice panel",
    eligibleNow: 'Eligible now',
    eligibleNowCaveat:
        "the firm's live trigger and payout count limits are not applied, see the payout readiness on the advice panel",
    noTrialPaid: 'No simulated trial reached a payout within the horizon',
    payingTrials: '{paying} of {trials} trials reached a payout ({share})',
} as const;

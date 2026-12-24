export const accountDetailRiskCheckMessages = {
    basis: {
        entered:
            'Judged against {wins, plural, one {{wins, number} win} other {{wins, number} wins}} and {losses, plural, one {{losses, number} loss} other {{losses, number} losses}} entered above.',
        invalid:
            'Judged as the first trade of the day: the wins and losses entered above are not valid.',
        none: 'Judged as the first trade of the day: no wins or losses are entered above.',
    },
    field: {
        losses: 'Losses today',
        risk: 'Proposed risk ($)',
        wins: 'Wins today',
    },
    invalidCounts: 'Enter wins and losses as whole numbers from 0 to {max}.',
    invalidRisk: 'Enter a risk above {zero} and up to {max}, in whole cents.',
    logViolation: 'Log violation',
    notRun: 'The risk check could not run for this account.',
    placement: 'The documented rung {reason}.',
    recordedRisk: 'Recorded actual risk {risk}',
    recordedViolations: 'the recorded violations',
    verdict: {
        aboveRung: 'Above the documented rung of {rung} by {excess}.',
        aboveStoppedPlan:
            'The documented plan has stopped for today{stop, select, none {} other { ({stop})}}; this risk is above it by {excess}.',
        aboveSuggested:
            "Within the documented rung, but above the engine's suggested risk by {excess}.",
        withinPlan: 'Within your documented plan.',
    },
    violationRecorded: 'Violation recorded',
} as const;

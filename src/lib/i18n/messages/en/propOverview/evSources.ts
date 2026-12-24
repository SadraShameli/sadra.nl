export const propOverviewEvSourcesMessages = {
    accountsLabel: 'Value held in funded progress by account',
    assumptionsLabel:
        'Live-transfer and payout-trigger assumptions behind the values',
    conversion:
        "Conversion EV per attempt is the pass probability times the value of a fresh funded account, minus the attempt cost. The attempt cost is the engine's one definition: all fees per attempt, the activation fee on a pass included. It is per attempt, ignores time, and is not the ranking objective: expected monthly net per slot stays the first figure.",
    conversionModeled: 'Conversion EV per attempt (modeled)',
    conversionRealized: 'Conversion EV per attempt (realized)',
    freshEval: '{plan}, fresh eval value',
    freshFunded: '{plan}, fresh funded value',
    freshFundedValue: 'Value of a fresh funded account',
    fundedAccount: 'Funded account',
    held: 'Held in funded progress ({label})',
    heldLabel: 'payout money at risk',
    heldNote:
        "Value held in funded progress is each funded account's value from its own state minus the value of a fresh funded account, both credit-free (no end-of-horizon credit): the payout money at risk in that account compared with replacing it by a fresh funded one.",
    noFigure: 'No EV figure to show yet',
    noPlan: 'No plan you hold yet',
    ownState: '{account}, value from its own state',
    plansLabel: 'Conversion EV per attempt by plan',
    realizedNote:
        'The realized conversion EV comes from your own ledger and is shown beside the modeled one; the two are not merged.',
    valueFromState: 'Value from its own state',
} as const;

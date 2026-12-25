export const propOverviewEvSourcesMessages = {
    accountsLabel: 'Value of your funded accounts',
    assumptionsLabel: 'How this is calculated',
    conversion:
        'The chance to pass the eval times the value of a new funded account, minus the cost. This counts the accounts you buy after a loss; “Expected per attempt” on Costs does not.',
    conversionModeled: 'Worth per attempt, with replacements',
    conversionRealized: 'Your own per attempt',
    freshEval: '{plan}, value of a new eval',
    freshFunded: '{plan}, value of a new funded account',
    freshFundedValue: 'Value of a new funded account, replaced when lost',
    fundedAccount: 'Funded account',
    held: 'Compared with a new one',
    heldLabel: 'what you lose if the account is lost',
    heldNote:
        'A minus means that a new funded account is worth more than yours is now.',
    noFigure: 'Nothing to show yet',
    noPlan: 'No plan yet',
    ownState: '{account}, value now',
    plansLabel: 'Value of an attempt per plan',
    realizedNote: 'Your own figure comes from your ledger.',
    valueFromState: 'Value now',
} as const;

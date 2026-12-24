export const validationErrorMessages = {
    atLeast: 'Enter {min, number} or more',
    atMost: 'Enter {max, number} or less',
    below: 'Enter a number below {bound, number}',
    dollarsAbove: 'Enter an amount above {bound, number, usd}',
    dollarsAndCents: 'Enter a dollar amount with at most 2 decimals',
    dollarsAtLeast: 'Enter an amount of at least {min, number, usd}',
    dollarsAtMost: 'Enter an amount of at most {max, number, usd}',
    enterNumber: 'Enter a number',
    enterPositiveNumber: 'Enter a number above 0',
    enterWholeNumber: 'Enter a whole number',
    groupsWithinAccounts: 'Use no more groups than accounts',
    pickOne: 'Pick one',
} as const;

export const accountPagesErrorMessages = {
    amountRequired: 'Enter the amount',
    basisRequired: 'Choose whether the reported total is gross or net',
    pickFirm: 'Pick a firm',
    reportedTotalRequired: 'Enter the reported total',
    rulebook: {
        count: 'Enter a whole number',
        dollarAmount: 'Enter a dollar amount',
        everyFraction: 'Enter every rung fraction',
        fractions:
            'Enter fractions separated by commas, for example 0.2, 0.3, 0.4, 0.1',
        notWholeCents:
            '{dollars, number, ::.########## group-off} dollars is not a whole number of cents',
        number: 'Enter a number',
        percentage: 'Enter a percentage',
        percentageAbove: 'Enter a percentage above {bound, number}%',
        percentageAtLeast: 'Enter a percentage of at least {bound, number}%',
        percentageAtMost: 'Enter a percentage of at most {bound, number}%',
        percentageBelow: 'Enter a percentage below {bound, number}%',
        scaledTakeProfit:
            'the funded take profit scaled to keep the reward multiple: {problem}',
        singleValue: 'Enter a single value',
    },
} as const;

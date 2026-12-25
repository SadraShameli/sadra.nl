export const accountPagesErrorMessages = {
    amountRequired: 'Enter the amount',
    basisRequired: 'Choose whether this amount is gross or net',
    pickFirm: 'Choose a firm',
    reasonRequired: 'Choose a reason',
    reportedTotalRequired: 'Enter the total according to the firm',
    rulebook: {
        count: 'Enter a whole number',
        dollarAmount: 'Enter a dollar amount',
        everyFraction: 'Enter every step',
        fractions:
            'Enter percentages with commas between them, for example 20, 30, 40, 10',
        notWholeCents:
            'Use at most 2 decimals, so not {dollars, number, ::.########## group-off}',
        number: 'Enter a number',
        percentage: 'Enter a percentage',
        percentageAbove: 'Enter a percentage above {bound, number}%',
        percentageAtLeast: 'Enter a percentage of at least {bound, number}%',
        percentageAtMost: 'Enter a percentage of at most {bound, number}%',
        percentageBelow: 'Enter a percentage below {bound, number}%',
        scaledTakeProfit:
            'The take profit for funded accounts with the same reward to risk: {problem}',
        singleValue: 'Enter a single value',
    },
    transferKindRequired: 'Choose deposit or withdrawal',
} as const;

import { type accountPagesErrorMessages } from '~/lib/i18n/messages/en/errors/propAccounts/accountPages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountPagesErrorMessages: Translated<
    typeof accountPagesErrorMessages
> = {
    amountRequired: 'Vul het bedrag in',
    basisRequired: 'Kies of dit bedrag bruto of netto is',
    pickFirm: 'Kies een firm',
    reasonRequired: 'Kies een reden',
    reportedTotalRequired: 'Vul het totaal volgens de firm in',
    rulebook: {
        count: 'Vul een heel getal in',
        dollarAmount: 'Vul een dollarbedrag in',
        everyFraction: 'Vul elke stap in',
        fractions:
            'Vul percentages in met puntkomma’s ertussen, bijvoorbeeld 20; 30; 40; 10',
        notWholeCents:
            'Gebruik hoogstens 2 decimalen, dus niet {dollars, number, ::.########## group-off}',
        number: 'Vul een getal in',
        percentage: 'Vul een percentage in',
        percentageAbove: 'Vul een percentage boven {bound, number}% in',
        percentageAtLeast:
            'Vul een percentage van minstens {bound, number}% in',
        percentageAtMost:
            'Vul een percentage van hoogstens {bound, number}% in',
        percentageBelow: 'Vul een percentage onder {bound, number}% in',
        scaledTakeProfit:
            'De take profit voor funded accounts met dezelfde opbrengst/risico: {problem}',
        singleValue: 'Vul één waarde in',
    },
    transferKindRequired: 'Kies storting of opname',
};

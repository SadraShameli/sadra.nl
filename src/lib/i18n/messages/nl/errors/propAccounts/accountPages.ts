import { type accountPagesErrorMessages } from '~/lib/i18n/messages/en/errors/propAccounts/accountPages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountPagesErrorMessages: Translated<
    typeof accountPagesErrorMessages
> = {
    amountRequired: 'Vul het bedrag in',
    basisRequired: 'Kies of het opgegeven totaal bruto of netto is',
    pickFirm: 'Kies een firm',
    reportedTotalRequired: 'Vul het opgegeven totaal in',
    rulebook: {
        count: 'Vul een heel getal in',
        dollarAmount: 'Vul een dollarbedrag in',
        everyFraction: 'Vul elk rungdeel in',
        fractions:
            'Vul delen in, gescheiden door puntkomma’s, bijvoorbeeld 0,2; 0,3; 0,4; 0,1',
        notWholeCents:
            '{dollars, number, ::.########## group-off} dollar is geen heel aantal centen',
        number: 'Vul een getal in',
        percentage: 'Vul een percentage in',
        percentageAbove: 'Vul een percentage boven {bound, number}% in',
        percentageAtLeast:
            'Vul een percentage van minstens {bound, number}% in',
        percentageAtMost:
            'Vul een percentage van hoogstens {bound, number}% in',
        percentageBelow: 'Vul een percentage onder {bound, number}% in',
        scaledTakeProfit:
            'de funded take profit, geschaald om de reward multiple gelijk te houden: {problem}',
        singleValue: 'Vul één waarde in',
    },
};

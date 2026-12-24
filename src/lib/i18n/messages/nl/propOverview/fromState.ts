import { type propOverviewFromStateMessages } from '~/lib/i18n/messages/en/propOverview/fromState';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFromStateMessages: Translated<
    typeof propOverviewFromStateMessages
> = {
    accountLost: 'Kans dat het account voor de volgende payout verloren gaat',
    accountLostFirst: 'Kans dat het account eerst verloren gaat',
    assumptionsLabel:
        'Aannames over de overgang naar live en payouttriggers achter de cijfers vanaf deze stand',
    breach: 'Kans dat de volgende payout zelf de overtreding veroorzaakt',
    calendarDays:
        '{value} kalenderdagen{error, select, none {} other { (SE {error})}}',
    creditBasis:
        'Het hoofdcijfer is zonder credit (geen credit aan het einde van de horizon); het cijfer inclusief credit, dat één begrensde payout-aanvraag voor elk overlevend account meetelt, staat ernaast.',
    disclosure: {
        snapshot:
            'Elk cijfer begint bij de laatste snapshot van het account en rekent vanaf die stand verder met je gedocumenteerde beleid. Het is geen verse start en wordt nooit samengevoegd met de projectie vanaf een verse start.',
        values: 'Waarden zijn verwachte cash vanaf de stand van het account, in dollars, elk met de standaardfout (SE) van de simulatie. Het cijfer zonder credit is het hoofdcijfer.',
    },
    emptyDescription:
        'Elk cijfer wordt berekend vanaf de laatste snapshot van het account zelf.',
    emptyTitle: 'Vul saldo’s in om de volgende payout te zien',
    expectedTime: 'Verwachte tijd tot de volgende payout',
    gate: {
        'consistency-not-met':
            'Aan de consistency-regel is niet voldaan als de hele winst op één slotdag binnenkomt, dus deze mijlpaal kan minder waard zijn dan het doel over meerdere dagen halen.',
        'min-trading-days-not-met':
            'Het minimale aantal handelsdagen is bij deze mijlpaal nog niet gehaald, dus slagen wacht nog op dagen.',
    },
    gatesLabel: 'Eisen die bij de mijlpaal niet zijn gehaald',
    milestone: {
        debited: 'Aangevraagde payout bij de mijlpaal',
        gain: 'Winst door de mijlpaal, zonder credit',
        label: {
            eval: 'Op het doel van de evaluatie, gemodelleerd als gehaald op één slotdag',
            funded: 'Nadat de volgende payout is opgenomen, inclusief de cash die je daarvan ontvangt',
        },
        received: 'Cash die je van die payout ontvangt',
        requestNowTransfer:
            'Het cijfer voor nu aanvragen rekent de overgangskans van de aangevraagde payout zelf mee tegen deze kans.',
        unavailable: {
            eval: 'Het account kan niet worden gewaardeerd op het doel van de evaluatie: {reason}',
            funded: 'Het account kan niet worden gewaardeerd na de volgende payout-aanvraag: {reason}',
        },
        value: '{creditFree} zonder credit; {inclusive} met credit',
        valueLabel: 'Waarde bij de mijlpaal',
    },
    noAccountState:
        'Een aanvraag voor een account heeft geen stand van het account.',
    noRulebook:
        'Je regelboek is niet geladen, dus er kan geen cijfer vanaf de stand van je accounts worden berekend.',
    notFunded: 'Nog niet funded',
    ownState: '{account}: cijfers vanaf de eigen stand',
    payingTrials: 'Simulaties die een payout bereikten',
    resetFees: 'Verwachte resetkosten voor de volgende payout',
    sessionDays:
        '{value} sessies{error, select, none {} other { (SE {error})}}',
    startBasis: 'Vanaf de stand van het account op {date}, geen verse start',
    valueCreditFree: 'Waarde vanaf deze stand, zonder credit',
    valueInclusive:
        'Waarde vanaf deze stand, met credit aan het einde van de horizon',
    valueLabel: 'Waarde vanaf deze stand',
    valueWithCredit: 'Waarde met credit aan het einde van de horizon',
};
